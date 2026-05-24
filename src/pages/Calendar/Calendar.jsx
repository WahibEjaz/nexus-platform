import { useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Card } from '../../components/ui/Card'
import { Button } from '../../components/ui/Button'
import { Badge } from '../../components/ui/Badge'
import styles from './Calendar.module.css'

const INITIAL_EVENTS = [
  { id: '1', title: 'Seed Round Discussion', start: '2026-05-26T10:00:00', end: '2026-05-26T11:00:00', status: 'confirmed', with: 'Marcus Webb' },
  { id: '2', title: 'Product Demo Review',   start: '2026-05-27T14:00:00', end: '2026-05-27T15:00:00', status: 'confirmed', with: 'TechFlow Team' },
  { id: '3', title: 'Follow-up: Term Sheet', start: '2026-05-28T11:00:00', end: '2026-05-28T12:00:00', status: 'pending',   with: 'Legal Counsel' },
  { id: '4', title: 'Portfolio Strategy Q3', start: '2026-05-30T16:00:00', end: '2026-05-30T17:00:00', status: 'confirmed', with: 'Internal' },
  { id: '5', title: 'Investor Intro Call',   start: '2026-06-02T09:00:00', end: '2026-06-02T10:00:00', status: 'pending',   with: 'Sarah Mitchell' },
]

const STATUS_COLORS = {
  confirmed: '#10b981',
  pending:   '#f59e0b',
  declined:  '#ef4444',
}

