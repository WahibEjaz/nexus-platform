import { useState, useRef, useEffect } from 'react'
import { Button } from '../../components/ui/Button'
import { Avatar } from '../../components/ui/Avatar'
import { Badge } from '../../components/ui/Badge'
import { useAuth } from '../../context/AuthContext'
import styles from './VideoCall.module.css'

const MOCK_CONTACTS = [
  { id: '1', name: 'Marcus Webb',     role: 'entrepreneur', avatar: 'MW', company: 'TechFlow Inc.' },
  { id: '2', name: 'Sarah Mitchell',  role: 'investor',     avatar: 'SM', company: 'Bright Capital' },
  { id: '3', name: 'James Okafor',    role: 'entrepreneur', avatar: 'JO', company: 'GreenPath Ltd.' },
]

export function VideoCall() {
  const { user } = useAuth()
  const [callState, setCallState]     = useState('idle') // idle | calling | active | ended
  const [videoOn, setVideoOn]         = useState(true)
  const [audioOn, setAudioOn]         = useState(true)
  const [screenShare, setScreenShare] = useState(false)
  const [callTime, setCallTime]       = useState(0)
  const [selected, setSelected]       = useState(MOCK_CONTACTS[0])
  const timerRef = useRef(null)

  useEffect(() => {
    if (callState === 'active') {
      timerRef.current = setInterval(() => setCallTime(t => t + 1), 1000)
    } else {
      clearInterval(timerRef.current)
      if (callState !== 'active') setCallTime(0)
    }
    return () => clearInterval(timerRef.current)
  }, [callState])

  const formatTime = (s) => {
    const m = Math.floor(s / 60).toString().padStart(2, '0')
    const sec = (s % 60).toString().padStart(2, '0')
    return `${m}:${sec}`
  }

  const startCall = () => {
    setCallState('calling')
    setTimeout(() => setCallState('active'), 2000)
  }

  const endCall = () => {
    setCallState('ended')
    setTimeout(() => setCallState('idle'), 2000)
  }

  return (
    <div className={styles.page}>
      {/* Contact selector — only when idle */}
      {callState === 'idle' && (
        <div className={styles.contactSection}>
          <h2 className={styles.sectionTitle}>Start a Video Call</h2>
          <p className={styles.sectionSub}>Select a contact to call</p>
          <div className={styles.contactGrid}>
            {MOCK_CONTACTS.map(c => (
              <div
                key={c.id}
                className={[styles.contactCard, selected.id === c.id ? styles.selectedCard : ''].join(' ')}
                onClick={() => setSelected(c)}
              >
                <Avatar initials={c.avatar} role={c.role} size="lg" />
                <div className={styles.contactInfo}>
                  <div className={styles.contactName}>{c.name}</div>
                  <div className={styles.contactCompany}>{c.company}</div>
                  <Badge variant={c.role === 'investor' ? 'investor' : 'entrepreneur'}>{c.role}</Badge>
                </div>
                {selected.id === c.id && <span className={styles.selectedTick}>✓</span>}
              </div>
            ))}
          </div>
          <Button onClick={startCall} size="lg">
            📹 Call {selected.name}
          </Button>
        </div>
      )}

      {/* Call screen */}
      {(callState === 'calling' || callState === 'active' || callState === 'ended') && (
        <div className={styles.callScreen}>
          {/* Remote video (mock) */}
          <div className={styles.remoteVideo}>
            <div className={styles.remoteVideoInner}>
              {callState === 'calling' && (
                <div className={styles.callingState}>
                  <Avatar initials={selected.avatar} role={selected.role} size="xl" />
                  <div className={styles.callingName}>{selected.name}</div>
                  <div className={styles.callingDots}>
                    <span /><span /><span />
                  </div>
                  <div className={styles.callingLabel}>Calling...</div>
                </div>
              )}
              {callState === 'active' && (
                <div className={styles.activeState}>
                  <Avatar initials={selected.avatar} role={selected.role} size="xl" />
                  <div className={styles.activeName}>{selected.name}</div>
                  <div className={styles.activeCompany}>{selected.company}</div>
                  {screenShare && (
                    <div className={styles.screenShareBadge}>🖥️ Screen sharing active</div>
                  )}
                </div>
              )}
              {callState === 'ended' && (
                <div className={styles.callingState}>
                  <div className={styles.callingName}>Call Ended</div>
                  <div className={styles.callingLabel}>Duration: {formatTime(callTime)}</div>
                </div>
              )}
            </div>

            {/* Timer */}
            {callState === 'active' && (
              <div className={styles.timer}>{formatTime(callTime)}</div>
            )}

            {/* Local video (self) */}
            {callState === 'active' && (
              <div className={styles.localVideo}>
                {videoOn ? (
                  <div className={styles.localVideoInner}>
                    <Avatar initials={user?.avatar} role={user?.role} size="md" />
                  </div>
                ) : (
                  <div className={styles.localVideoOff}>📷 Off</div>
                )}
              </div>
            )}
          </div>

          {/* Controls */}
          {callState === 'active' && (
            <div className={styles.controls}>
              <button
                className={[styles.controlBtn, !audioOn ? styles.controlOff : ''].join(' ')}
                onClick={() => setAudioOn(a => !a)}
                title={audioOn ? 'Mute' : 'Unmute'}
              >
                {audioOn ? '🎙️' : '🔇'}
                <span>{audioOn ? 'Mute' : 'Unmute'}</span>
              </button>

              <button
                className={[styles.controlBtn, !videoOn ? styles.controlOff : ''].join(' ')}
                onClick={() => setVideoOn(v => !v)}
                title={videoOn ? 'Stop Video' : 'Start Video'}
              >
                {videoOn ? '📹' : '📷'}
                <span>{videoOn ? 'Stop Video' : 'Start Video'}</span>
              </button>

              <button
                className={[styles.controlBtn, screenShare ? styles.controlActive : ''].join(' ')}
                onClick={() => setScreenShare(s => !s)}
                title="Screen Share"
              >
                🖥️
                <span>{screenShare ? 'Stop Share' : 'Share Screen'}</span>
              </button>

              <button className={styles.endBtn} onClick={endCall}>
                📵
                <span>End Call</span>
              </button>
            </div>
          )}

          {callState === 'calling' && (
            <div className={styles.controls}>
              <button className={styles.endBtn} onClick={endCall}>
                📵 <span>Cancel</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}