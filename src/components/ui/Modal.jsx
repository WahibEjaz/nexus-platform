import { useEffect, useRef } from 'react'
import { X } from '@phosphor-icons/react'
import styles from './Modal.module.css'

// The browser's own dialog. It keeps the Tab key inside, closes on Escape and gives focus back.
export function Modal({ title, onClose, footer, children }) {
  const ref = useRef(null)

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className={styles.modal}
      aria-label={title}
      onCancel={event => { event.preventDefault(); onClose() }}
      onPointerDown={event => { if (event.target === ref.current) onClose() }}
    >
      <div className={styles.inside}>
        <div className={styles.header}>
          <h2 className={styles.title}>{title}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close"><X size={16} weight="bold" /></button>
        </div>
        <div className={styles.body}>{children}</div>
        {footer && <div className={styles.footer}>{footer}</div>}
      </div>
    </dialog>
  )
}
