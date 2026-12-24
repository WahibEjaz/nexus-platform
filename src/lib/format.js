export const money = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: amount % 1 ? 2 : 0 }).format(amount)

export const shortMoney = amount =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 }).format(amount)

export const day = iso => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

export const dayAndTime = iso =>
  new Date(iso).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })

// "3 hours ago", "in 2 days"
export function ago(iso) {
  const seconds = (new Date(iso) - Date.now()) / 1000
  const format = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  for (const [unit, size] of [['day', 86400], ['hour', 3600], ['minute', 60]]) {
    if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit)
  }
  return 'just now'
}

export const fileSize = bytes => (bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`)

export const initials = name => name.trim().split(/\s+/).map(word => [...word][0]).filter((_, i, all) => i === 0 || i === all.length - 1).join('').toUpperCase()

export const withoutPdf = name => name.replace(/\.pdf$/i, '')

export const documentStatus = doc => {
  if (doc.status === 'draft') return 'draft'
  if (doc.status === 'signed') return 'signed'
  const count = Object.keys(doc.signatures).length
  return count ? `${count} of ${Object.keys(doc.parties).length} signed` : 'to sign'
}
