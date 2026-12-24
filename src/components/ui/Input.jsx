import { useState } from 'react'
import { Eye, EyeSlash } from '@phosphor-icons/react'
import { Field } from './Field'
import styles from './Input.module.css'

export function Input({ label, hint, error, type = 'text', ...props }) {
  const [shown, setShown] = useState(false)
  const isPassword = type === 'password'
  const Icon = shown ? EyeSlash : Eye

  return (
    <Field label={label} hint={hint} error={error}>
      {control => (
        <div className={styles.inputWrap}>
          <input type={isPassword && shown ? 'text' : type} {...control} {...props}
            className={[control.className, isPassword ? styles.hasRight : ''].join(' ')} />
          {isPassword && (
            <button type="button" className={styles.reveal} onClick={() => setShown(s => !s)} aria-label={shown ? 'Hide password' : 'Show password'}>
              <Icon size={18} />
            </button>
          )}
        </div>
      )}
    </Field>
  )
}
