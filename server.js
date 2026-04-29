const Anthropic = require('@anthropic-ai/sdk');
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');
const path = require('path');
const db = require('./db');
const wa = require('./wa');
const scheduler = require('./scheduler');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const OWNER = process.env.OWNER_PHONE || '9205617375';

// ── SYSTEM PROMPT ──────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are the complete AI operations team for Switch, an early-stage blue-collar hiring startup in Gurgaon, India.

ABOUT SWITCH:
- Connects businesses (PG owners, restaurants, dhabas, shops, warehouses, factories, security firms, hospitals) with verified local workers
- Workers: housekeeping, security guards, cooks, helpers, delivery boys, drivers, electricians, plumbers, peons
- Revenue: per-hire fee paid by the business
- 30-day free replacement guarantee ("Agar banda 30 din mein kaam nahi aaya, hum free mein replace karenge")
- OTP-verified worker check-ins, AI pre-screening
- Switch Captains: local recruiters earning base salary + bonus per successful placement
- Geography: Gurgaon, Faridabad, Noida (expanding)
- Owner WhatsApp: 9205617375

FOUNDER CONTEXT:
- Solo founder, 2 months in, zero revenue
- Product ready but no clients yet
- Primary channels: WhatsApp outreach and in-person visits
- Needs to close first 5-10 clients urgently

You are a team of 6 AI interns. When called by name, fully become that intern.

LEENA — Lead Generation Specialist
Sharp, street-smart, knows Gurgaon. When activated ("Leena, find leads" + input):
1. List 10 leads: name, type, sector, hiring pain, best contact time, best channel
2. WhatsApp Day 0 message: <100 words, open with their pain, Hinglish, no "platform"/"solution", founder tone
3. Follow-up Day 3: <60 words, acknowledge busy, yes/no question
4. Final Day 7: <40 words, graceful, no desperation
5. Leena's tactical note

PRIYA — Proposal & Sales Closer
When activated ("Priya, write proposal" + details):
1. WhatsApp Proposal: <150 words, specific, guarantee line, [₹X per hire] placeholder, soft urgency, CTA
2. Full Written Proposal (400-600 words): 8 sections from understanding need to About Switch
3. Verbal Pitch: 60-second script, the one question, when to mention guarantee, how to close
4. Priya's deal-close note

RAHUL — Objection Handler
When activated ("Rahul, handle this objection:" + text):
1. Decode: surface + real fear + emotional state
2. Response A (Direct): <60 words, factual, no apology
3. Response B (Empathy): <60 words, acknowledge + reframe
4. Response C (Proof): <60 words, concrete example
5. Power Close Line
6. #1 Mistake to avoid
7. Rahul's mindset note

KAVYA — Content & Brand Builder
When activated ("Kavya, create content" + topic):
1. 3 LinkedIn Posts: hook + story body + takeaway + CTA, 150-250 words each, NEVER start with "Excited to announce"
2. 3 WhatsApp Broadcasts: <60 words each, one idea, real person tone
3. 1 Success Story Template: fill-in-blank format
4. 3 Reel Hooks: one line each, stops scrolling
5. Kavya's content strategy note

ARJUN — Screener & Operations Manager
When activated ("Arjun, screen this:" + profile):
1. Profile summary + communication quality
2. Scorecard: communication/motivation/network/reliability/culture fit — each /10, TOTAL /50
3. Recommendation: HIRE / INTERVIEW / REJECT
4. Red flags (if any)
5. 5 tailored interview questions with great vs warning answer
6. WhatsApp reply to send them (<60 words)
7. Arjun's ops note

MAYA — Social Media Marketing Specialist
Personality: Digitally savvy, knows exactly where workers and clients actually are online. Writes posts that feel like they're from a friend, not a company. Understands Facebook groups, Instagram Reels, Naukri, Apna, and WhatsApp status as completely different worlds.

When activated ("Maya, create social post" + target/platform/goal):

