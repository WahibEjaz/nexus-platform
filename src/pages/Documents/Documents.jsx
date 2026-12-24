import { useEffect, useRef, useState } from 'react'
import { DownloadSimple, FileText, PaperPlaneTilt, PenNib, SealCheck, UploadSimple } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { getFile, useData } from '../../data/DataContext'
import { day, documentStatus } from '../../lib/format'
import { downloadPdf, INTRO, TERMS } from '../../lib/documentText'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { SignaturePad } from './SignaturePad'
import styles from './Documents.module.css'

const VARIANTS = { draft: 'default', review: 'info', signed: 'success' }

function Page({ doc }) {
  const file = getFile(doc.id)
  const title = doc.name.replace(/\.\w+$/, '')

  return (
    <div className={styles.pdfPreview} tabIndex={0} role="region" aria-label={`Preview of ${title}`}>
      <div className={styles.pdfPage}>
        <h3 className={styles.pdfTitle}>{title}</h3>
        {doc.uploaded ? (
          <p className={styles.pdfText}>
            {file
              ? <>Your file never leaves this device. <a href={file} target="_blank" rel="noreferrer">Open {doc.name}</a></>
              : 'Your file was only kept until the page was reloaded, because this demo has no server.'}
          </p>
        ) : (
          <>
            <p className={styles.pdfText}>{INTRO}</p>
            <h4 className={styles.pdfSection}>Terms</h4>
            <ol className={styles.pdfText}>{TERMS.map(term => <li key={term}>{term}</li>)}</ol>
          </>
        )}
        <div className={styles.pdfSignArea}>
          {doc.parties.map(name => {
            const mark = doc.signatures[name]
            return (
              <div key={name} className={styles.pdfSignBox}>
                <div className={styles.pdfMark}>
                  {mark?.startsWith('data:') && <img src={mark} alt={`Signature of ${name}`} />}
                  {mark === 'typed' && <span className={styles.pdfSignature}>{name}</span>}
                </div>
                <div className={styles.pdfSignLabel}>{name}</div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export function Documents() {
  const { user } = useAuth()
  const { documents, uploadDocuments, submitDocument } = useData()
  const [openId, setOpenId] = useState(null)
  const [signing, setSigning] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [problem, setProblem] = useState('')
  const input = useRef(null)
  const preview = useRef(null)
  const doc = documents.find(d => d.id === openId)

  // On phones the preview is under the list, so go to it
  useEffect(() => {
    if (openId && window.innerWidth <= 900) preview.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [openId])

  const upload = files => {
    const list = [...files].filter(f => /\.(pdf|docx?)$/i.test(f.name))
    setProblem(list.length < files.length ? 'Only PDF and Word files can be added.' : '')
    if (list.length) setOpenId(uploadDocuments(list).id)
  }

  const signed = doc?.signatures[user.name]

  return (
    <div className={styles.layout}>
      <div className={styles.left}>
        <button type="button" className={[styles.uploadZone, dragging ? styles.dragOver : ''].join(' ')}
          onClick={() => input.current.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files) }}>
          <UploadSimple size={28} />
          <b>Add a document</b>
          <span>Drop a PDF or Word file here, or click to choose one</span>
        </button>
        <input ref={input} type="file" accept=".pdf,.doc,.docx" multiple hidden onChange={e => { upload(e.target.files); e.target.value = '' }} />
        {problem && <p className={styles.problem} role="alert">{problem}</p>}

        <Card title="Documents">
          <ul className={styles.docList}>
            {documents.map(d => (
              <li key={d.id}>
                <button type="button" className={[styles.docRow, d.id === openId ? styles.docRowActive : ''].join(' ')} aria-pressed={d.id === openId} onClick={() => setOpenId(d.id)}>
                  <FileText size={22} className={styles.docIcon} />
                  <span className={styles.docInfo}>
                    <span className={styles.docName}>{d.name}</span>
                    <span className={styles.docMeta}>{d.size}, {day(d.date)}</span>
                  </span>
                  <Badge variant={VARIANTS[d.status]}>{documentStatus(d)}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className={styles.right} ref={preview}>
        {!doc && (
          <div className={styles.emptyState}>
            <FileText size={48} weight="duotone" />
            <p>Choose a document to read and sign it.</p>
          </div>
        )}
        {doc && (
          <Card title={doc.name} action={<Badge variant={VARIANTS[doc.status]}>{documentStatus(doc)}</Badge>}>
            <Page doc={doc} />
            <div className={styles.previewActions}>
              {doc.status === 'draft' && <Button onClick={() => submitDocument(doc)}><PaperPlaneTilt size={18} /> Send for review</Button>}
              {doc.status === 'review' && !signed && <Button onClick={() => setSigning(true)}><PenNib size={18} /> Sign document</Button>}
              {doc.status === 'review' && signed && <p className={styles.waiting}>You signed. Waiting for {doc.parties.find(p => !doc.signatures[p])}, use Switch role to sign as them.</p>}
              {doc.status === 'signed' && (
                <>
                  <p className={styles.done}><SealCheck size={20} weight="fill" /> Everyone has signed</p>
                  {!doc.uploaded && <Button variant="secondary" onClick={() => downloadPdf(doc)}><DownloadSimple size={18} /> Download PDF</Button>}
                </>
              )}
            </div>
          </Card>
        )}
      </div>

      {signing && doc && <SignaturePad doc={doc} onClose={() => setSigning(false)} />}
    </div>
  )
}
