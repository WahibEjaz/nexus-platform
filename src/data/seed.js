// The sample data of the demo. Dates are counted from today, so it never looks out of date.

export const DEMO_PEOPLE = {
  alexandra: { name: 'Alexandra Chen', company: 'Apex Ventures',  role: 'investor' },
  marcus:    { name: 'Marcus Webb',    company: 'TechFlow Inc.',  role: 'entrepreneur' },
  sarah:     { name: 'Sarah Mitchell', company: 'Bright Capital', role: 'investor' },
  james:     { name: 'James Okafor',   company: 'GreenPath Ltd.', role: 'entrepreneur' },
  nadia:     { name: 'Nadia Rahman',   company: 'MedCore Health', role: 'entrepreneur' },
}

// The two people a visitor can be
export const DEMO_USERS = { investor: 'alexandra', entrepreneur: 'marcus' }

// What each wallet had before the payments in the list below
export const DEMO_OPENING = { alexandra: 4760000, marcus: 344800 }

function at(days, hour = 12, minutes = 0) {
  const date = new Date()
  date.setDate(date.getDate() + days)
  date.setHours(hour, minutes, 0, 0)
  return date.toISOString()
}

const later = (iso, minutes) => new Date(new Date(iso).getTime() + minutes * 60000).toISOString()

export function createSeed() {
  const meeting = (title, start, minutes, status, from, to) => ({ title, start, end: later(start, minutes), status, from, to })
  const both = { alexandra: true, marcus: true }
  const typed = days => ({ mark: 'typed', at: at(days) })

  return {
    createdAt: new Date().toISOString(),

    meetings: {
      m1: meeting('Portfolio review',      at(-2, 16),   60, 'confirmed', 'alexandra', 'sarah'),
      m2: meeting('Seed round discussion', at(1, 10),    60, 'confirmed', 'marcus', 'alexandra'),
      m3: meeting('Product demo',          at(3, 14),    45, 'pending',   'marcus', 'alexandra'),
      m4: meeting('Term sheet follow-up',  at(4, 11),    60, 'pending',   'alexandra', 'marcus'),
      m5: meeting('Intro call',            at(6, 9, 30), 30, 'confirmed', 'sarah', 'marcus'),
      m6: meeting('GreenPath pitch',       at(8, 15),    60, 'pending',   'james', 'alexandra'),
    },

    documents: {
      d1: { name: 'Term Sheet - TechFlow Inc.pdf',       owner: 'alexandra', status: 'signed', date: at(-6), parties: both, signatures: { alexandra: typed(-6), marcus: typed(-5) }, sample: true },
      d2: { name: 'NDA - TechFlow Inc.pdf',              owner: 'alexandra', status: 'review', date: at(-3), parties: both, sample: true },
      d3: { name: 'Investment Agreement - Series A.pdf', owner: 'alexandra', status: 'draft',  date: at(-1), parties: { alexandra: true }, sample: true },
      d4: { name: 'Due Diligence Report.pdf',            owner: 'marcus',    status: 'review', date: at(-2), parties: both, signatures: { marcus: typed(-1) }, sample: true },
    },

    payments: {
      p1: { amount: 10000,  from: 'alexandra', to: 'marcus',    status: 'completed', date: at(-1), note: 'Milestone payment' },
      p2: { amount: 75000,  from: 'james',     to: 'alexandra', status: 'failed',    date: at(-1), note: 'Deal deposit' },
      p3: { amount: 250000, from: 'sarah',     to: 'alexandra', status: 'pending',   date: at(-2), note: 'Portfolio transfer' },
      p4: { amount: 50000,  from: 'alexandra', to: 'james',     status: 'completed', date: at(-3), note: 'Seed funding' },
      p5: { amount: 4800,   from: 'marcus',    to: 'bank',      status: 'completed', date: at(-4), note: 'Hosting, yearly' },
      p6: { amount: 500000, from: 'alexandra', to: 'marcus',    status: 'completed', date: at(-5), note: 'Series A investment' },
    },

    rounds: {
      marcus: { stage: 'Series A', sector: 'SaaS',       goal: 1200000, about: 'Accounting software for small shops.' },
      james:  { stage: 'Seed',     sector: 'CleanTech',  goal: 200000,  about: 'Solar pumps for farms.' },
      nadia:  { stage: 'Series B', sector: 'HealthTech', goal: 1000000, about: 'Booking and records for clinics.' },
    },

    raised: {
      marcus: { before: { by: 'sarah', amount: 340000 }, p1: { by: 'alexandra', amount: 10000 }, p6: { by: 'alexandra', amount: 500000 } },
      james:  { before: { by: 'sarah', amount: 30000 }, p4: { by: 'alexandra', amount: 50000 } },
      nadia:  { before: { by: 'sarah', amount: 600000 } },
    },

    // Who did what. The other person gets it as a notification.
    activity: {
      a1: { type: 'meeting',  text: 'asked for a meeting: Product demo',         by: 'marcus',    to: ['alexandra'], at: at(0, 0, -100) },
      a2: { type: 'document', text: 'signed Due Diligence Report',               by: 'marcus',    to: ['alexandra'], at: at(-1, 15) },
      a3: { type: 'meeting',  text: 'asked for a meeting: Term sheet follow-up', by: 'alexandra', to: ['marcus'],    at: at(-1, 12) },
      a4: { type: 'payment',  text: 'sent $10,000 to TechFlow Inc.',             by: 'alexandra', to: ['marcus'],    at: at(-1, 9) },
      a5: { type: 'document', text: 'sent NDA - TechFlow Inc for signing',       by: 'alexandra', to: ['marcus'],    at: at(-3, 11) },
      a6: { type: 'meeting',  text: 'asked for a meeting: GreenPath pitch',      by: 'james',     to: ['alexandra'], at: at(-3, 10) },
      a7: { type: 'payment',  text: 'sent $500,000 to TechFlow Inc.',            by: 'alexandra', to: ['marcus'],    at: at(-5, 14) },
    },

    seen: {}, // when each person last opened their notifications
  }
}
