import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../data/DataContext'
import { useAuth } from './AuthContext'

// The call lives here, above the pages, so it goes on while you read a document.

const CallContext = createContext(null)
export const useCall = () => useContext(CallContext)

const load = () => import('../data/calls')

// Camera and microphone. When one is missing or blocked, use what is left.
async function openMedia() {
  for (const wish of [{ video: true, audio: true }, { audio: true }, { video: true }]) {
    try { return await navigator.mediaDevices.getUserMedia(wish) } catch { /* try the next one */ }
  }
  return null
}

const stopMedia = stream => stream?.getTracks().forEach(track => track.stop())

export function CallProvider({ children }) {
  const { user } = useAuth()
  const { live } = useData()
  const navigate = useNavigate()
  const [call, setCall] = useState(null)       // what the screen shows
  const [ringing, setRinging] = useState(null) // { id, from }
  const [last, setLast] = useState(null)       // { with, reason, seconds }
  const now = useRef(null)                     // the same as call, but always up to date
  const line = useRef(null)                    // the open connection: hangUp, setState and share

  const change = useCallback(changes => {
    if (!now.current) return
    now.current = { ...now.current, ...changes }
    setCall(now.current)
  }, [])

  // Tells the other side what they can see and hear
  const report = useCallback(() => {
    const { cameraOn, micOn, screen } = now.current
    line.current?.setState({ camera: cameraOn, mic: micOn, screen: Boolean(screen) })
  }, [])

  const finish = useCallback(reason => {
    const old = now.current
    if (!old) return
    stopMedia(old.camera)
    stopMedia(old.screen)
    now.current = null
    line.current = null
    setCall(null)
    setLast({ with: old.with, reason, seconds: old.startedAt ? Math.round((Date.now() - old.startedAt) / 1000) : null })
  }, [])

  const begin = useCallback(async (other, id) => {
    if (now.current) return
    const key = crypto.randomUUID()
    const mine = () => now.current?.key === key // false once this call is over
    now.current = { key, with: other, phase: 'starting', stream: null, theirs: { camera: true, mic: true }, camera: null, screen: null, cameraOn: true, micOn: true }
    setCall(now.current)
    setLast(null)
    navigate('/video-call')

    const camera = await openMedia()
    if (!mine()) { stopMedia(camera); return }
    change({ camera, cameraOn: Boolean(camera?.getVideoTracks().length), micOn: Boolean(camera?.getAudioTracks().length) })

    // In the demo the other person is simulated and always answers
    if (!live) {
      line.current = { hangUp: finish, setState() {}, share() {} }
      change({ phase: 'ringing', theirs: { camera: false, mic: true } })
      setTimeout(() => { if (mine()) change({ phase: 'on', startedAt: Date.now() }) }, 2000)
      return
    }

    try {
      const { openCall } = await load()
      const opened = await openCall({
        me: user.id, other, id, media: camera,
        onChange(changes) {
          if (!mine()) return
          if (changes.phase === 'over') finish(changes.reason)
          else change(changes.phase === 'on' && !now.current.startedAt ? { ...changes, startedAt: Date.now() } : changes)
        },
      })
      if (!mine()) { opened.hangUp('cancelled'); return }
      line.current = opened
      report()
    } catch (problem) {
      console.error(problem)
      if (mine()) finish('blocked')
    }
  }, [change, finish, live, navigate, report, user.id])

  // Listen for calls
  useEffect(() => {
    if (!live) return
    let stop
    let left = false
    load().then(({ watchRinging, refuse }) => {
      if (left) return
      stop = watchRinging(user.id, ring => {
        if (ring && now.current) refuse(user.id, ring.id, 'busy')
        else setRinging(ring)
      })
    })
    return () => { left = true; stop?.() }
  }, [live, user.id])

  // Leaving the app ends the call
  useEffect(() => () => { line.current?.hangUp('ended'); finish('ended') }, [finish])

  const stopSharing = useCallback(() => {
    if (!now.current?.screen) return
    stopMedia(now.current.screen)
    line.current?.share(now.current.camera?.getVideoTracks()[0] ?? null)
    change({ screen: null })
    report()
  }, [change, report])

  const toggle = (kind, name) => {
    const tracks = call.camera?.getTracks().filter(track => track.kind === kind) ?? []
    if (!tracks.length) return
    tracks.forEach(track => { track.enabled = !call[name] })
    change({ [name]: !call[name] })
    report()
  }

  const value = {
    call, ringing, last,
    start: other => begin(other),
    answer: () => { const { id, from } = ringing; setRinging(null); begin(from, id) },
    decline: async () => { const { id } = ringing; setRinging(null); (await load()).refuse(user.id, id) },
    hangUp: () => { if (line.current) line.current.hangUp(call.startedAt ? 'ended' : 'cancelled'); else finish('cancelled') },
    toggleCamera: () => toggle('video', 'cameraOn'),
    toggleMic: () => toggle('audio', 'micOn'),
    share: async () => {
      if (call.screen) { stopSharing(); return }
      try {
        const screen = await navigator.mediaDevices.getDisplayMedia({ video: true })
        if (!line.current) { stopMedia(screen); return }
        const [track] = screen.getVideoTracks()
        track.addEventListener('ended', stopSharing) // stopped from the browser's own bar
        await line.current.share(track)
        change({ screen })
        report()
      } catch { /* the person closed the picker */ }
    },
  }

  return <CallContext.Provider value={value}>{children}</CallContext.Provider>
}
