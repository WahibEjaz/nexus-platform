import { useEffect, useRef, useState } from 'react'
import { DownloadSimple, FileText, PaperPlaneTilt, PenNib, SealCheck, UploadSimple } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import { day, documentStatus, fileSize, withoutPdf } from '../../lib/format'
import { checkPdf, download, signedPdf } from '../../lib/pdf'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import { PdfView } from './PdfView'
import { SignaturePad } from './SignaturePad'
import styles from './Documents.module.css'

const VARIANTS = { draft: 'default', review: 'info', signed: 'success' }
const LIMIT = 3 * 1024 * 1024

function SendDialog({ doc, onClose }) {
  const { others, sendDocument } = useData()
  const [to, setTo] = useState(others[0]?.id ?? '')

  const submit = event => {
    event.preventDefault()
    sendDocument(doc, to)
    onClose()
  }

  return (
    <Modal title={`Send ${withoutPdf(doc.name)}`} onClose={onClose} footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="send" disabled={!to}>Send</Button>
      </>
    }>
      {others.length === 0
        ? <p>Nobody else is on Nexus yet. Invite them first, then send this.</p>
        : (
          <form id="send" onSubmit={submit}>
            <Field label="Who signs it with you?" hint="They can read it as soon as you send it.">
              {p => <select {...p} value={to} onChange={e => setTo(e.target.value)}>{others.map(o => <option key={o.id} value={o.id}>{o.name}, {o.company}</option>)}</select>}
            </Field>
          </form>
        )}
    </Modal>
  )
}

function Signatures({ doc }) {
  const { person } = useData()
  return (
    <div className={styles.signatures}>
      {Object.keys(doc.parties).map(id => {
        const signature = doc.signatures[id]
        const { name } = person(id)
        return (
          <div key={id}>
            <div className={styles.mark}>
              {signature?.mark === 'typed' && <span className={styles.typed}>{name}</span>}
              {signature && signature.mark !== 'typed' && <img src={signature.mark} alt={`Signature of ${name}`} />}
            </div>
            <div className={styles.signer}>{name}<small>{signature ? `Signed ${day(signature.at)}` : 'Not signed yet'}</small></div>
          </div>
        )
      })}
    </div>
  )
}

function OpenDocument({ doc }) {
  const { user } = useAuth()
  const { getFile, person } = useData()
  const [file, setFile] = useState({ id: null, bytes: null, failed: false })
  const [dialog, setDialog] = useState(null) // 'send' or 'sign'
  const [problem, setProblem] = useState('')

  useEffect(() => {
    let left = false
    getFile(doc.id)
      .then(bytes => { if (!left) setFile({ id: doc.id, bytes, failed: !bytes }) })
      .catch(() => { if (!left) setFile({ id: doc.id, bytes: null, failed: true }) })
    return () => { left = true }
  }, [doc.id, getFile])

  const ready = file.id === doc.id && file.bytes
  const signed = Boolean(doc.signatures[user.id])
  const waitingFor = Object.keys(doc.parties).find(id => !doc.signatures[id])

  const save = async () => {
    setProblem('')
    try {
      if (doc.status === 'signed') download(await signedPdf(file.bytes, doc, person), `${withoutPdf(doc.name)} (signed).pdf`)
      else download(file.bytes, doc.name)
    } catch { setProblem('The signed copy could not be made.') }
  }

  return (
    <Card title={doc.name} action={<Badge variant={VARIANTS[doc.status]}>{documentStatus(doc)}</Badge>}>
      {ready && <PdfView key={doc.id} bytes={file.bytes} title={doc.name} />}
      {!ready && <div className={styles.pdfPreview}><p className={styles.pdfNote} role="status">{file.failed && file.id === doc.id ? 'This file is not available any more.' : 'Opening the document'}</p></div>}
      {doc.status !== 'draft' && <Signatures doc={doc} />}
      {problem && <p className={styles.problem} role="alert">{problem}</p>}
      <div className={styles.previewActions}>
        {doc.status === 'signed' && <p className={styles.done}><SealCheck size={20} weight="fill" /> Everyone has signed</p>}
        {doc.status === 'review' && signed && <p className={styles.waiting}>You signed. Waiting for {person(waitingFor).name}.</p>}
        <Button variant="secondary" disabled={!ready} onClick={save}><DownloadSimple size={18} /> {doc.status === 'signed' ? 'Download signed copy' : 'Download'}</Button>
        {doc.status === 'draft' && <Button onClick={() => setDialog('send')}><PaperPlaneTilt size={18} /> Send for signing</Button>}
        {doc.status === 'review' && !signed && <Button onClick={() => setDialog('sign')}><PenNib size={18} /> Sign document</Button>}
      </div>
      {dialog === 'send' && <SendDialog doc={doc} onClose={() => setDialog(null)} />}
      {dialog === 'sign' && <SignaturePad doc={doc} onClose={() => setDialog(null)} />}
    </Card>
  )
}

