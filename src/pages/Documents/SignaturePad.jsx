import { useEffect, useRef, useState } from 'react'
import { useData } from '../../data/DataContext'
import { withoutPdf } from '../../lib/format'
import { Button } from '../../components/ui/Button'
import { Modal } from '../../components/ui/Modal'
import styles from './Documents.module.css'

// Works with a mouse, a finger or a pen. People who cannot draw can use their typed name.
export function SignaturePad({ doc, onClose }) {
  const { signDocument } = useData()
  const canvas = useRef(null)
  const last = useRef(null)
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    // As many pixels as the screen has, so the line is sharp
    const { width, height } = canvas.current.getBoundingClientRect()
    canvas.current.width = width * 2
    canvas.current.height = height * 2
    const pen = canvas.current.getContext('2d')
    pen.scale(2, 2)
    Object.assign(pen, { lineWidth: 2.6, lineCap: 'round', lineJoin: 'round', strokeStyle: '#4a2fd0' })
  }, [])

  const point = event => {
    const box = canvas.current.getBoundingClientRect()
    return [event.clientX - box.left, event.clientY - box.top]
  }

  const start = event => {
    canvas.current.setPointerCapture(event.pointerId)
    last.current = point(event)
  }

  const move = event => {
    if (!last.current) return
    const pen = canvas.current.getContext('2d')
    const next = point(event)
    pen.beginPath()
    pen.moveTo(...last.current)
    pen.lineTo(...next)
    pen.stroke()
    last.current = next
    setDrawn(true)
  }

  const clear = () => {
    canvas.current.getContext('2d').clearRect(0, 0, canvas.current.width, canvas.current.height)
    setDrawn(false)
  }

  const sign = mark => { signDocument(doc, mark); onClose() }

  // A smaller picture is enough, and quicker to save
  const drawing = () => {
    const small = document.createElement('canvas')
    small.width = 480
    small.height = Math.round(480 * canvas.current.height / canvas.current.width)
    small.getContext('2d').drawImage(canvas.current, 0, 0, small.width, small.height)
    return small.toDataURL('image/png')
  }

  return (
    <Modal title={`Sign ${withoutPdf(doc.name)}`} onClose={onClose} footer={
      <>
        <Button variant="secondary" onClick={() => sign('typed')}>Use my typed name</Button>
        <Button disabled={!drawn} onClick={() => sign(drawing())}>Sign document</Button>
      </>
    }>
      <div className={styles.signHead}>
        <p>Draw your signature in the box.</p>
        <Button variant="ghost" size="sm" disabled={!drawn} onClick={clear}>Clear</Button>
      </div>
      <canvas ref={canvas} className={styles.signCanvas} role="img" aria-label="Box for drawing your signature"
        onPointerDown={start} onPointerMove={move} onPointerUp={() => { last.current = null }} onPointerCancel={() => { last.current = null }} />
    </Modal>
  )
}
