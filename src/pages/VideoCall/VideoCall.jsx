import { useCallback, useEffect, useRef, useState } from 'react'
import { Check, Microphone, MicrophoneSlash, MonitorArrowUp, PhoneDisconnect, VideoCamera, VideoCameraSlash } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { CONTACTS } from '../../data/seed'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import styles from './VideoCall.module.css'

const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

// Shows a camera or screen stream
function Video({ stream, className, label }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.srcObject = stream }, [stream])
  return <video ref={ref} className={className} aria-label={label} autoPlay playsInline muted />
}

function Call({ contact, onEnd }) {
  const { user } = useAuth()
  const [answered, setAnswered] = useState(false)
  const [seconds, setSeconds] = useState(0)
  const [camera, setCamera] = useState(null) // the stream from this device
  const [screen, setScreen] = useState(null)
  const [cameraOn, setCameraOn] = useState(true)
  const [micOn, setMicOn] = useState(true)
  const [problem, setProblem] = useState('')
  const screenRef = useRef(null)

  // Ask for the camera when the call starts, and always give it back when it ends
  useEffect(() => {
    let stream
    let ended = false
    navigator.mediaDevices?.getUserMedia({ video: true, audio: true })
      .then(found => {
        if (ended) { found.getTracks().forEach(t => t.stop()); return }
        stream = found
        setCamera(found)
      })
      .catch(() => { if (!ended) setProblem('Your camera is off or blocked, so you see your initials instead.') })
    const answer = setTimeout(() => setAnswered(true), 2000)
    return () => {
      ended = true
      clearTimeout(answer)
      stream?.getTracks().forEach(t => t.stop())
      screenRef.current?.getTracks().forEach(t => t.stop())
    }
  }, [])

  useEffect(() => {
    if (!answered) return
    const timer = setInterval(() => setSeconds(s => s + 1), 1000)
    return () => clearInterval(timer)
  }, [answered])

  useEffect(() => { camera?.getVideoTracks().forEach(t => { t.enabled = cameraOn }) }, [camera, cameraOn])
  useEffect(() => { camera?.getAudioTracks().forEach(t => { t.enabled = micOn }) }, [camera, micOn])

  const stopSharing = useCallback(() => {
    screenRef.current?.getTracks().forEach(t => t.stop())
    screenRef.current = null
    setScreen(null)
  }, [])

  const share = async () => {
    if (screen) { stopSharing(); return }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true })
      stream.getVideoTracks()[0].addEventListener('ended', stopSharing) // stopped from the browser's own bar
      screenRef.current = stream
      setScreen(stream)
    } catch { /* the person closed the picker */ }
  }

  return (
    <div className={styles.callScreen}>
      <div className={styles.remoteVideo}>
        {screen
          ? <Video stream={screen} className={styles.screen} label="The screen you are sharing" />
          : (
            <div className={styles.person}>
              <Avatar initials={contact.avatar} role={contact.role} size="xl" />
              <div className={styles.name}>{contact.name}</div>
              <div className={styles.state} role="status">{answered ? contact.company : 'Calling'}{!answered && <span className={styles.dots}><i /><i /><i /></span>}</div>
            </div>
          )}
        {answered && <div className={styles.timer}>{clock(seconds)}</div>}
        <div className={styles.localVideo}>
          {camera && cameraOn
            ? <Video stream={camera} label="Your camera" />
            : <Avatar initials={user.avatar} role={user.role} size="lg" />}
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.controlBtn} aria-pressed={!micOn} onClick={() => setMicOn(on => !on)}>
          {micOn ? <Microphone size={24} /> : <MicrophoneSlash size={24} />} {micOn ? 'Mute' : 'Unmute'}
        </button>
        <button type="button" className={styles.controlBtn} aria-pressed={!cameraOn} onClick={() => setCameraOn(on => !on)}>
          {cameraOn ? <VideoCamera size={24} /> : <VideoCameraSlash size={24} />} {cameraOn ? 'Stop camera' : 'Start camera'}
        </button>
        {navigator.mediaDevices?.getDisplayMedia && (
          <button type="button" className={styles.controlBtn} aria-pressed={Boolean(screen)} onClick={share}>
            <MonitorArrowUp size={24} /> {screen ? 'Stop sharing' : 'Share screen'}
          </button>
        )}
        <button type="button" className={[styles.controlBtn, styles.endBtn].join(' ')} onClick={() => onEnd(answered ? seconds : null)}>
          <PhoneDisconnect size={24} /> {answered ? 'End call' : 'Cancel'}
        </button>
      </div>
      <p className={styles.note}>{problem} {contact.name.split(' ')[0]} is simulated. Your camera stays on this device.</p>
    </div>
  )
}

export function VideoCall() {
  const { user } = useAuth()
  const people = CONTACTS.filter(c => c.name !== user.name)
  const [selected, setSelected] = useState(people[0])
  const [calling, setCalling] = useState(false)
  const [last, setLast] = useState('')

  if (calling) {
    return <Call contact={selected} onEnd={seconds => {
      setCalling(false)
      setLast(seconds === null ? 'Call cancelled.' : `Your call with ${selected.name} lasted ${clock(seconds)}.`)
    }} />
  }

  return (
    <div className={styles.contactSection}>
      <h2 className={styles.sectionTitle}>Who do you want to call?</h2>
      <p role="status" className={styles.sectionSub}>{last || 'Your browser will ask to use the camera and microphone.'}</p>
      <fieldset className={styles.contactGrid}>
        <legend className={styles.hiddenLegend}>People</legend>
        {people.map(c => (
          <label key={c.id} className={styles.contactCard}>
            <input type="radio" name="contact" checked={selected.id === c.id} onChange={() => setSelected(c)} />
            <Avatar initials={c.avatar} role={c.role} size="lg" />
            <span className={styles.contactName}>{c.name}</span>
            <span className={styles.contactCompany}>{c.company}</span>
            <Badge variant={c.role}>{c.role}</Badge>
            <span className={styles.selectedTick}><Check size={12} weight="bold" /></span>
          </label>
        ))}
      </fieldset>
      <Button size="lg" onClick={() => setCalling(true)}><VideoCamera size={22} /> Call {selected.name}</Button>
    </div>
  )
}
