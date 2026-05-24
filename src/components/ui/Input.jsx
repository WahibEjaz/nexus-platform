import { useState } from 'react'
import styles from './Input.module.css'

export function Input({
  label,
  hint,
  error,
  iconLeft,
  iconRight,
  type = 'text',
  className = '',
  ...props
}) {
  const [showPass, setShowPass] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword && showPass ? 'text' : type

  return (
    <div className={styles.wrapper}>
      {label && <label className={styles.label}>{label}</label>}
      <div className={styles.inputWrap}>
        {iconLeft && <span className={styles.iconLeft}>{iconLeft}</span>}
        <input
          type={inputType}
          className={[
            styles.input,
            iconLeft  ? styles.hasIcon  : '',
            (iconRight || isPassword) ? styles.hasRight : '',
            error ? styles.error : '',
            className,
          ].filter(Boolean).join(' ')}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className={styles.iconRight}
            onClick={() => setShowPass(v => !v)}
            aria-label={showPass ? 'Hide password' : 'Show password'}
          >
            {showPass ? '🙈' : '👁️'}
          </button>
        )}
        {!isPassword && iconRight && (
          <span className={styles.iconRight}>{iconRight}</span>
        )}
      </div>
      {error  && <span className={styles.errorMsg}>{error}</span>}
      {!error && hint && <span className={styles.hint}>{hint}</span>}
    </div>
  )
}