export function Documents() {
  const { documents, addDocument } = useData()
  const [openId, setOpenId] = useState(null)
  const [dragging, setDragging] = useState(false)
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const input = useRef(null)
  const preview = useRef(null)
  const doc = documents.find(d => d.id === openId)

  // On phones the document is under the list, so go to it
  useEffect(() => {
    if (openId && window.innerWidth <= 900) preview.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [openId])

  const upload = async file => {
    if (!file) return
    setProblem('')
    if (file.size > LIMIT) { setProblem(`${file.name} is ${fileSize(file.size)}. The limit is 3 MB.`); return }
    setBusy(true)
    const bytes = new Uint8Array(await file.arrayBuffer())
    try {
      await checkPdf(bytes)
      const id = await addDocument(file.name.slice(0, 120), bytes)
      if (id) setOpenId(id)
    } catch { setProblem(`${file.name} is not a PDF, or it is locked with a password.`) }
    setBusy(false)
  }

  return (
    <div className={styles.layout}>
      <div className={styles.left}>
        <button type="button" className={[styles.uploadZone, dragging ? styles.dragOver : ''].join(' ')} disabled={busy}
          onClick={() => input.current.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={e => { e.preventDefault(); setDragging(false); upload(e.dataTransfer.files[0]) }}>
          <UploadSimple size={28} />
          <b>{busy ? 'Uploading' : 'Add a document'}</b>
          <span>Drop a PDF here, or click to choose one. Up to 3 MB.</span>
        </button>
        <input ref={input} type="file" accept="application/pdf,.pdf" hidden onChange={e => { upload(e.target.files[0]); e.target.value = '' }} />
        {problem && <p className={styles.problem} role="alert">{problem}</p>}

        <Card title="Documents">
          {documents.length === 0 && <p className={styles.waiting}>No documents yet.</p>}
          <ul className={styles.docList}>
            {documents.map(d => (
              <li key={d.id}>
                <button type="button" className={[styles.docRow, d.id === openId ? styles.docRowActive : ''].join(' ')} aria-pressed={d.id === openId} onClick={() => setOpenId(d.id)}>
                  <FileText size={22} className={styles.docIcon} />
                  <span className={styles.docInfo}>
                    <span className={styles.docName}>{d.name}</span>
                    <span className={styles.docMeta}>{d.size ? `${fileSize(d.size)}, ` : ''}{day(d.date)}</span>
                  </span>
                  <Badge variant={VARIANTS[d.status]}>{documentStatus(d)}</Badge>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className={styles.right} ref={preview}>
        {doc ? <OpenDocument key={doc.id} doc={doc} /> : (
          <div className={styles.emptyState}>
            <FileText size={48} weight="duotone" />
            <p>Choose a document to read and sign it.</p>
          </div>
        )}
      </div>
    </div>
  )
}