export function Calendar() {
  const [events, setEvents]           = useState(INITIAL_EVENTS)
  const [selected, setSelected]       = useState(null)
  const [showModal, setShowModal]     = useState(false)
  const [showRequest, setShowRequest] = useState(false)
  const [newMeeting, setNewMeeting]   = useState({ title: '', with: '', date: '', time: '', duration: '60' })

  const handleEventClick = (info) => {
    const ev = events.find(e => e.id === info.event.id)
    setSelected(ev)
    setShowModal(true)
  }

  const handleDateClick = (info) => {
    setNewMeeting(m => ({ ...m, date: info.dateStr }))
    setShowRequest(true)
  }

  const handleAccept  = () => { updateStatus(selected.id, 'confirmed'); setShowModal(false) }
  const handleDecline = () => { updateStatus(selected.id, 'declined');  setShowModal(false) }

  const updateStatus = (id, status) => {
    setEvents(evs => evs.map(e => e.id === id ? { ...e, status } : e))
  }

  const handleSendRequest = () => {
    if (!newMeeting.title || !newMeeting.date || !newMeeting.time) return
    const start = `${newMeeting.date}T${newMeeting.time}:00`
    const endDate = new Date(start)
    endDate.setMinutes(endDate.getMinutes() + parseInt(newMeeting.duration))
    const newEv = {
      id: Date.now().toString(),
      title: newMeeting.title,
      start,
      end: endDate.toISOString(),
      status: 'pending',
      with: newMeeting.with || 'TBD',
    }
    setEvents(evs => [...evs, newEv])
    setShowRequest(false)
    setNewMeeting({ title: '', with: '', date: '', time: '', duration: '60' })
  }

  const calendarEvents = events.map(e => ({
    id: e.id,
    title: e.title,
    start: e.start,
    end: e.end,
    backgroundColor: STATUS_COLORS[e.status] || '#7c5cfc',
    borderColor: STATUS_COLORS[e.status] || '#7c5cfc',
    textColor: '#fff',
  }))

  const confirmed = events.filter(e => e.status === 'confirmed').length
  const pending   = events.filter(e => e.status === 'pending').length

  return (
    <div className={styles.page}>
      <div className={styles.statsRow}>
        <div className={styles.statBox}>
          <span className={styles.statNum}>{events.length}</span>
          <span className={styles.statLabel}>Total Meetings</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statNum} style={{ color: '#10b981' }}>{confirmed}</span>
          <span className={styles.statLabel}>Confirmed</span>
        </div>
        <div className={styles.statBox}>
          <span className={styles.statNum} style={{ color: '#f59e0b' }}>{pending}</span>
          <span className={styles.statLabel}>Pending</span>
        </div>
        <Button onClick={() => setShowRequest(true)}>+ Request Meeting</Button>
      </div>

      <Card className={styles.calCard}>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={{
            left:   'prev,next today',
            center: 'title',
            right:  'dayGridMonth,timeGridWeek,timeGridDay',
          }}
          events={calendarEvents}
          eventClick={handleEventClick}
          dateClick={handleDateClick}
          height="auto"
          eventDisplay="block"
        />
      </Card>

      <Card title="All Meetings" className={styles.listCard}>
        <div className={styles.meetingList}>
          {events.map(ev => (
            <div key={ev.id} className={styles.meetingRow} onClick={() => { setSelected(ev); setShowModal(true) }}>
              <div className={styles.meetingDot} style={{ background: STATUS_COLORS[ev.status] }} />
              <div className={styles.meetingInfo}>
                <div className={styles.meetingTitle}>{ev.title}</div>
                <div className={styles.meetingMeta}>with {ev.with} · {new Date(ev.start).toLocaleString()}</div>
              </div>
              <Badge variant={ev.status === 'confirmed' ? 'success' : ev.status === 'pending' ? 'warning' : 'danger'}>
                {ev.status}
              </Badge>
            </div>
          ))}
        </div>
      </Card>

      {showModal && selected && (
        <div className={styles.overlay} onClick={() => setShowModal(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>{selected.title}</h3>
              <button className={styles.closeBtn} onClick={() => setShowModal(false)}>✕</button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.modalRow}><span>👤 With</span><span>{selected.with}</span></div>
              <div className={styles.modalRow}><span>📅 Start</span><span>{new Date(selected.start).toLocaleString()}</span></div>
              <div className={styles.modalRow}><span>🕐 End</span><span>{new Date(selected.end).toLocaleString()}</span></div>
              <div className={styles.modalRow}>
                <span>Status</span>
                <Badge variant={selected.status === 'confirmed' ? 'success' : selected.status === 'pending' ? 'warning' : 'danger'}>
                  {selected.status}
                </Badge>
              </div>
            </div>
            {selected.status === 'pending' && (
              <div className={styles.modalActions}>
                <Button variant="secondary" onClick={handleDecline}>Decline</Button>
                <Button onClick={handleAccept}>Accept Meeting</Button>
              </div>
            )}
          </div>
        </div>
      )}

      {showRequest && (
        <div className={styles.overlay} onClick={() => setShowRequest(false)}>
          <div className={styles.modal} onClick={e => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Request a Meeting</h3>
              <button className={styles.closeBtn} onClick={() => setShowRequest(false)}>✕</button>
            </div>
            <div className={styles.modalBody}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Meeting Title</label>
                <input className={styles.input} placeholder="e.g. Seed Round Discussion" value={newMeeting.title} onChange={e => setNewMeeting(m => ({ ...m, title: e.target.value }))} />
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>With (person/company)</label>
                <input className={styles.input} placeholder="e.g. Marcus Webb" value={newMeeting.with} onChange={e => setNewMeeting(m => ({ ...m, with: e.target.value }))} />
              </div>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Date</label>
                  <input className={styles.input} type="date" value={newMeeting.date} onChange={e => setNewMeeting(m => ({ ...m, date: e.target.value }))} />
                </div>
                <div className={styles.formGroup}>
                  <label className={styles.label}>Time</label>
                  <input className={styles.input} type="time" value={newMeeting.time} onChange={e => setNewMeeting(m => ({ ...m, time: e.target.value }))} />
                </div>
              </div>
              <div className={styles.formGroup}>
                <label className={styles.label}>Duration</label>
                <select className={styles.input} value={newMeeting.duration} onChange={e => setNewMeeting(m => ({ ...m, duration: e.target.value }))}>
                  <option value="30">30 minutes</option>
                  <option value="60">1 hour</option>
                  <option value="90">1.5 hours</option>
                  <option value="120">2 hours</option>
                </select>
              </div>
            </div>
            <div className={styles.modalActions}>
              <Button variant="secondary" onClick={() => setShowRequest(false)}>Cancel</Button>
              <Button onClick={handleSendRequest}>Send Request</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}