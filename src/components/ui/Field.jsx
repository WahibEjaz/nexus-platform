import { useId } from 'react'
import styles from './Input.module.css'

// A label, a control and its hint or error, joined together for screen readers.
// The child is a function that gets the props the control needs.
export function Field({ label, hint, error, children }) {
  const id = useId()
  const note = error || hint
  return (
    <div className={styles.wrapper}>
      <label className={styles.label} htmlFor={id}>{label}</label>
      {children({
        id,
        className: [styles.input, error ? styles.error : ''].join(' '),
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? `${id}-note` : undefined,
      })}
      {note && <span id={`${id}-note`} className={error ? styles.errorMsg : styles.hint}>{note}</span>}
    </div>
  )
}
