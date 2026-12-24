// The sample data. Dates are counted from today, so the demo never looks out of date.

export const USERS = [
  { id: 'investor', name: 'Alexandra Chen', email: 'investor@nexus.com', role: 'investor',     avatar: 'AC', company: 'Apex Ventures' },
  { id: 'founder',  name: 'Marcus Webb',    email: 'founder@nexus.com',  role: 'entrepreneur', avatar: 'MW', company: 'TechFlow Inc.' },
]

export const DEMO_PASSWORD = 'password123'

export const CONTACTS = [
  ...USERS,
  { id: 'sarah', name: 'Sarah Mitchell', role: 'investor',     avatar: 'SM', company: 'Bright Capital' },
  { id: 'james', name: 'James Okafor',   role: 'entrepreneur', avatar: 'JO', company: 'GreenPath Ltd.' },
]

// What each company had before the payments in the list below
export const OPENING_BALANCE = { 'Apex Ventures': 4760000, 'TechFlow Inc.': 344800 }

function at(days, hour = 12, minutes = 0) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, minutes, 0, 0)
  return date.toISOString()
}

const later = (iso, minutes) => new Date(new Date(iso).getTime() + minutes * 60000).toISOString()

export function createSeed() {
  const [alexandra, marcus] = USERS.map(u => u.name)
  const meeting = (id, title, start, minutes, status, from, to) => ({ id, title, start, end: later(start, minutes), status, from, to })

  return {
    createdAt: new Date().toISOString(),

    meetings: [
      meeting('m1', 'Portfolio review',        at(-2, 16),     60, 'confirmed', alexandra, 'Sarah Mitchell'),
      meeting('m2', 'Seed round discussion',   at(1, 10),      60, 'confirmed', marcus, alexandra),
      meeting('m3', 'Product demo',            at(3, 14),      45, 'pending',   marcus, alexandra),
      meeting('m4', 'Term sheet follow-up',    at(4, 11),      60, 'pending',   alexandra, marcus),
      meeting('m5', 'Intro call',              at(6, 9, 30),   30, 'confirmed', 'Sarah Mitchell', marcus),
      meeting('m6', 'GreenPath pitch',         at(8, 15),      60, 'pending',   'James Okafor', alexandra),
    ],

    documents: [
      { id: 'd1', name: 'Term Sheet - TechFlow Inc.pdf',       size: '245 KB', status: 'signed', date: at(-6),  parties: [alexandra, marcus], signatures: { [alexandra]: 'typed', [marcus]: 'typed' } },
      { id: 'd2', name: 'NDA - TechFlow Inc.pdf',              size: '128 KB', status: 'review', date: at(-3),  parties: [alexandra, marcus], signatures: {} },
      { id: 'd3', name: 'Investment Agreement - Series A.pdf', size: '512 KB', status: 'draft',  date: at(-1),  parties: [alexandra, marcus], signatures: {} },
      { id: 'd4', name: 'Due Diligence Report.pdf',            size: '1.2 MB', status: 'review', date: at(-2),  parties: [alexandra, marcus], signatures: { [marcus]: 'typed' } },
    ],

    payments: [
      { id: 'p1', amount: 10000,  from: 'Apex Ventures',  to: 'TechFlow Inc.',  status: 'completed', date: at(-1),  note: 'Milestone payment' },
      { id: 'p2', amount: 75000,  from: 'GreenPath Ltd.', to: 'Apex Ventures',  status: 'failed',    date: at(-1),  note: 'Deal deposit' },
      { id: 'p3', amount: 250000, from: 'Bright Capital', to: 'Apex Ventures',  status: 'pending',   date: at(-2),  note: 'Portfolio transfer' },
      { id: 'p4', amount: 50000,  from: 'Apex Ventures',  to: 'GreenPath Ltd.', status: 'completed', date: at(-3),  note: 'Seed funding' },
      { id: 'p5', amount: 4800,   from: 'TechFlow Inc.',  to: 'Cloudline',      status: 'completed', date: at(-4),  note: 'Hosting, yearly' },
      { id: 'p6', amount: 500000, from: 'Apex Ventures',  to: 'TechFlow Inc.',  status: 'completed', date: at(-5),  note: 'Series A investment' },
    ],

    deals: [
      { company: 'TechFlow Inc.',  ask: 1200000, raised: 850000, stage: 'Series A', sector: 'SaaS' },
      { company: 'GreenPath Ltd.', ask: 200000,  raised: 80000,  stage: 'Seed',     sector: 'CleanTech' },
      { company: 'MedCore Health', ask: 1000000, raised: 600000, stage: 'Series B', sector: 'HealthTech' },
    ],

    // Who did what. The other person gets it as a notification.
    activity: [
      { id: 'a1', type: 'meeting',  text: 'asked for a meeting: Product demo',          by: marcus,           to: [alexandra],         at: at(0, 0, -100) },
      { id: 'a2', type: 'document', text: 'signed Due Diligence Report',                by: marcus,           to: [alexandra],         at: at(-1, 15) },
      { id: 'a3', type: 'meeting',  text: 'asked for a meeting: Term sheet follow-up',  by: alexandra,        to: [marcus],            at: at(-1, 12) },
      { id: 'a4', type: 'payment',  text: 'sent $10,000 to TechFlow Inc.',              by: alexandra,        to: [marcus],            at: at(-1, 9) },
      { id: 'a5', type: 'document', text: 'uploaded NDA - TechFlow Inc.',               by: alexandra,        to: [marcus],            at: at(-3, 11) },
      { id: 'a6', type: 'meeting',  text: 'asked for a meeting: GreenPath pitch',       by: 'James Okafor',   to: [alexandra],         at: at(-3, 10) },
      { id: 'a7', type: 'payment',  text: 'sent $500,000 to TechFlow Inc.',             by: alexandra,        to: [marcus],            at: at(-5, 14) },
    ],

    read: {}, // when each person last opened their notifications
  }
}
