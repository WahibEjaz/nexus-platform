import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'

// Each step opens the page it talks about
const STEPS = [
  { path: '/dashboard',  title: 'Dashboard',  text: 'What needs you today: meetings, documents and money, for the role you are in.' },
  { path: '/calendar',   title: 'Calendar',   text: 'Click a day to ask for a meeting. The other person can accept or decline it.' },
  { path: '/video-call', title: 'Video call', text: 'Call somebody who is online. You can share your screen and read documents during the call.' },
  { path: '/documents',  title: 'Documents',  text: 'Upload a PDF, send it to somebody, sign it together and download the signed copy.' },
  { path: '/payments',   title: 'Payments',   text: 'Write down a bank transfer or fund a round. The other side confirms when the money arrives, and the round grows.' },
  { path: '/security',   title: 'Security',   text: 'Set up two-step login with a real authenticator app.' },
]

const DEMO_END = { path: '/dashboard', title: 'Now switch sides', text: 'Use Switch role in the sidebar. The founder sees what the investor just did.' }

export function Tour({ onClose }) {
  const { isDemo } = useAuth()
  const steps = isDemo ? [...STEPS, DEMO_END] : STEPS
  const [step, setStep] = useState(0)
  const navigate = useNavigate()
  const { title, text } = steps[step]

  const go = next => { setStep(next); navigate(steps[next].path) }

  return (
    <Modal title={title} onClose={onClose} footer={
      <>
        {step > 0 && <Button variant="secondary" onClick={() => go(step - 1)}>Back</Button>}
        {step < steps.length - 1
          ? <Button onClick={() => go(step + 1)}>Next</Button>
          : <Button onClick={onClose}>Start using Nexus</Button>}
      </>
    }>
      <p>{text}</p>
      <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>{step + 1} of {steps.length}</p>
    </Modal>
  )
}
