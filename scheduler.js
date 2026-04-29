const cron = require('node-cron');
const Anthropic = require('@anthropic-ai/sdk');
const db = require('./db');
const wa = require('./wa');

const OWNER = process.env.OWNER_PHONE || '9205617375';
const delay = ms => new Promise(r => setTimeout(r, ms));

const BRIEFING_PROMPT = `You are the Switch Intern Team for a blue-collar hiring startup in Gurgaon.
Generate a WhatsApp morning briefing for the founder. Format:
*Good morning! Switch Briefing - [date]*

*TODAY'S LEADS (3 targets):*
1. [Business type] in [area] — call at [time]
2. [Business type] in [area] — WhatsApp at [time]
3. [Business type] in [area] — walk-in at [time]

*POST TODAY:* [one LinkedIn/WhatsApp content idea in 10 words]

*MINDSET:* [one sharp sentence]

Keep it under 200 words. Use WhatsApp bold (*text*) not markdown.`;

async function generateBriefing(apiKey) {
  const client = new Anthropic({ apiKey: apiKey || process.env.ANTHROPIC_API_KEY });
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
  const r = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    messages: [{ role: 'user', content: `Generate morning briefing for ${today}` }],
    system: BRIEFING_PROMPT,
  });
  return r.content[0].text;
}

async function runFollowUps() {
  if (!wa.getState().connected) return;
  const leads = db.getLeads();
  const now = Date.now();
  let sent = 0;

  for (const lead of leads) {
    if (!lead.autoFollowUp || lead.replied) continue;

    const daysSince = lead.sentAt ? (now - new Date(lead.sentAt)) / 86400000 : null;

    if (daysSince !== null && daysSince >= 7 && !lead.sent7At && lead.msg7) {
      try {
        await wa.send(lead.phone, lead.msg7);
        db.updateLead(lead.id, { sent7At: new Date().toISOString(), status: 'follow_up_2' });
        db.addLog({ type: 'auto_send', lead: lead.name, msg: 'Day 7 follow-up sent' });
        sent++;
        await delay(5000 + Math.random() * 8000);
      } catch (e) {
        db.addLog({ type: 'error', lead: lead.name, msg: `Day 7 failed: ${e.message}` });
      }
      continue;
    }

    if (daysSince !== null && daysSince >= 3 && !lead.sent3At && lead.msg3) {
      try {
        await wa.send(lead.phone, lead.msg3);
        db.updateLead(lead.id, { sent3At: new Date().toISOString(), status: 'follow_up_1' });
        db.addLog({ type: 'auto_send', lead: lead.name, msg: 'Day 3 follow-up sent' });
        sent++;
        await delay(5000 + Math.random() * 8000);
      } catch (e) {
        db.addLog({ type: 'error', lead: lead.name, msg: `Day 3 failed: ${e.message}` });
      }
    }
  }

  if (sent > 0) console.log(`[Scheduler] Sent ${sent} follow-up(s)`);
}

function start(apiKey) {
  // Morning briefing — 9:00 AM IST
  cron.schedule('0 9 * * *', async () => {
    console.log('[Scheduler] Sending morning briefing...');
    try {
      if (!wa.getState().connected) return;
      const text = await generateBriefing(apiKey);
      await wa.send(OWNER, text);
      db.addLog({ type: 'briefing', msg: 'Morning briefing sent to owner' });
    } catch (e) {
      console.error('[Scheduler] Briefing failed:', e.message);
    }
  }, { timezone: 'Asia/Kolkata' });

  // Follow-up check — every 2 hours
  cron.schedule('0 */2 * * *', runFollowUps, { timezone: 'Asia/Kolkata' });

  // Daily lead gen reminder to owner — 11:00 AM IST
  cron.schedule('0 11 * * *', async () => {
    try {
      if (!wa.getState().connected) return;
      const leads = db.getLeads();
      const newLeads = leads.filter(l => l.status === 'new').length;
      const contacted = leads.filter(l => l.sentAt).length;
      const replied = leads.filter(l => l.replied).length;
      const msg = `*Switch Pipeline Update*\n\nNew leads: ${newLeads}\nContacted: ${contacted}\nReplied: ${replied}\n\nKeep pushing — your first client is one conversation away.`;
      await wa.send(OWNER, msg);
    } catch {}
  }, { timezone: 'Asia/Kolkata' });

  console.log('[Scheduler] Running (IST) — briefing 9am, follow-ups every 2h, update 11am');
}

module.exports = { start, generateBriefing, runFollowUps };
