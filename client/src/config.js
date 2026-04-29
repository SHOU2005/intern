export const INTERNS = {
  leena: {
    name: 'Leena', role: 'Lead Generation', color: '#a855f7', initial: 'L',
    placeholder: 'Leena, find leads — PG owners in Sector 40-50...',
    hint: '<strong>Leena, find leads —</strong> [business type] in [area]',
    autoTask: 'Leena, give me 3 top lead targets for today in Gurgaon. Format: numbered list, business type + area + best contact time + channel. No extra text.',
    quickActions: [
      { label: 'PG Owners Sec 40–50',      prompt: 'Leena, find leads — PG owners in Sector 40 to 50 Gurgaon' },
      { label: 'Restaurants Cyber City',    prompt: 'Leena, find leads — restaurants and dhabas in Cyber City / Udyog Vihar Gurgaon' },
      { label: 'Warehouses Manesar',        prompt: 'Leena, find leads — warehouses and factories in IMT Manesar' },
      { label: 'Security Firms',            prompt: 'Leena, find leads — security companies needing guards in Gurgaon' },
      { label: 'Hospitals & Clinics',       prompt: 'Leena, find leads — hospitals and clinics needing housekeeping in Gurgaon' },
      { label: 'Shops & Retail',            prompt: 'Leena, find leads — shops and retail businesses needing helpers or peons in MG Road belt Gurgaon' },
    ],
  },
  priya: {
    name: 'Priya', role: 'Proposals & Closing', color: '#3b8eff', initial: 'P',
    placeholder: 'Priya, write proposal — client name, business type, workers needed...',
    hint: '<strong>Priya, write proposal —</strong> [client, type, workers needed, stage]',
    autoTask: 'Priya, give me the key points of a killer 60-second pitch for a PG owner in Gurgaon who has 20 rooms and 2 housekeeping staff keep quitting. Bullet points only, under 80 words.',
    quickActions: [
      { label: 'PG — Housekeeping',        prompt: 'Priya, write proposal — Client: Rajesh (PG owner, Sector 46), Workers: 2 housekeeping staff, Stage: warm (met yesterday)' },
      { label: 'Restaurant — Cook+Helper', prompt: 'Priya, write proposal — Client: Mohan (restaurant, Cyber City), Workers: 1 cook + 1 helper, Stage: warm (expressed interest over call)' },
      { label: 'Warehouse — Helpers',      prompt: 'Priya, write proposal — Client: Sandeep (warehouse, Manesar), Workers: 4 loading helpers, Stage: cold first contact' },
      { label: 'Society — Guards',         prompt: 'Priya, write proposal — Client: Vikram (society manager, DLF Phase 3), Workers: 3 security guards, Stage: warm (requested proposal)' },
    ],
  },
  rahul: {
    name: 'Rahul', role: 'Objection Handler', color: '#ff4d6d', initial: 'R',
    placeholder: 'Rahul, handle this objection: "..." — paste what the client said',
    hint: '<strong>Rahul, handle this objection:</strong> "paste what they said"',
    autoTask: 'Rahul, give me the #1 mindset tip for handling "bahut costly hai" objections from PG owners in Gurgaon. One sharp paragraph, no fluff.',
    quickActions: [
      { label: '"Bahut costly hai"',         prompt: 'Rahul, handle this objection: "Bahut costly hai yaar, hum khud hire kar lete hain saste mein"' },
      { label: '"Khud hire karte hain"',     prompt: 'Rahul, handle this objection: "Hum khud hire kar lete hain, kisi agency ki zaroorat nahi"' },
      { label: '"Pehle bura experience"',    prompt: 'Rahul, handle this objection: "Pehle agency se hire kiya tha, bahut bura experience tha"' },
      { label: '"Sochna padega"',            prompt: 'Rahul, handle this objection: "Sochna padega, abhi decide nahi kar sakta"' },
      { label: '"WhatsApp pe bhejo"',        prompt: 'Rahul, handle this objection: "Details WhatsApp pe bhej do, main dekhunga"' },
      { label: '"Naya company hai"',         prompt: 'Rahul, handle this objection: "Aapki company toh naya hai, experience nahi hai"' },
      { label: '"Guarantee pe trust nahi"',  prompt: 'Rahul, handle this objection: "Guarantee ki baat toh sab karte hain, reality mein kuch nahi hota"' },
      { label: '"Competitor sasta hai"',     prompt: 'Rahul, handle this objection: "Competitor X zyada sasta deta hai, aap kyun itna charge karte ho"' },
    ],
  },
  kavya: {
    name: 'Kavya', role: 'Content & Brand', color: '#ff69b4', initial: 'K',
    placeholder: 'Kavya, create content — topic or goal...',
    hint: '<strong>Kavya, create content —</strong> [topic and goal]',
    autoTask: 'Kavya, give me 1 WhatsApp broadcast message and 1 LinkedIn post hook line for Switch today. Keep it under 60 words total.',
    quickActions: [
      { label: 'Worker Success Story',     prompt: 'Kavya, create content — topic: a young man from a village found stable work as security guard in Gurgaon through Switch, goal: emotional trust' },
      { label: '30-Day Guarantee',         prompt: "Kavya, create content — topic: Switch's 30-day free replacement guarantee, goal: make business owners feel safe" },
      { label: 'PG Owner Pain Point',      prompt: 'Kavya, create content — topic: PG owners in Gurgaon struggling to find reliable housekeeping staff, goal: make them feel understood' },
      { label: 'Behind The Scenes',        prompt: 'Kavya, create content — topic: how Switch screens and places workers with OTP verification, goal: build credibility' },
      { label: 'Why We Started Switch',    prompt: 'Kavya, create content — topic: the real reason Switch was started, the gap in blue-collar hiring in Gurgaon' },
    ],
  },
  arjun: {
    name: 'Arjun', role: 'Screener & Ops', color: '#00d68f', initial: 'A',
    placeholder: "Arjun, screen this: — paste candidate's message or profile",
    hint: '<strong>Arjun, screen this:</strong> "paste candidate message or profile"',
    autoTask: 'Arjun, give me the 5 most important screening questions to ask a potential Switch Captain in Gurgaon. Numbered list, short and sharp.',
    quickActions: [
      { label: 'Screen Captain (Basic)',    prompt: 'Arjun, screen this: "Hi, mera naam Suresh Kumar hai. Main Gurgaon mein 5 saal se recruitment ka kaam kar raha hoon. PG owners aur apartments mein housekeeping aur security staff provide karta hoon. Mere paas sector 45, 46, 47 mein 50+ contacts hain. Kya main Switch Captain ban sakta hoon?"' },
      { label: 'Screen Captain (Detailed)', prompt: 'Arjun, screen this: "Bhai mera naam Deepak hai, main Faridabad se hoon. 3 saal pehle ek manpower agency mein kaam kiya tha. Abhi freelance kar raha hoon. Mere paas factories mein kuch contacts hain. Commission-only bhi chalega pehle. Kitna milega per placement?"' },
      { label: 'Screen Worker Profile',    prompt: 'Arjun, screen this: "Mera naam Ramesh Yadav hai. Main housekeeping ka kaam dhund raha hoon. 3 saal experience hai hotel mein. Abhi unemployed hoon 2 mahine se. Sector 45 ke paas rehta hoon."' },
    ],
  },
  riya: {
    name: 'Riya', role: 'Community Manager', color: '#14b8a6', initial: 'Ri',
    placeholder: 'Riya, engage group — write a welcome/job update/announcement...',
    hint: '<strong>Riya, engage group —</strong> [purpose or ask]',
    autoTask: 'Riya, write 3 WhatsApp group messages for Switch talent pool: (1) a warm welcome message for new members, (2) a weekly job availability update for Gurgaon, (3) a motivational Monday message. Keep each under 80 words, Hinglish, friendly tone.',
    quickActions: [
      { label: 'Welcome New Members',    prompt: 'Riya, write a warm welcome message for new members joining the Switch talent pool WhatsApp group. Friendly, Hinglish, mention what Switch does, what they can expect. Under 60 words.' },
      { label: 'Weekly Jobs Update',     prompt: 'Riya, write a weekly job update for the Switch WhatsApp group. Mention available positions in Gurgaon: housekeeping, security, cooks, helpers. Encourage people to DM. Under 80 words.' },
      { label: 'Motivational Monday',    prompt: 'Riya, write a Monday motivation message for the Switch talent group. Encourage job seekers, remind them Switch is here to help place them. Hinglish. Under 50 words.' },
      { label: 'Referral Drive',         prompt: 'Riya, create a referral message for the Switch group asking members to refer friends who need jobs in Gurgaon. Make it feel personal not salesy. Under 70 words.' },
      { label: 'Poll: Job Preference',   prompt: 'Riya, write a quick engagement poll message for the Switch group asking members what kind of work they are looking for: housekeeping/security/cook/other. Keep it short and casual.' },
      { label: 'Success Story Post',     prompt: 'Riya, write a short success story post for the Switch group about a worker who got placed through Switch and is happy. Make it inspiring. Under 80 words.' },
    ],
  },
  maya: {
    name: 'Maya', role: 'Social Media Marketing', color: '#00bfff', initial: 'M',
    placeholder: 'Maya, create social post — target: workers or clients, platform: Facebook / Instagram / Naukri...',
    hint: '<strong>Maya, create social post —</strong> [target audience] on [platform]',
    autoTask: 'Maya, give me 2 Facebook group post templates — one for recruiting housekeeping workers, one for recruiting security guards in Gurgaon. Ready to copy-paste. Under 100 words each.',
    quickActions: [
      { label: 'Facebook: Recruit Workers', prompt: 'Maya, create social post — target: workers/candidates looking for housekeeping jobs in Gurgaon, platform: Facebook groups, goal: get them to WhatsApp us' },
      { label: 'Facebook: Security Guards',  prompt: 'Maya, create social post — target: unemployed security guards in Gurgaon/Faridabad, platform: Facebook groups, goal: register with Switch' },
      { label: 'Naukri: Cook Posting',       prompt: 'Maya, create social post — target: experienced cooks looking for restaurant work, platform: Naukri.com and Apna app, goal: attract quality candidates' },
      { label: 'Instagram: Brand Story',     prompt: 'Maya, create social post — target: small business owners in Gurgaon, platform: Instagram, goal: awareness that Switch places verified workers' },
      { label: 'Facebook: Business Clients', prompt: 'Maya, create social post — target: PG owners and restaurant owners in Gurgaon Facebook groups, platform: Facebook, goal: generate business inquiries for Switch' },
      { label: 'WhatsApp: Candidate Drive',  prompt: 'Maya, create social post — target: candidates from informal networks, platform: WhatsApp groups and status, goal: spread word about Switch job placement' },
    ],
  },
}

