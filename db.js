const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = process.env.DATA_DIR || __dirname;
const DB = path.join(DATA_DIR, 'db.json');

function read() {
  if (!fs.existsSync(DB)) {
    const blank = { leads: [], tasks: [], log: [], groups: [] };
    fs.writeFileSync(DB, JSON.stringify(blank, null, 2));
    return blank;
  }
  try {
    const d = JSON.parse(fs.readFileSync(DB, 'utf8'));
    if (!d.groups) d.groups = [];
    return d;
  }
  catch { return { leads: [], tasks: [], log: [], groups: [] }; }
}

function write(data) {
  fs.writeFileSync(DB, JSON.stringify(data, null, 2));
}

// ── LEADS ──────────────────────────────────────────────────────────────
function getLeads() { return read().leads; }

function getLead(id) { return read().leads.find(l => l.id === id) || null; }

function addLead(data) {
  const db = read();
  const lead = {
    id: uuidv4(),
    name: data.name || '',
    phone: (data.phone || '').replace(/\D/g, ''),
    type: data.type || '',
    area: data.area || '',
    pain: data.pain || '',
    notes: data.notes || '',
    status: 'new',
    msg0: '', msg3: '', msg7: '',
    sentAt: null, sent3At: null, sent7At: null,
    replied: false, repliedAt: null,
    incomingMsgs: [],
    autoFollowUp: true,
    createdAt: new Date().toISOString(),
  };
  db.leads.unshift(lead);
  write(db);
  return lead;
}

function updateLead(id, updates) {
  const db = read();
  const i = db.leads.findIndex(l => l.id === id);
  if (i === -1) return null;
  db.leads[i] = { ...db.leads[i], ...updates };
  write(db);
  return db.leads[i];
}

function deleteLead(id) {
  const db = read();
  db.leads = db.leads.filter(l => l.id !== id);
  write(db);
}

function addIncoming(phone, text) {
  const db = read();
  const cleaned = phone.replace(/\D/g, '').replace(/^91/, '');
  const i = db.leads.findIndex(l => l.phone.replace(/^91/, '') === cleaned);
  if (i !== -1) {
    db.leads[i].replied = true;
    db.leads[i].repliedAt = db.leads[i].repliedAt || new Date().toISOString();
    db.leads[i].status = 'replied';
    db.leads[i].incomingMsgs.push({ text, at: new Date().toISOString() });
    write(db);
    return db.leads[i];
  }
  return null;
}

// ── GROUPS ─────────────────────────────────────────────────────────────
function getGroups() { return read().groups; }

function getGroup(id) { return read().groups.find(g => g.id === id) || null; }

function addGroup(data) {
  const db = read();
  const group = {
    id: uuidv4(),
    waGroupId: data.waGroupId || null,
    name: data.name || 'Switch Group',
    description: data.description || '',
    purpose: data.purpose || 'talent',   // 'talent' | 'client' | 'mixed'
    members: data.members || [],          // array of phone strings
    messagesSent: 0,
    engagements: [],                      // { msg, at, sentBy } log
    createdAt: new Date().toISOString(),
    lastEngagedAt: null,
  };
  db.groups.push(group);
  write(db);
  return group;
}

function updateGroup(id, updates) {
  const db = read();
  const i = db.groups.findIndex(g => g.id === id);
  if (i === -1) return null;
  db.groups[i] = { ...db.groups[i], ...updates };
  write(db);
  return db.groups[i];
}

function deleteGroup(id) {
  const db = read();
  db.groups = db.groups.filter(g => g.id !== id);
  write(db);
}

function addEngagement(id, msg, sentBy) {
  const db = read();
  const i = db.groups.findIndex(g => g.id === id);
  if (i === -1) return null;
  db.groups[i].engagements = db.groups[i].engagements || [];
  db.groups[i].engagements.unshift({ msg, sentBy, at: new Date().toISOString() });
  if (db.groups[i].engagements.length > 50) db.groups[i].engagements = db.groups[i].engagements.slice(0, 50);
  db.groups[i].messagesSent = (db.groups[i].messagesSent || 0) + 1;
  db.groups[i].lastEngagedAt = new Date().toISOString();
  write(db);
  return db.groups[i];
}

// ── LOG ────────────────────────────────────────────────────────────────
function addLog(entry) {
  const db = read();
  db.log.unshift({ ...entry, at: new Date().toISOString() });
  if (db.log.length > 200) db.log = db.log.slice(0, 200);
  write(db);
}

function getLog() { return read().log; }

module.exports = {
  getLeads, getLead, addLead, updateLead, deleteLead, addIncoming,
  getGroups, getGroup, addGroup, updateGroup, deleteGroup, addEngagement,
  addLog, getLog,
};
