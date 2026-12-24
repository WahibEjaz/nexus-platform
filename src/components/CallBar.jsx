import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Phone, PhoneDisconnect, VideoCamera } from '@phosphor-icons/react'
import { useCall } from '../context/CallContext'
import { useData } from '../data/DataContext'
import { Avatar } from './ui/Avatar'
import styles from './CallBar.module.css'

// Two soft notes every three seconds. Browsers stay silent until the page was clicked once.
function useRingtone(on) {
  useEffect(() => {
    if (!on) return
    let audio
    try { audio = new AudioContext() } catch { return }
    const ring = () => [660, 880].forEach((pitch, i) => {
      const note = audio.createOscillator()
      const volume = audio.createGain()
      const start = audio.currentTime + i * 0.25
      note.frequency.value = pitch
      volume.gain.setValueAtTime(0.12, start)
      volume.gain.exponentialRampToValueAtTime(0.001, start + 0.5)
      note.connect(volume).connect(audio.destination)
      note.start(start)
      note.stop(start + 0.5)
    })
    ring()
    const timer = setInterval(ring, 3000)
    return () => { clearInterval(timer); audio.close() }
  }, [on])
}

// The sound of the other person, somebody calling, and the small bar while you are on another page
export function CallBar() {
  const { call, ringing, answer, decline, hangUp } = useCall()
  const { person } = useData()
  const { pathname } = useLocation()
  const sound = useRef(null)
  useRingtone(Boolean(ringing))

  useEffect(() => {
    if (sound.current) sound.current.srcObject = call?.stream ?? null
  }, [call?.stream])

  const caller = ringing && person(ringing.from)
  const other = call && person(call.with)

  return (
    <>
      {call && <audio ref={sound} autoPlay />}
      <div role="status" className={styles.place}>
        {ringing && (
          <div className={styles.bar}>
            <Avatar initials={caller.avatar} role={caller.role} />
            <p className={styles.text}><b>{caller.name}</b> is calling</p>
            <button type="button" className={styles.end} onClick={decline}><PhoneDisconnect size={20} /> Decline</button>
            <button type="button" className={styles.answer} onClick={answer}><Phone size={20} weight="fill" /> Answer</button>
          </div>
        )}
        {call && pathname !== '/video-call' && (
          <div className={styles.bar}>
            <Avatar initials={other.avatar} role={other.role} />
            <p className={styles.text}>In a call with <b>{other.name}</b></p>
            <button type="button" className={styles.end} onClick={hangUp}><PhoneDisconnect size={20} /> End</button>
            <Link to="/video-call" className={styles.answer}><VideoCamera size={20} /> Return</Link>
          </div>
        )}
      </div>
    </>
  )
}
