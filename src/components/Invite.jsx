import { useState } from 'react'
import { Check, LinkSimple } from '@phosphor-icons/react'
import { Button } from './ui/Button'
import { Card } from './ui/Card'

// Shown when nobody else has an account yet
export function Invite() {
  const [copied, setCopied] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(location.origin); setCopied(true) } catch { /* the address is on the card too */ } }

  return (
    <Card title="Invite the other side">
      <p>Nobody else is on Nexus yet. Send them this address. Once they have an account, you can meet, call and sign together.</p>
      <p style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
        <code style={{ overflowWrap: 'anywhere' }}>{location.origin}</code>
        <Button size="sm" variant="secondary" onClick={copy}>{copied ? <Check size={16} /> : <LinkSimple size={16} />} {copied ? 'Copied' : 'Copy'}</Button>
      </p>
    </Card>
  )
}
