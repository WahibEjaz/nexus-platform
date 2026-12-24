import { Briefcase, RocketLaunch } from '@phosphor-icons/react'
import styles from './Login.module.css'

const ROLES = [
  { id: 'investor', label: 'Investor', Icon: Briefcase },
  { id: 'entrepreneur', label: 'Entrepreneur', Icon: RocketLaunch },
]

export function RolePicker({ value, onChange }) {
  return (
    <fieldset className={styles.roles}>
      <legend>I am an</legend>
      {ROLES.map(({ id, label, Icon }) => (
        <label key={id} className={[styles.quickBtn, styles[id]].join(' ')}>
          <input type="radio" name="role" value={id} checked={value === id} onChange={onChange} />
          <Icon size={24} weight="duotone" /><b>{label}</b>
        </label>
      ))}
    </fieldset>
  )
}
