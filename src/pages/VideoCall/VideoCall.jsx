import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Check, Microphone, MicrophoneSlash, MonitorArrowUp, PhoneDisconnect, VideoCamera, VideoCameraSlash } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useCall } from '../../context/CallContext'
import { useData } from '../../data/DataContext'
import { Invite } from '../../components/Invite'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import styles from './VideoCall.module.css'

const clock = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`

function Timer({ since }) {
  const [seconds, setSeconds] = useState(() => Math.round((Date.now() - since) / 1000))
  useEffect(() => {
    const timer = setInterval(() => setSeconds(Math.round((Date.now() - since) / 1000)), 1000)
    return () => clearInterval(timer)
  }, [since])
  return <div className={styles.timer}>{clock(seconds)}</div>
}

// Shows a camera or a screen. The sound of a call is played by CallBar.
function Video({ stream, ...props }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.srcObject = stream }, [stream])
  return <video ref={ref} autoPlay playsInline muted {...props} />
}

const PHASES = { starting: 'Starting your camera', ringing: 'Calling', connecting: 'Connecting' }

function CallScreen() {
  const { user } = useAuth()
  const { live, person } = useData()
  const { call, hangUp, toggleCamera, toggleMic, share } = useCall()
  const other = person(call.with)
  const on = call.phase === 'on'
  const showThem = on && call.stream && (call.theirs.camera || call.theirs.screen)
  const canCamera = Boolean(call.camera?.getVideoTracks().length)
  const canTalk = Boolean(call.camera?.getAudioTracks().length)

  let note = 'The call goes straight from your browser to theirs. It is not recorded.'
  if (!live) note = `${other.name.split(' ')[0]} is simulated in the demo. Your camera stays on this device.`
  if (call.phase !== 'starting' && !canCamera) note = `Your camera is off or blocked, so ${live ? 'they see' : 'you see'} your initials instead.`

  return (
    <div className={styles.callScreen}>
      <div className={styles.remoteVideo}>
        {showThem && <Video stream={call.stream} className={call.theirs.screen ? styles.screen : styles.face} aria-label={call.theirs.screen ? `The screen of ${other.name}` : `The camera of ${other.name}`} />}
        {!showThem && (
          <div className={styles.person}>
            <Avatar initials={other.avatar} role={other.role} size="xl" />
            <div className={styles.name}>{other.name}</div>
            <div className={styles.state} role="status">{PHASES[call.phase] ?? other.company}{!on && <span className={styles.dots}><i /><i /><i /></span>}</div>
          </div>
        )}
        {call.startedAt && <Timer since={call.startedAt} />}
        {on && !call.theirs.mic && <div className={styles.muted}><MicrophoneSlash size={16} /> {other.name.split(' ')[0]} is muted</div>}
        <div className={styles.localVideo}>
          {call.screen
            ? <Video stream={call.screen} className={styles.myScreen} aria-label="The screen you are sharing" />
            : canCamera && call.cameraOn
              ? <Video stream={call.camera} aria-label="Your camera" />
              : <Avatar initials={user.avatar} role={user.role} size="lg" />}
        </div>
      </div>

      <div className={styles.controls}>
        <button type="button" className={styles.controlBtn} disabled={!canTalk} aria-pressed={!call.micOn} onClick={toggleMic}>
          {call.micOn ? <Microphone size={24} /> : <MicrophoneSlash size={24} />} {call.micOn ? 'Mute' : 'Unmute'}
        </button>
        <button type="button" className={styles.controlBtn} disabled={!canCamera} aria-pressed={!call.cameraOn} onClick={toggleCamera}>
          {call.cameraOn ? <VideoCamera size={24} /> : <VideoCameraSlash size={24} />} {call.cameraOn ? 'Stop camera' : 'Start camera'}
        </button>
        {navigator.mediaDevices?.getDisplayMedia && (
          <button type="button" className={styles.controlBtn} disabled={!on} aria-pressed={Boolean(call.screen)} onClick={share}>
            <MonitorArrowUp size={24} /> {call.screen ? 'Stop sharing' : 'Share screen'}
          </button>
        )}
        <button type="button" className={[styles.controlBtn, styles.endBtn].join(' ')} onClick={hangUp}>
          <PhoneDisconnect size={24} /> {on ? 'End call' : 'Cancel'}
        </button>
      </div>
      <p className={styles.note}>{note}</p>
    </div>
  )
}

function howItEnded({ reason, seconds }, name) {
  if (seconds !== null) return `${reason === 'lost' ? 'The connection was lost. ' : ''}Your call with ${name} lasted ${clock(seconds)}.`
  return {
    declined: `${name} declined the call.`,
    missed: `${name} did not answer.`,
    busy: `${name} is in another call.`,
    blocked: 'The two networks could not connect. Try again on another Wi-Fi or with mobile data.',
    lost: 'The connection was lost.',
  }[reason] ?? 'Call cancelled.'
}

export function VideoCall() {
  const { live, others, person } = useData()
  const { call, last, start } = useCall()
  const { state } = useLocation()
  const [chosen, setChosen] = useState(state?.call)

  if (call) return <CallScreen />

  const selected = others.find(p => p.id === chosen) ?? others[0]
  if (!selected) return <Invite />

  return (
    <div className={styles.contactSection}>
      <h2 className={styles.sectionTitle}>Who do you want to call?</h2>
      <p role="status" className={styles.sectionSub}>{last ? howItEnded(last, person(last.with).name) : 'Your browser will ask to use the camera and microphone.'}</p>
      <fieldset className={styles.contactGrid}>
        <legend className="sr-only">People</legend>
        {others.map(p => (
          <label key={p.id} className={styles.contactCard}>
            <input type="radio" name="contact" checked={selected.id === p.id} onChange={() => setChosen(p.id)} />
            <Avatar initials={p.avatar} role={p.role} size="lg" />
            <span className={styles.contactName}>{p.name}</span>
            <span className={styles.contactCompany}>{p.company}</span>
            {live ? <Badge variant={p.online ? 'success' : 'default'}>{p.online ? 'Online' : 'Offline'}</Badge> : <Badge variant={p.role}>{p.role}</Badge>}
            <span className={styles.selectedTick}><Check size={12} weight="bold" /></span>
          </label>
        ))}
      </fieldset>
      <Button size="lg" disabled={!selected.online} onClick={() => start(selected.id)}><VideoCamera size={22} /> Call {selected.name}</Button>
      {!selected.online && <p className={styles.offline}>{selected.name.split(' ')[0]} is not on Nexus right now. Ask for a meeting in the calendar.</p>}
    </div>
  )
}