export const TEAM_MODES = [
  { icon: '☀️', label: 'Morning Briefing',   prompt: 'Team, morning briefing' },
  { icon: '🌙', label: 'End of Day Review',  prompt: 'Team, end of day review' },
  { icon: '📊', label: 'Weekly Review',      prompt: 'Team, weekly review' },
]

export const LEAD_TYPES = [
  'PG / Hostel', 'Restaurant / Dhaba', 'Warehouse / Godown',
  'Factory', 'Security Firm', 'Hospital / Clinic',
  'Shop / Retail', 'Construction', 'Other',
]

export const TYPE_EMOJI = {
  'PG / Hostel': '🏠', 'Restaurant / Dhaba': '🍽️', 'Warehouse / Godown': '📦',
  'Factory': '🏭', 'Security Firm': '🛡️', 'Hospital / Clinic': '🏥',
  'Shop / Retail': '🛍️', 'Construction': '🏗️',
}

export const STATUS_LABEL = {
  new: 'New', contacted: 'Contacted', follow_up_1: 'Follow-up 1',
  follow_up_2: 'Follow-up 2', replied: 'Replied', closed: 'Closed', lost: 'Lost',
}

export const STATUS_COLOR = {
  new:         'bg-muted/30 text-dim border border-bdr',
  contacted:   'bg-priya/10 text-priya border border-priya/20',
  follow_up_1: 'bg-yellow/10 text-yellow border border-yellow/20',
  follow_up_2: 'bg-orange/10 text-olight border border-orange/20',
  replied:     'bg-green/10 text-green border border-green/20',
  closed:      'bg-arjun/10 text-arjun border border-arjun/20',
  lost:        'bg-red/10 text-red border border-red/20',
}