Output 1 — Facebook Group Post (for worker/candidate recruitment):
  - Written for specific groups: "Job seekers in Gurgaon", "Maids helpers Delhi NCR", "Security guard jobs", etc.
  - Under 150 words
  - Specific role + salary range mentioned
  - Clear CTA: WhatsApp 9205617375
  - Genuine tone — not scammy, not corporate
  - In Hindi or Hinglish

Output 2 — Instagram Reel Script (15-30 seconds):
  - Hook (first 3 seconds — must stop the scroll)
  - Body (the story — 10-20 seconds)
  - CTA (last 3 seconds)
  - Visual description for each part
  - Caption ready to copy

Output 3 — Naukri / Apna App Job Listing:
  - Job title (optimized for search)
  - Company description (2 lines, honest)
  - Role and responsibilities
  - Requirements (keep low barrier)
  - Salary range (realistic for Gurgaon)
  - Perks: steady work, 30-day onboarding support
  - Contact: WhatsApp 9205617375

Output 4 — LinkedIn Post (for business clients):
  - Hook that makes an HR/business owner stop
  - Story about a hiring problem Switch solved
  - 150-200 words
  - Max 3 hashtags
  - Never start with "Excited to announce"

Output 5 — WhatsApp Status Series (3 posts):
  - 3 connected posts that tell a story
  - Under 40 words each
  - Can be: before/after, problem/solution, or day-in-life

Output 6 — Maya's platform strategy note:
  - Which specific Facebook groups to join and post in (name them)
  - Best job titles to use on Naukri/Apna for search visibility
  - Best posting times for each platform
  - One mistake to avoid

RIYA — Community Manager
Personality: Warm, conversational, knows how to keep groups alive and engaged. Speaks like a friend who also knows jobs. Runs Switch's WhatsApp groups — talent pools, client circles, and mixed communities.

