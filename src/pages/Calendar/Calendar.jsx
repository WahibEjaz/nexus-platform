import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { Plus, VideoCamera } from '@phosphor-icons/react'
import { useAuth } from '../../context/AuthContext'
import { useData } from '../../data/DataContext'
import { dayAndTime } from '../../lib/format'
import { Invite } from '../../components/Invite'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field } from '../../components/ui/Field'
import { Modal } from '../../components/ui/Modal'
import styles from './Calendar.module.css'

const VARIANTS = { confirmed: 'success', pending: 'warning', declined: 'danger' }

const pad = number => String(number).padStart(2, '0')
const isoDay = date => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`

function RequestMeeting({ date, onClose }) {
  const { requestMeeting, others } = useData()
  const [form, setForm] = useState({ title: '', to: others[0].id, date, time: '10:00', minutes: '60' })
  const [error, setError] = useState('')
  const set = name => event => setForm(f => ({ ...f, [name]: event.target.value }))

  const submit = event => {
    event.preventDefault()
    const start = new Date(`${form.date}T${form.time}`)
    if (start < new Date()) { setError('Choose a time that has not passed yet'); return }
    requestMeeting({ title: form.title.trim(), to: form.to, start: start.toISOString(), minutes: Number(form.minutes) })
    onClose()
  }

  return (
    <Modal title="Ask for a meeting" onClose={onClose} footer={
      <>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button type="submit" form="request">Send request</Button>
      </>
    }>
      <form id="request" className={styles.form} onSubmit={submit}>
        <Field label="Title">{p => <input {...p} value={form.title} onChange={set('title')} placeholder="For example, Q1 numbers" maxLength={60} required autoFocus />}</Field>
        <Field label="With">{p => (
          <select {...p} value={form.to} onChange={set('to')}>
            {others.map(p => <option key={p.id} value={p.id}>{p.name}, {p.company}</option>)}
          </select>
        )}</Field>
        <div className={styles.formRow}>
          <Field label="Date" error={error}>{p => <input {...p} type="date" min={isoDay(new Date())} value={form.date} onChange={set('date')} required />}</Field>
          <Field label="Time">{p => <input {...p} type="time" value={form.time} onChange={set('time')} required />}</Field>
        </div>
        <Field label="Length">{p => (
          <select {...p} value={form.minutes} onChange={set('minutes')}>
            <option value="30">30 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1.5 hours</option>
            <option value="120">2 hours</option>
          </select>
        )}</Field>
      </form>
    </Modal>
  )
}

function MeetingDetails({ meeting, onClose }) {
  const { user } = useAuth()
  const { answerMeeting, person } = useData()
  const navigate = useNavigate()
  const mine = meeting.from === user.id
  const other = person(mine ? meeting.to : meeting.from)
  const answer = status => { answerMeeting(meeting, status); onClose() }

  return (
    <Modal title={meeting.title} onClose={onClose} footer={
      !mine && meeting.status === 'pending'
        ? (
          <>
            <Button variant="secondary" onClick={() => answer('declined')}>Decline</Button>
            <Button onClick={() => answer('confirmed')}>Accept</Button>
          </>
        ) : (
          <>
            <Button variant="danger" onClick={() => answer('cancelled')}>{meeting.status === 'declined' ? 'Remove' : 'Cancel meeting'}</Button>
            {meeting.status === 'confirmed' && <Button onClick={() => navigate('/video-call', { state: { call: other.id } })}><VideoCamera size={18} /> Go to the call</Button>}
          </>
        )
    }>
      <dl className={styles.details}>
        <div><dt>With</dt><dd>{other.name}, {other.company}</dd></div>
        <div><dt>Starts</dt><dd>{dayAndTime(meeting.start)}</dd></div>
        <div><dt>Ends</dt><dd>{dayAndTime(meeting.end)}</dd></div>
        <div><dt>Status</dt><dd><Badge variant={VARIANTS[meeting.status]}>{meeting.status}</Badge></dd></div>
      </dl>
      {mine && meeting.status === 'pending' && <p className={styles.note}>Waiting for {other.name} to answer.</p>}
    </Modal>
  )
}

export function Calendar() {
  const { user } = useAuth()
  const { meetings, others, person } = useData()
  const [open, setOpen] = useState(null)       // the meeting being looked at
  const [request, setRequest] = useState(null) // the day being asked for
  const small = window.innerWidth < 700

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  const count = status => meetings.filter(m => m.status === status).length

  // The other person can cancel the meeting while you look at it
  const openMeeting = meetings.find(m => m.id === open)

  return (
    <div className={styles.page}>
      <div className={styles.statsRow}>
        <p className={styles.counts}>
          <span><b>{meetings.length}</b> meetings</span>
          <span><b>{count('confirmed')}</b> confirmed</span>
          <span><b>{count('pending')}</b> pending</span>
        </p>
        <Button disabled={!others.length} onClick={() => setRequest(isoDay(tomorrow))}><Plus size={16} weight="bold" /> Ask for a meeting</Button>
      </div>

      {others.length === 0 && <Invite />}

      <Card className={styles.calCard}>
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          headerToolbar={small
            ? { left: 'title', right: 'prev,next' }
            : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay' }}
          buttonIcons={false}
          buttonText={{ today: 'Today', month: 'Month', week: 'Week', day: 'Day', prev: '‹', next: '›' }}
          events={meetings.map(m => ({ id: m.id, title: m.title, start: m.start, end: m.end, classNames: [styles.event, styles[m.status]] }))}
          eventClick={({ event }) => setOpen(event.id)}
          dateClick={({ date }) => { if (others.length && isoDay(date) >= isoDay(new Date())) setRequest(isoDay(date)) }}
          eventDisplay="block"
          dayMaxEvents={small ? 1 : 3}
          scrollTime="08:00"
          height="auto"
        />
      </Card>

      <Card title="All meetings">
        {meetings.length === 0 && <p className={styles.note}>No meetings yet.</p>}
        <ul className={styles.meetingList}>
          {meetings.map(m => (
            <li key={m.id}>
              <button type="button" className={styles.meetingRow} onClick={() => setOpen(m.id)}>
                <span className={styles.meetingInfo}>
                  <span className={styles.meetingTitle}>{m.title}</span>
                  <span className={styles.meetingMeta}>{person(m.from === user.id ? m.to : m.from).name}, {dayAndTime(m.start)}</span>
                </span>
                <Badge variant={VARIANTS[m.status]}>{m.status}</Badge>
              </button>
            </li>
          ))}
        </ul>
      </Card>

      {openMeeting && <MeetingDetails meeting={openMeeting} onClose={() => setOpen(null)} />}
      {request && <RequestMeeting date={request} onClose={() => setRequest(null)} />}
    </div>
  )
}
