// The sample agreement shown on screen and written into the PDF
export const INTRO = 'This is a sample agreement between the parties listed below. It was written for the Nexus demo and has no legal effect.'
export const TERMS = [
  'Both parties keep everything shared during the talks confidential.',
  'The amount and the terms are listed in Schedule A.',
  'Either party can leave the talks at any time by saying so in writing.',
]

export async function downloadPdf(doc) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const line = (text, y, size, style = 'normal') => {
    pdf.setFont('helvetica', style)
    pdf.setFontSize(size)
    const rows = pdf.splitTextToSize(text, 170)
    pdf.text(rows, 20, y)
    return y + rows.length * size * 0.45
  }

  pdf.setTextColor(106, 73, 242)
  line('NEXUS', 22, 10, 'bold')
  pdf.setTextColor(26, 26, 46)
  let y = line(doc.name.replace(/\.\w+$/, ''), 34, 18, 'bold') + 6
  y = line(INTRO, y, 11) + 8
  y = line('Terms', y, 13, 'bold') + 3
  TERMS.forEach((term, i) => { y = line(`${i + 1}. ${term}`, y, 11) + 3 })

  y += 24
  doc.parties.forEach((name, i) => {
    const x = 20 + i * 90
    const mark = doc.signatures[name]
    if (mark?.startsWith('data:')) pdf.addImage(mark, 'PNG', x, y - 22, 60, 20)
    else if (mark) {
      pdf.setFont('times', 'italic')
      pdf.setFontSize(18)
      pdf.text(name, x, y - 5)
    }
    pdf.line(x, y, x + 75, y)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(10)
    pdf.text(name, x, y + 6)
  })
  pdf.save(`${doc.name.replace(/\.\w+$/, '')} (signed).pdf`)
}
