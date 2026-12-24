import { useEffect, useRef, useState } from 'react'
import styles from './Documents.module.css'

const PAGES = 30

// Draws the pages of a PDF, on phones too, where browsers do not show one inside a page
export function PdfView({ bytes, title }) {
  const box = useRef(null)
  const [state, setState] = useState('loading') // loading, ready or failed
  const [total, setTotal] = useState(0)

  useEffect(() => {
    let left = false
    let task
    const draw = async () => {
      const [pdfjs, { default: worker }] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
      pdfjs.GlobalWorkerOptions.workerSrc = worker
      task = pdfjs.getDocument({ data: bytes.slice() }) // it takes the bytes away, so give it a copy
      const pdf = await task.promise
      if (left) return
      setTotal(pdf.numPages)
      const canvases = []
      for (let n = 1; n <= Math.min(pdf.numPages, PAGES); n++) {
        const page = await pdf.getPage(n)
        const width = box.current?.clientWidth
        if (left || !width) return
        const viewport = page.getViewport({ scale: width * Math.min(devicePixelRatio, 2) / page.getViewport({ scale: 1 }).width })
        const canvas = document.createElement('canvas')
        canvas.width = viewport.width
        canvas.height = viewport.height
        await page.render({ canvas, viewport }).promise
        if (left) return
        canvases.push(canvas)
        if (n === 1) { box.current.replaceChildren(canvas); setState('ready') } else box.current.append(canvas)
      }
    }
    draw().catch(problem => { if (!left) { console.error(problem); setState('failed') } })
    return () => { left = true; task?.destroy() }
  }, [bytes])

  return (
    <div className={styles.pdfPreview} tabIndex={0} role="region" aria-label={`Pages of ${title}`}>
      {state === 'loading' && <p className={styles.pdfNote} role="status">Opening the document</p>}
      {state === 'failed' && <p className={styles.pdfNote} role="alert">This document could not be shown. Download it to read it.</p>}
      <div ref={box} className={styles.pdfPages} />
      {total > PAGES && <p className={styles.pdfNote}>Only the first {PAGES} of {total} pages are shown here. Download it to read the rest.</p>}
    </div>
  )
}
