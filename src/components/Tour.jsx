import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'

// Each step opens the page it talks about
const STEPS = [
  { path: '/dashboard',  title: 'Dashboard',  text: 'What needs you today: meetings, documents and money, for the role you are in.' },
  { path: '/calendar',   title: 'Calendar',   text: 'Click a day to ask for a meeting. The other person can accept or decline it.' },
  { path: '/video-call', title: 'Video call', text: 'Try your own camera, microphone and screen sharing. The other person is simulated.' },
  { path: '/documents',  title: 'Documents',  text: 'Upload a PDF, draw your signature on it and download the signed copy.' },
  { path: '/payments',   title: 'Payments',   text: 'Send money or fund a deal. The wallet and the history change right away.' },
  { path: '/security',   title: 'Security',   text: 'Set up two-step login with a real authenticator app.' },
  { path: '/dashboard',  title: 'Now switch sides', text: 'Use Switch role in the sidebar. The founder sees what the investor just did.' },
]

export function Tour({ onClose }) {
  const [step, setStep] = useState(0)
  const navigate = useNavigate()
  const { title, text } = STEPS[step]

  const go = next => { setStep(next); navigate(STEPS[next].path) }

  return (
    <Modal title={title} onClose={onClose} footer={
      <>
        {step > 0 && <Button variant="secondary" onClick={() => go(step - 1)}>Back</Button>}
        {step < STEPS.length - 1
          ? <Button onClick={() => go(step + 1)}>Next</Button>
          : <Button onClick={onClose}>Start using Nexus</Button>}
      </>
    }>
      <p>{text}</p>
      <p style={{ color: 'var(--text-tertiary)', fontSize: 'var(--text-sm)' }}>{step + 1} of {STEPS.length}</p>
    </Modal>
  )
}
