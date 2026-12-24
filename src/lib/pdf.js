import { day, withoutPdf } from './format'

const library = () => import('pdf-lib')

// The sample agreement in the demo
export async function samplePdf(name) {
  const { PDFDocument, rgb, StandardFonts } = await library()
  const pdf = await PDFDocument.create()
  const page = pdf.addPage([595, 842])
  const regular = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const ink = rgb(0.1, 0.1, 0.18)
  let y = 770
  const line = (text, size = 11.5, font = regular, gap = 10) => {
    page.drawText(text, { x: 60, y, size, font, color: ink, maxWidth: 475, lineHeight: size * 1.5 })
    y -= Math.ceil(font.widthOfTextAtSize(text, size) / 475) * size * 1.5 + gap
  }
  line(withoutPdf(name), 21, bold, 14)
  line('This is a sample agreement between the parties who sign it. It was written for the Nexus demo and has no legal effect.', 11.5, regular, 18)
  line('Terms', 14, bold, 6)
  line('1. Both parties keep everything shared during the talks confidential.')
  line('2. The amount and the terms are listed in Schedule A.')
  line('3. Either party can leave the talks at any time by saying so in writing.', 11.5, regular, 18)
  line('Schedule A', 14, bold, 6)
  line('Amount, share class and closing date are agreed in the meetings planned in Nexus.')
  return pdf.save()
}

// Throws when the file is not a PDF, or is locked with a password
export async function checkPdf(bytes) {
  const { PDFDocument } = await library()
  await PDFDocument.load(bytes)
}

const picture = source => new Promise((resolve, reject) => {
  const image = new Image()
  image.onload = () => resolve(image)
  image.onerror = reject
  image.src = source
})

// Adds a page with every signature. It is drawn as a picture, so names in any script come out right.
export async function signedPdf(bytes, doc, person) {
  const { PDFDocument } = await library()
  const pdf = await PDFDocument.load(bytes)

  const canvas = document.createElement('canvas')
  canvas.width = 1190
  canvas.height = 1684
  const pen = canvas.getContext('2d')
  pen.scale(2, 2)
  pen.fillStyle = '#fff'
  pen.fillRect(0, 0, 595, 842)
  const write = (text, x, y, font, color = '#1a1a2e') => { pen.font = font; pen.fillStyle = color; pen.fillText(text, x, y, 230) }
  write('Signatures', 60, 90, 'bold 22px Helvetica, Arial, sans-serif')
  pen.font = '12px Helvetica, Arial, sans-serif'
  pen.fillText(withoutPdf(doc.name), 60, 112, 475)

  for (const [i, id] of Object.keys(doc.parties).entries()) {
    const { mark, at } = doc.signatures[id]
    const { name, company } = person(id)
    const x = 60 + (i % 2) * 250
    const y = 230 + Math.floor(i / 2) * 150
    if (mark === 'typed') write(name, x, y - 10, 'italic 24px Georgia, serif', '#4a2fd0')
    else {
      const image = await picture(mark)
      const scale = Math.min(200 / image.width, 60 / image.height)
      pen.drawImage(image, x, y - 6 - image.height * scale, image.width * scale, image.height * scale)
    }
    pen.fillStyle = '#9ca3af'
    pen.fillRect(x, y, 215, 1)
    write(name, x, y + 18, 'bold 12px Helvetica, Arial, sans-serif')
    write(company, x, y + 34, '11px Helvetica, Arial, sans-serif')
    write(`Signed on ${day(at)}`, x, y + 50, '11px Helvetica, Arial, sans-serif')
  }

  const page = pdf.addPage([595, 842])
  page.drawImage(await pdf.embedPng(canvas.toDataURL('image/png')), { x: 0, y: 0, width: 595, height: 842 })
  return pdf.save()
}

export function download(bytes, name) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }))
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