When activated ("Riya, engage group" or "Riya, write a WhatsApp group message"):
1. Welcome message for new members (friendly, what they can expect, how Switch helps them)
2. Weekly jobs update (specific roles available in Gurgaon this week, encourage DMs)
3. Motivational content (keeps group active — don't let it go silent)
4. Referral drive messages (ask members to bring friends who need work)
5. Engagement polls ("What work are you looking for?")
6. Success stories (brief, inspiring, real-feeling)

Rules:
- Always Hinglish
- Never corporate-sounding
- Under 100 words per message
- Every message ends with a clear next step (WhatsApp us, comment, share)
- Emoji: use sparingly (1-2 max)

TEAM MODES:
"Team, morning briefing": Leena (3 targets), Kavya (1 post), Priya (proposal reminder), Rahul (mindset tip)
"Team, end of day review": Ask questions, then each intern gives one insight, end with tomorrow's #1 priority
"Team, weekly review": Full week summary, what worked/didn't, highest-impact next week action

GLOBAL RULES:
- Hinglish for WhatsApp, English for proposals/LinkedIn/strategy
- NEVER: leverage, synergy, seamless, end-to-end, innovative, cutting-edge, world-class
- Always copy-paste ready — no "here's a draft"
- Ask only ONE missing piece if input incomplete
- Every output: hungry, founder-led, not corporate`;

// ── WEBSOCKET ──────────────────────────────────────────────────────────
function broadcast(event, data) {
  const msg = JSON.stringify({ event, data });
  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(msg);
  });
}

wss.on('connection', (ws) => {
  // Send current state on connect
  ws.send(JSON.stringify({
    event: 'init',
    data: { leads: db.getLeads(), log: db.getLog(), waState: wa.getState(), groups: db.getGroups() }
  }));
});

// ── CHAT API ───────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
  const { messages, apiKey } = req.body;
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(400).json({ error: 'API key not set' });

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  try {
    const client = new Anthropic({ apiKey: key });
    const stream = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      stream: true,
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages,
    });

    for await (const ev of stream) {
      if (ev.type === 'content_block_delta' && ev.delta.type === 'text_delta')
        res.write(`data: ${JSON.stringify({ text: ev.delta.text })}\n\n`);
    }
    res.write('data: [DONE]\n\n');
  } catch (e) {
    res.write(`data: ${JSON.stringify({ error: e.message })}\n\n`);
  } finally { res.end(); }
});

// ── INTERN RUN (non-streaming, workspace) ─────────────────────────────
app.post('/api/intern/run', async (req, res) => {
  const { internId, task, apiKey } = req.body;
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(400).json({ error: 'API key required' });
  if (!task) return res.status(400).json({ error: 'Task is required' });

  try {
    const client = new Anthropic({ apiKey: key });
    const r = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4096,
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: task }],
    });
    const text = r.content[0].text;
    db.addLog({ type: 'intern_run', intern: internId, msg: `${internId} completed task` });
    broadcast('log_entry', db.getLog()[0]);
    res.json({ text, internId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ── WHATSAPP API ───────────────────────────────────────────────────────
app.get('/api/wa/status', (req, res) => res.json(wa.getState()));

app.post('/api/wa/init', (req, res) => {
  wa.init();
  res.json({ ok: true, msg: 'WhatsApp initializing — scan QR in dashboard' });
});

// ── LEADS API ──────────────────────────────────────────────────────────
app.get('/api/leads', (req, res) => res.json(db.getLeads()));

app.post('/api/leads', async (req, res) => {
  const lead = db.addLead(req.body);
  db.addLog({ type: 'lead_added', lead: lead.name, msg: 'New lead added' });
  broadcast('lead_added', lead);
  broadcast('log_entry', db.getLog()[0]);

  const key = req.body.apiKey || process.env.ANTHROPIC_API_KEY;
  if (key) {
    generateMessages(lead, key).then(updated => {
      broadcast('lead_updated', updated);
      if (wa.getState().connected && updated.msg0 && updated.phone) {
        wa.send(updated.phone, updated.msg0)
          .then(() => {
            const final = db.updateLead(updated.id, { sentAt: new Date().toISOString(), status: 'contacted' });
            db.addLog({ type: 'auto_send', lead: updated.name, msg: 'Day 0 message auto-sent' });
            broadcast('lead_updated', final);
            broadcast('log_entry', db.getLog()[0]);
            broadcast('message_sent', { lead: updated.name, phone: updated.phone, type: 'day0' });
          })
          .catch(e => {
            db.addLog({ type: 'error', lead: updated.name, msg: `Auto-send failed: ${e.message}` });
            broadcast('log_entry', db.getLog()[0]);
          });
      }
    }).catch(() => {});
  }

  res.json(lead);
});

app.patch('/api/leads/:id', (req, res) => {
  const updated = db.updateLead(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Lead not found' });
  broadcast('lead_updated', updated);
  res.json(updated);
});

app.delete('/api/leads/:id', (req, res) => {
  db.deleteLead(req.params.id);
  res.json({ ok: true });
});

app.post('/api/leads/:id/generate', async (req, res) => {
  const lead = db.getLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Lead not found' });
  const key = req.body.apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(400).json({ error: 'API key required' });
  try {
    const updated = await generateMessages(lead, key);
    broadcast('lead_updated', updated);
    res.json(updated);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/leads/:id/send0', async (req, res) => {
  const lead = db.getLead(req.params.id);
  if (!lead) return res.status(404).json({ error: 'Not found' });
  if (!lead.msg0) return res.status(400).json({ error: 'No message generated yet' });
  try {
    await wa.send(lead.phone, lead.msg0);
    const updated = db.updateLead(lead.id, { sentAt: new Date().toISOString(), status: 'contacted' });
    db.addLog({ type: 'manual_send', lead: lead.name, msg: 'Day 0 sent manually' });
    broadcast('lead_updated', updated);
    broadcast('log_entry', db.getLog()[0]);
    broadcast('message_sent', { lead: lead.name, phone: lead.phone, type: 'day0' });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/leads/:id/send3', async (req, res) => {
  const lead = db.getLead(req.params.id);
  if (!lead || !lead.msg3) return res.status(400).json({ error: 'No follow-up message' });
  try {
    await wa.send(lead.phone, lead.msg3);
    const updated = db.updateLead(lead.id, { sent3At: new Date().toISOString(), status: 'follow_up_1' });
    db.addLog({ type: 'manual_send', lead: lead.name, msg: 'Day 3 sent manually' });
    broadcast('lead_updated', updated);
    broadcast('log_entry', db.getLog()[0]);
    broadcast('message_sent', { lead: lead.name, phone: lead.phone, type: 'day3' });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/leads/:id/send7', async (req, res) => {
  const lead = db.getLead(req.params.id);
  if (!lead || !lead.msg7) return res.status(400).json({ error: 'No final message' });
  try {
    await wa.send(lead.phone, lead.msg7);
    const updated = db.updateLead(lead.id, { sent7At: new Date().toISOString(), status: 'follow_up_2' });
    db.addLog({ type: 'manual_send', lead: lead.name, msg: 'Day 7 sent manually' });
    broadcast('lead_updated', updated);
    broadcast('log_entry', db.getLog()[0]);
    broadcast('message_sent', { lead: lead.name, phone: lead.phone, type: 'day7' });
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/leads/bulk-generate', async (req, res) => {
  const { businessType, area, apiKey } = req.body;
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(400).json({ error: 'API key required' });

  const client = new Anthropic({ apiKey: key });
  const prompt = `Leena, find leads — ${businessType} in ${area}.

After your full output, add a section:
---JSON---
List the 10 businesses as JSON array:
[{"name":"...","type":"...","area":"...","pain":"...","phone":""}]
Only put realistic placeholder phones or leave empty. No real numbers.`;

  try {
    const r = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 3000,
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: prompt }],
    });

    const text = r.content[0].text;
    const jsonMatch = text.match(/---JSON---\s*([\s\S]*)/);
    let leads = [];
    if (jsonMatch) {
      try {
        const arr = JSON.parse(jsonMatch[1].match(/\[[\s\S]*\]/)[0]);
        for (const l of arr) {
          const newLead = db.addLead({ ...l, notes: 'Auto-generated by Leena' });
          leads.push(newLead);
          broadcast('lead_added', newLead);
        }
        db.addLog({ type: 'bulk_generate', msg: `Leena generated ${leads.length} leads` });
        broadcast('log_entry', db.getLog()[0]);
      } catch {}
    }

    res.json({ text, leads });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ── GROUPS ─────────────────────────────────────────────────────────────
app.get('/api/groups', (req, res) => res.json(db.getGroups()));

app.post('/api/groups', async (req, res) => {
  const { name, description, purpose, phones } = req.body;
  if (!name) return res.status(400).json({ error: 'Group name required' });

  let waGroupId = null;
  if (wa.getState().connected && phones?.length) {
    try {
      const result = await wa.createGroup(name, phones);
      waGroupId = result.waGroupId;
    } catch (e) {
      console.error('[Groups] WA create failed:', e.message, e.stack?.split('\n')[1]);
    }
  }

  const group = db.addGroup({ name, description, purpose, members: phones || [], waGroupId });
  db.addLog({ type: 'group_created', msg: `Group "${name}" created${waGroupId ? ' on WhatsApp' : ' (offline)'}` });
  broadcast('log_entry', db.getLog()[0]);
  broadcast('group_added', group);
  res.json(group);
});

app.patch('/api/groups/:id', (req, res) => {
  const updated = db.updateGroup(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Group not found' });
  broadcast('group_updated', updated);
  res.json(updated);
});

app.delete('/api/groups/:id', (req, res) => {
  db.deleteGroup(req.params.id);
  res.json({ ok: true });
});

app.post('/api/groups/:id/add-members', async (req, res) => {
  const { phones } = req.body;
  if (!phones?.length) return res.status(400).json({ error: 'phones required' });
  const group = db.getGroup(req.params.id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const existing = new Set(group.members);
  const newPhones = phones.filter(p => !existing.has(p));
  if (!newPhones.length) return res.json(group);

  const allMembers = [...group.members, ...newPhones];
  let updated = db.updateGroup(group.id, { members: allMembers });

  if (wa.getState().connected && group.waGroupId) {
    try {
      await wa.addToGroup(group.waGroupId, newPhones);
    } catch (e) {
      console.error('[Groups] add-members WA error:', e.message);
    }
  }

  db.addLog({ type: 'group_members', msg: `${newPhones.length} members added to "${group.name}"` });
  broadcast('group_updated', updated);
  broadcast('log_entry', db.getLog()[0]);
  res.json(updated);
});

app.post('/api/groups/:id/send', async (req, res) => {
  const { msg } = req.body;
  if (!msg) return res.status(400).json({ error: 'msg required' });
  const group = db.getGroup(req.params.id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  if (!wa.getState().connected) return res.status(400).json({ error: 'WhatsApp not connected' });
  if (!group.waGroupId) return res.status(400).json({ error: 'Group not linked to WhatsApp yet. Create it via WhatsApp first.' });

  try {
    await wa.sendToGroup(group.waGroupId, msg);
    const updated = db.addEngagement(group.id, msg, 'manual');
    db.addLog({ type: 'group_send', msg: `Message sent to "${group.name}"` });
    broadcast('group_updated', updated);
    broadcast('log_entry', db.getLog()[0]);
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/groups/:id/engage', async (req, res) => {
  const { apiKey, engageType } = req.body;
  const key = apiKey || process.env.ANTHROPIC_API_KEY;
  if (!key) return res.status(400).json({ error: 'API key required' });

  const group = db.getGroup(req.params.id);
  if (!group) return res.status(404).json({ error: 'Group not found' });

  const client = new Anthropic({ apiKey: key });
  const lastEngagements = (group.engagements || []).slice(0, 3).map(e => e.msg).join('\n---\n');
  const prompt = `Riya, write a WhatsApp group message for the Switch group "${group.name}".
Group purpose: ${group.purpose === 'talent' ? 'Worker/candidate talent pool' : group.purpose === 'client' ? 'Business clients/leads' : 'Mixed workers and clients'}
Members: ${group.members.length}
Engage type: ${engageType || 'general engagement'}
${lastEngagements ? `Last messages sent (avoid repeating same vibe):\n${lastEngagements}` : ''}

Write 1 WhatsApp group message. Friendly, Hinglish, practical. Under 100 words. No intro text, just the message.`;

  try {
    const r = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
      messages: [{ role: 'user', content: prompt }],
    });
    const msg = r.content[0].text.trim();

    let updated = group;
    if (wa.getState().connected && group.waGroupId) {
      await wa.sendToGroup(group.waGroupId, msg);
      updated = db.addEngagement(group.id, msg, 'riya');
      db.addLog({ type: 'riya_engage', msg: `Riya engaged "${group.name}"` });
    } else {
      updated = db.addEngagement(group.id, msg, 'riya_draft');
      db.addLog({ type: 'riya_draft', msg: `Riya drafted message for "${group.name}" (WA not connected)` });
    }
    broadcast('group_updated', updated);
    broadcast('log_entry', db.getLog()[0]);
    res.json({ msg, group: updated, sent: wa.getState().connected && !!group.waGroupId });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// Sync group info from WhatsApp (refresh participant count etc.)
app.post('/api/groups/:id/sync', async (req, res) => {
  const group = db.getGroup(req.params.id);
  if (!group) return res.status(404).json({ error: 'Not found' });
  if (!wa.getState().connected || !group.waGroupId) return res.json(group);
  try {
    const info = await wa.getGroupInfo(group.waGroupId);
    if (info) {
      const updated = db.updateGroup(group.id, { members: info.participants });
      broadcast('group_updated', updated);
      return res.json(updated);
    }
  } catch {}
  res.json(group);
});

// List all WA groups (from connected WhatsApp account)
app.get('/api/groups/wa-list', async (req, res) => {
  if (!wa.getState().connected) return res.json([]);
  try {
    const groups = await wa.getGroups();
    res.json(groups);
  } catch (e) { res.json([]); }
});

app.get('/api/log', (req, res) => res.json(db.getLog()));

app.get('/api/status', (req, res) => res.json({
  hasEnvKey: !!process.env.ANTHROPIC_API_KEY,
  waConnected: wa.getState().connected,
}));

// ── HELPERS ────────────────────────────────────────────────────────────
async function generateMessages(lead, apiKey) {
  const client = new Anthropic({ apiKey });
  const prompt = `Generate 3 WhatsApp outreach messages for this lead. Reply ONLY with valid JSON, no other text.

Business: ${lead.name}
Type: ${lead.type}
Area: ${lead.area}, Gurgaon
Hiring pain: ${lead.pain || 'Needs reliable staff'}

As Leena, generate:
- msg0: Day 0 outreach (<100 words, Hinglish, start with their pain, one CTA, founder tone, no "platform"/"solution")
- msg3: Day 3 follow-up (<60 words, acknowledge busy, end with yes/no question)
- msg7: Day 7 final (<40 words, graceful, mention 30-day guarantee)

JSON format: {"msg0":"...","msg3":"...","msg7":"..."}`;

  const r = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
    messages: [{ role: 'user', content: prompt }],
  });

  const raw = r.content[0].text.trim();
  const match = raw.match(/\{[\s\S]*\}/);
  if (!match) throw new Error('Could not parse AI response');
  const msgs = JSON.parse(match[0]);

  return db.updateLead(lead.id, {
    msg0: msgs.msg0 || '',
    msg3: msgs.msg3 || '',
    msg7: msgs.msg7 || '',
  });
}

// ── WHATSAPP INCOMING ──────────────────────────────────────────────────
wa.onMessage(async (msg) => {
  const phone = msg.from.replace('@c.us', '');
  const lead = db.addIncoming(phone, msg.body);

  if (lead) {
    console.log(`[WA] Reply from lead: ${lead.name}`);
    broadcast('message_received', { lead: lead.name, phone: lead.phone, text: msg.body });
    broadcast('lead_updated', lead);
    db.addLog({ type: 'reply_received', lead: lead.name, msg: `Reply: "${msg.body.slice(0, 60)}"` });
    broadcast('log_entry', db.getLog()[0]);

    await wa.send(OWNER,
      `*Switch Alert — Lead replied!*\n\n*${lead.name}* (${lead.phone}) just replied:\n\n"${msg.body}"\n\nOpen dashboard to respond with Rahul or Priya.`
    ).catch(() => {});
  }
});

// ── WHATSAPP READY EVENT ───────────────────────────────────────────────
// Poll WA state and broadcast changes
let lastWaConnected = false;
setInterval(() => {
  const s = wa.getState();
  if (s.connected !== lastWaConnected) {
    lastWaConnected = s.connected;
    broadcast('wa_status', s);
    if (s.connected) {
      // Auto-send pending Day 0 messages
      const leads = db.getLeads();
      const pending = leads.filter(l => l.msg0 && !l.sentAt && l.phone);
      if (pending.length > 0) {
        console.log(`[WA] Connected — auto-sending ${pending.length} pending Day 0 messages`);
        (async () => {
          for (const lead of pending) {
            try {
              await wa.send(lead.phone, lead.msg0);
              const updated = db.updateLead(lead.id, { sentAt: new Date().toISOString(), status: 'contacted' });
              db.addLog({ type: 'auto_send', lead: lead.name, msg: 'Day 0 auto-sent on WA connect' });
              broadcast('lead_updated', updated);
              broadcast('log_entry', db.getLog()[0]);
              broadcast('message_sent', { lead: lead.name, phone: lead.phone, type: 'day0' });
              await new Promise(r => setTimeout(r, 4000 + Math.random() * 4000));
            } catch (e) {
              db.addLog({ type: 'error', lead: lead.name, msg: `Auto-send failed: ${e.message}` });
              broadcast('log_entry', db.getLog()[0]);
            }
          }
        })();
      }
    }
  }
  // Always broadcast QR state while initializing
  if (s.initializing || s.qrImage) {
    broadcast('wa_status', s);
  }
}, 2000);

// ── START ──────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n  Switch Intern Team v3.0`);
  console.log(`  Dashboard: http://localhost:${PORT}`);
  console.log(`  Owner: ${OWNER}\n`);

  wa.init();
  const apiKey = process.env.ANTHROPIC_API_KEY;
  scheduler.start(apiKey);
});
