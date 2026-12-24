// Video calls between two people. The picture and the sound go straight from browser to browser (WebRTC).
// Firebase only carries the short messages that let the two browsers find each other.
import { onChildAdded, onDisconnect, onValue, push, ref, remove, serverTimestamp, set, update } from 'firebase/database'
import { db } from './firebase'

const at = path => ref(db, `nexus/${path}`)
const SERVERS = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }]
const RING_FOR = 45000

// Tells us when somebody is calling: { id, from } or null
export function watchRinging(me, onRing) {
  return onValue(at(`ringing/${me}`), found => {
    const ring = found.val()
    onRing(ring && Date.now() - ring.at < 90000 ? { id: ring.id, from: ring.from } : null)
  })
}

export async function refuse(me, id, reason = 'declined') {
  await set(at(`calls/${id}/end`), reason).catch(() => {})
  await remove(at(`ringing/${me}`))
}

// Starts a call, or answers the one with this id. onChange gets the parts of the state that changed:
// phase ('ringing', 'connecting', 'on' or 'over'), reason, stream and theirs ({ camera, mic, screen }).
export async function openCall({ me, other, id, media, onChange }) {
  const calling = !id
  const callId = id ?? push(at('calls')).key
  const pc = new RTCPeerConnection({ iceServers: SERVERS })
  const stream = new MediaStream()
  const stops = []
  const waiting = [] // their network addresses that came before their answer
  let over = false
  let connected = false

  const close = reason => {
    if (over) return
    over = true
    stops.forEach(stop => stop())
    pc.close()
    onChange({ phase: 'over', reason })
  }

  const hangUp = async reason => {
    if (over) return
    close(reason)
    await Promise.allSettled([set(at(`calls/${callId}/end`), reason), ...(calling ? [remove(at(`ringing/${other}`))] : [])])
    onDisconnect(at(`calls/${callId}/end`)).cancel()
    if (calling) onDisconnect(at(`ringing/${other}`)).cancel()
  }

  pc.ontrack = ({ track }) => { stream.addTrack(track); onChange({ stream }) }
  pc.onicecandidate = ({ candidate }) => { if (candidate) push(at(`calls/${callId}/ice/${me}`), JSON.stringify(candidate)).catch(() => {}) }
  pc.onconnectionstatechange = () => {
    if (pc.connectionState === 'connected') { connected = true; onChange({ phase: 'on' }) }
    if (pc.connectionState === 'failed') hangUp(connected ? 'lost' : 'blocked')
  }

  const describe = async description => {
    await pc.setRemoteDescription(JSON.parse(description))
    waiting.splice(0).forEach(candidate => pc.addIceCandidate(candidate).catch(() => {}))
  }

  // Both sides always open a sound and a picture line, so a camera or a screen can be added at any time
  const attach = async () => {
    for (const line of pc.getTransceivers()) {
      line.direction = 'sendrecv'
      await line.sender.replaceTrack(media?.getTracks().find(t => t.kind === line.receiver.track.kind) ?? null)
    }
  }

  const listen = () => {
    stops.push(onValue(at(`calls/${callId}/end`), found => {
      if (!found.val() || over) return
      close(found.val())
      remove(at(`calls/${callId}`)).catch(() => {}) // the last one to leave cleans up
    }))
    stops.push(onChildAdded(at(`calls/${callId}/ice/${other}`), found => {
      const candidate = JSON.parse(found.val())
      if (pc.remoteDescription) pc.addIceCandidate(candidate).catch(() => {})
      else waiting.push(candidate)
    }))
    stops.push(onValue(at(`calls/${callId}/state/${other}`), found => { if (found.val()) onChange({ theirs: JSON.parse(found.val()) }) }))
    onDisconnect(at(`calls/${callId}/end`)).set('lost')
  }

  if (calling) {
    pc.addTransceiver('audio')
    pc.addTransceiver('video')
    await attach()
    const offer = await pc.createOffer()
    await update(ref(db, 'nexus'), {
      [`calls/${callId}`]: { from: me, to: other, offer: JSON.stringify(offer), at: serverTimestamp() },
      [`ringing/${other}`]: { id: callId, from: me, at: serverTimestamp() },
    })
    onDisconnect(at(`ringing/${other}`)).remove()
    listen()
    await pc.setLocalDescription(offer)
    onChange({ phase: 'ringing' })

    const patience = setTimeout(() => hangUp('missed'), RING_FOR)
    stops.push(() => clearTimeout(patience))
    stops.push(onValue(at(`calls/${callId}/answer`), found => {
      if (!found.val() || pc.remoteDescription) return
      clearTimeout(patience)
      onChange({ phase: 'connecting' })
      describe(found.val()).catch(() => hangUp('blocked'))
    }))
  } else {
    onChange({ phase: 'connecting' })
    const offer = await new Promise((resolve, reject) => onValue(at(`calls/${callId}/offer`), found => resolve(found.val()), reject, { onlyOnce: true }))
    if (!offer) { close('ended'); remove(at(`ringing/${me}`)); return { hangUp, setState() {}, share() {} } }
    listen()
    await describe(offer)
    await attach()
    const answer = await pc.createAnswer()
    await pc.setLocalDescription(answer)
    await set(at(`calls/${callId}/answer`), JSON.stringify(answer))
    await remove(at(`ringing/${me}`))
  }

  const camera = pc.getTransceivers().find(line => line.receiver.track.kind === 'video').sender

  return {
    hangUp,
    setState: state => { if (!over) set(at(`calls/${callId}/state/${me}`), JSON.stringify(state)).catch(() => {}) },
    share: track => camera.replaceTrack(track), // the screen takes the place of the camera
  }
}
