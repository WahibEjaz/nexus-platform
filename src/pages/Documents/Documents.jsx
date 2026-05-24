import { useState, useRef } from 'react'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import styles from './Documents.module.css'

const INITIAL_DOCS = [
  { id: '1', name: 'Term Sheet - TechFlow Inc.pdf',      size: '245 KB', status: 'signed',     date: '2026-05-20', type: 'pdf' },
  { id: '2', name: 'NDA - GreenPath Ltd.pdf',            size: '128 KB', status: 'in-review',  date: '2026-05-22', type: 'pdf' },
  { id: '3', name: 'Investment Agreement - Series A.pdf', size: '512 KB', status: 'draft',      date: '2026-05-24', type: 'pdf' },
  { id: '4', name: 'Due Diligence Report Q2.pdf',        size: '1.2 MB', status: 'in-review',  date: '2026-05-23', type: 'pdf' },
]

const STATUS_VARIANTS = {
  draft:      'warning',
  'in-review': 'info',
  signed:     'success',
}

export function Documents() {
  const [docs, setDocs]             = useState(INITIAL_DOCS)
  const [selected, setSelected]     = useState(null)
  const [showSign, setShowSign]     = useState(false)
  const [signed, setSigned]         = useState(false)
  const [dragOver, setDragOver]     = useState(false)
  const canvasRef                   = useRef(null)
  const isDrawing                   = useRef(false)
  const fileRef                     = useRef(null)

  // Canvas drawing for signature
  const startDraw = (e) => {
    isDrawing.current = true
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    ctx.beginPath()
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top)
  }

  const draw = (e) => {
    if (!isDrawing.current) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const rect = canvas.getBoundingClientRect()
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.strokeStyle = '#7c5cfc'
    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top)
    ctx.stroke()
  }

  const stopDraw = () => { isDrawing.current = false }

  const clearSignature = () => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setSigned(false)
  }

  const applySignature = () => {
    setDocs(ds => ds.map(d => d.id === selected.id ? { ...d, status: 'signed' } : d))
    setSelected(s => ({ ...s, status: 'signed' }))
    setShowSign(false)
    setSigned(true)
  }

  const handleUpload = (files) => {
    Array.from(files).forEach(file => {
      const newDoc = {
        id: Date.now().toString(),
        name: file.name,
        size: file.size > 1024 * 1024
          ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
          : `${Math.round(file.size / 1024)} KB`,
        status: 'draft',
        date: new Date().toISOString().split('T')[0],
        type: file.name.split('.').pop(),
      }
      setDocs(ds => [newDoc, ...ds])
    })
  }

  const updateStatus = (id, status) => {
    setDocs(ds => ds.map(d => d.id === id ? { ...d, status } : d))
    if (selected?.id === id) setSelected(s => ({ ...s, status }))
  }

  return (
    <div className={styles.page}>
      <div className={styles.layout}>

        {/* Left — document list */}
        <div className={styles.left}>
          {/* Upload area */}
          <div
            className={[styles.uploadZone, dragOver ? styles.dragOver : ''].join(' ')}
            onDragOver={e => { e.preventDefault(); setDragOver(true) }}
            onDragLeave={() => setDragOver(false)}
            onDrop={e => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files) }}
            onClick={() => fileRef.current.click()}
          >
            <span className={styles.uploadIcon}>📄</span>
            <div className={styles.uploadText}>Drop files here or <span className={styles.uploadLink}>browse</span></div>
            <div className={styles.uploadSub}>PDF, DOC, DOCX supported</div>
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" multiple hidden onChange={e => handleUpload(e.target.files)} />
          </div>

          {/* Document list */}
          <Card title="Documents" subtitle={`${docs.length} files`}>
            <div className={styles.docList}>
              {docs.map(doc => (
                <div
                  key={doc.id}
                  className={[styles.docRow, selected?.id === doc.id ? styles.docRowActive : ''].join(' ')}
                  onClick={() => setSelected(doc)}
                >
                  <span className={styles.docIcon}>
                    {doc.type === 'pdf' ? '📕' : '📝'}
                  </span>
                  <div className={styles.docInfo}>
                    <div className={styles.docName}>{doc.name}</div>
                    <div className={styles.docMeta}>{doc.size} · {doc.date}</div>
                  </div>
                  <Badge variant={STATUS_VARIANTS[doc.status]}>{doc.status}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right — document preview */}
        <div className={styles.right}>
          {selected ? (
            <Card className={styles.previewCard}>
              {/* Doc header */}
              <div className={styles.previewHeader}>
                <div>
                  <div className={styles.previewName}>{selected.name}</div>
                  <div className={styles.previewMeta}>{selected.size} · Uploaded {selected.date}</div>
                </div>
                <Badge variant={STATUS_VARIANTS[selected.status]}>{selected.status}</Badge>
              </div>

              {/* Mock PDF preview */}
              <div className={styles.pdfPreview}>
                <div className={styles.pdfPage}>
                  <div className={styles.pdfLogo}>NEXUS</div>
                  <div className={styles.pdfTitle}>{selected.name.replace('.pdf', '')}</div>
                  <div className={styles.pdfLine} />
                  <div className={styles.pdfText}>This document is a confidential agreement between the parties listed herein. All terms and conditions outlined in this document are subject to review and acceptance by all parties involved.</div>
                  <div className={styles.pdfLine} />
                  <div className={styles.pdfSection}>Terms & Conditions</div>
                  <div className={styles.pdfText}>1. Both parties agree to maintain strict confidentiality regarding all information shared during negotiations.</div>
                  <div className={styles.pdfText}>2. The investment amount and terms are as specified in Schedule A attached hereto.</div>
                  <div className={styles.pdfText}>3. This agreement shall be governed by the laws of the jurisdiction agreed upon by both parties.</div>
                  <div className={styles.pdfLine} />
                  {selected.status === 'signed' && (
                    <div className={styles.signedBadge}>✅ Digitally Signed</div>
                  )}
                  <div className={styles.pdfSignArea}>
                    <div className={styles.pdfSignBox}>
                      <div className={styles.pdfSignLabel}>Party A Signature</div>
                      {selected.status === 'signed' && <div className={styles.pdfSignature}>Alexandra Chen</div>}
                    </div>
                    <div className={styles.pdfSignBox}>
                      <div className={styles.pdfSignLabel}>Party B Signature</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className={styles.previewActions}>
                {selected.status === 'draft' && (
                  <Button variant="secondary" onClick={() => updateStatus(selected.id, 'in-review')}>
                    Submit for Review
                  </Button>
                )}
                {selected.status === 'in-review' && (
                  <Button onClick={() => setShowSign(true)}>
                    ✍️ Sign Document
                  </Button>
                )}
                {selected.status === 'signed' && (
                  <Button variant="secondary">⬇️ Download</Button>
                )}
              </div>
            </Card>
          ) : (
            <div className={styles.emptyState}>
              <span style={{ fontSize: 48 }}>📄</span>
              <div className={styles.emptyTitle}>Select a document</div>
              <div className={styles.emptySub}>Click any document on the left to preview it</div>
            </div>
          )}
        </div>
      </div>

      {/* Signature modal */}
      {showSign && (
        <div className={styles.overlay} onClick={() => setShowSign(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Sign Document</h3>
              <button className={styles.closeBtn} onClick={() => setShowSign(false)}>✕</button>
            </div>
            <div className={styles.modalBody}>
              <p className={styles.signInstructions}>Draw your signature below:</p>
              <canvas
                ref={canvasRef}
                width={400}
                height={150}
                className={styles.signCanvas}
                onMouseDown={startDraw}
                onMouseMove={draw}
                onMouseUp={stopDraw}
                onMouseLeave={stopDraw}
              />
              <div className={styles.signActions}>
                <Button variant="ghost" onClick={clearSignature}>Clear</Button>
              </div>
            </div>
            <div className={styles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowSign(false)}>Cancel</Button>
              <Button onClick={applySignature}>Apply Signature</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}