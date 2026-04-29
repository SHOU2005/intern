const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');
const path = require('path');

let client = null;
let state = { connected: false, qrImage: null, initializing: false, phone: null };
const handlers = [];

function onMessage(fn) { handlers.push(fn); }

function formatPhone(phone) {
  const cleaned = phone.replace(/\D/g, '');
  return (cleaned.length === 10 ? '91' + cleaned : cleaned) + '@c.us';
}

function init() {
  if (state.initializing || state.connected) return;
  state.initializing = true;

  const dataDir = process.env.DATA_DIR || __dirname;
  const puppeteerOpts = {
    headless: true,
    args: [
      '--no-sandbox', '--disable-setuid-sandbox',
      '--disable-dev-shm-usage', '--no-first-run',
      '--disable-gpu', '--single-process',
      '--disable-extensions', '--disable-background-networking',
    ],
  };
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    puppeteerOpts.executablePath = process.env.PUPPETEER_EXECUTABLE_PATH;
  }

  client = new Client({
    authStrategy: new LocalAuth({ dataPath: path.join(dataDir, '.wwebjs_auth') }),
    puppeteer: puppeteerOpts,
  });

  client.on('qr', async (qr) => {
    state.qrImage = await qrcode.toDataURL(qr);
    console.log('[WA] QR ready — scan in dashboard');
  });

  client.on('ready', async () => {
    state.connected = true;
    state.qrImage = null;
    state.initializing = false;
    try {
      const info = client.info;
      state.phone = info?.wid?.user || null;
    } catch {}
    console.log('[WA] Connected', state.phone ? `(${state.phone})` : '');
  });

  client.on('auth_failure', () => {
    state.initializing = false;
    console.log('[WA] Auth failed — rescan QR');
  });

  client.on('disconnected', () => {
    state.connected = false;
    state.initializing = false;
    state.phone = null;
    console.log('[WA] Disconnected');
  });

  client.on('message', async (msg) => {
    for (const h of handlers) {
      try { await h(msg); } catch (e) { console.error('[WA] handler error:', e.message); }
    }
  });

  client.initialize().catch(e => {
    state.initializing = false;
    console.error('[WA] init error:', e.message);
  });
}

async function send(phone, text) {
  if (!state.connected || !client) throw new Error('WhatsApp not connected');
  const chatId = formatPhone(phone);
  await client.sendMessage(chatId, text);
}

const delay = ms => new Promise(r => setTimeout(r, ms));

async function sendBatch(targets) {
  const results = [];
  for (const { phone, text } of targets) {
    try {
      await send(phone, text);
      results.push({ phone, ok: true });
      await delay(4000 + Math.random() * 6000);
    } catch (e) {
      results.push({ phone, ok: false, error: e.message });
    }
  }
  return results;
}

// ── GROUP MANAGEMENT ────────────────────────────────────────────────────

async function createGroup(name, phones) {
  if (!state.connected || !client) throw new Error('WhatsApp not connected');
  const participants = phones.map(formatPhone);
  const result = await client.createGroup(name, participants);
  // result.gid._serialized is the group ID
  return {
    waGroupId: result.gid?._serialized || result.gid,
    name,
    participants: phones,
  };
}

async function getGroups() {
  if (!state.connected || !client) return [];
  try {
    const chats = await client.getChats();
    return chats
      .filter(c => c.isGroup)
      .map(c => ({
        waGroupId: c.id._serialized,
        name: c.name,
        participantCount: c.participants?.length || 0,
        lastMessage: c.lastMessage?.body?.slice(0, 80) || '',
        lastMessageAt: c.lastMessage?.timestamp
          ? new Date(c.lastMessage.timestamp * 1000).toISOString()
          : null,
      }));
  } catch (e) {
    console.error('[WA] getGroups error:', e.message);
    return [];
  }
}

async function addToGroup(waGroupId, phones) {
  if (!state.connected || !client) throw new Error('WhatsApp not connected');
  const chat = await client.getChatById(waGroupId);
  if (!chat.isGroup) throw new Error('Not a group chat');
  const participants = phones.map(formatPhone);
  await chat.addParticipants(participants);
}

async function sendToGroup(waGroupId, text) {
  if (!state.connected || !client) throw new Error('WhatsApp not connected');
  await client.sendMessage(waGroupId, text);
}

async function getGroupInfo(waGroupId) {
  if (!state.connected || !client) return null;
  try {
    const chat = await client.getChatById(waGroupId);
    return {
      waGroupId: chat.id._serialized,
      name: chat.name,
      participantCount: chat.participants?.length || 0,
      participants: (chat.participants || []).map(p => p.id?.user || p.id),
    };
  } catch { return null; }
}

function getState() { return state; }

module.exports = { init, send, sendBatch, onMessage, getState, createGroup, getGroups, addToGroup, sendToGroup, getGroupInfo };
