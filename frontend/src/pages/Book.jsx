import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import { api } from '../lib/api.js'
import { CONSOLES, PLANS, getPlanPrice } from '../lib/constants.js'
import { generateSlots, isSlotBusy, isSlotPast, formatTime12h } from '../lib/slots.js'
import { useGames } from '../lib/useGames.js'
import { useConsoles, isConsoleAvailable } from '../lib/useConsoles.js'
import { useSeo } from '../lib/useSeo.js'
import './Book.css'

function todayISO() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function Book() {
  useSeo({
    title: 'Book a Seat',
    path: '/book',
    description:
      "Reserve your gaming seat at NEXUS Gaming Cafe, Banga. Pick a platform, game, plan and time slot — no advance payment needed.",
  })
  const [searchParams] = useSearchParams()
  const initialPlan = PLANS.find((p) => p.id === searchParams.get('plan')) || PLANS[1]
  const initialPlatform = CONSOLES.includes(searchParams.get('platform'))
    ? searchParams.get('platform')
    : 'PS4'
  const initialGame = searchParams.get('game') || ''
  const today = todayISO()

  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    booking_date: today,
    start_time: '',
    planId: initialPlan.id,
    platform: initialPlatform,
    game_title: initialGame,
    notes: '',
  })
  const [busy, setBusy] = useState([])
  const [availabilityLoading, setAvailabilityLoading] = useState(true)
  const [availabilityError, setAvailabilityError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)
  const [confirmation, setConfirmation] = useState(null)

  const { games } = useGames()
  const { consoles, loading: consolesLoading } = useConsoles()
  const platformGames = games.filter((g) => g.consoles.includes(form.platform))
  const selectedGame = games.find((g) => g.title === form.game_title)
  const isNostalgia = selectedGame?.tag === 'Nostalgia'

  const plan = PLANS.find((p) => p.id === form.planId) || PLANS[0]
  const price = getPlanPrice(plan, selectedGame)

  const latestRequest = useRef(null)

  const fetchAvailability = useCallback(() => {
    const requestedDate = form.booking_date
    const requestedPlatform = form.platform
    const requestId = `${requestedDate}|${requestedPlatform}`
    latestRequest.current = requestId
    return api
      .getAvailability(requestedDate, requestedPlatform)
      .then((rows) => {
        if (latestRequest.current !== requestId) return
        setBusy(rows)
        setAvailabilityError(null)
      })
      .catch((err) => {
        if (latestRequest.current !== requestId) return
        setAvailabilityError(err.message)
      })
  }, [form.booking_date, form.platform])

  useEffect(() => {
    setAvailabilityLoading(true)
    fetchAvailability().finally(() => setAvailabilityLoading(false))
  }, [fetchAvailability])

  const now = new Date()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const isClosedForToday = form.booking_date === today && nowMinutes >= 19 * 60

  const slots = generateSlots(plan.duration).map((slot) => ({
    ...slot,
    busy: isSlotBusy(slot.start, plan.duration, busy),
    past: isSlotPast(slot.start, form.booking_date, today, nowMinutes),
  }))

  const selectPlan = (e) => setForm((f) => ({ ...f, planId: e.target.value, start_time: '' }))
  const selectPlatform = (c) => setForm((f) => ({ ...f, platform: c, start_time: '', game_title: '' }))
  const selectDate = (e) => setForm((f) => ({ ...f, booking_date: e.target.value, start_time: '' }))
  const selectSlot = (slot) => {
    if (slot.busy || slot.past) return
    setForm((f) => ({ ...f, start_time: slot.start }))
  }

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const updatePhone = (e) =>
    setForm((f) => ({ ...f, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!form.game_title) {
      setError('Please choose a game.')
      return
    }
    if (!form.start_time) {
      setError('Please pick a time slot.')
      return
    }

    setSubmitting(true)
    try {
      const booking = await api.createBooking({
        customer_name: form.customer_name,
        phone: form.phone,
        booking_date: form.booking_date,
        start_time: form.start_time,
        duration_minutes: plan.duration,
        players: plan.players,
        platform: form.platform,
        game_title: form.game_title,
        notes: form.notes || undefined,
      })
      setConfirmation(booking)
    } catch (err) {
      setError(err.message)
      fetchAvailability()
    } finally {
      setSubmitting(false)
    }
  }

  if (confirmation) {
    return (
      <section className="section book-page">
        <div className="container book-confirm">
          <Reveal direction="up">
            <span className="badge badge-green">
              <span className="dot-pulse" /> Request Received
            </span>
            <h1 className="section-title">You're almost in, {confirmation.customer_name}!</h1>
            <p className="section-sub">
              We've received your booking request. Our team will call you at{' '}
              <strong>{confirmation.phone}</strong> shortly to confirm your seat.
            </p>
            <div className="book-summary-card">
              <div className="book-summary-row">
                <span>Game</span>
                <span>{confirmation.game_title}</span>
              </div>
              <div className="book-summary-row">
                <span>Platform</span>
                <span>{confirmation.platform}</span>
              </div>
              <div className="book-summary-row">
                <span>Date</span>
                <span>{confirmation.booking_date}</span>
              </div>
              <div className="book-summary-row">
                <span>Time</span>
                <span>{confirmation.start_time && formatTime12h(confirmation.start_time)}</span>
              </div>
              <div className="book-summary-row">
                <span>Duration</span>
                <span>{confirmation.duration_minutes} min · {confirmation.players} player{confirmation.players > 1 ? 's' : ''}</span>
              </div>
              <div className="book-summary-row book-summary-total">
                <span>Est. Price</span>
                <span>₹{price}</span>
              </div>
            </div>
            <button className="btn btn-primary" onClick={() => setConfirmation(null)}>
              Book Another Slot
            </button>
          </Reveal>
        </div>
      </section>
    )
  }

  return (
    <section className="section book-page">
      <div className="container book-inner">
        <Reveal direction="left" className="book-intro">
          <span className="eyebrow">Reserve Your Seat</span>
          <h1 className="section-title">Book a Slot</h1>
          <p className="section-sub">
            Pick a platform, game, plan, date and time — we'll hold your seat and call to confirm.
            No advance payment needed.
          </p>

          <div className="book-plan-summary">
            <p className="book-plan-label">Selected Plan</p>
            <p className="book-plan-price">
              ₹{price} <span>· {plan.label}</span>
            </p>
            {isNostalgia && <p className="book-plan-nostalgia-note">Nostalgia rate applied 🎮</p>}
          </div>
        </Reveal>

        <Reveal direction="right" className="book-form-wrap">
          <form className="book-form" onSubmit={handleSubmit}>
            <label className="book-field">
              <span>Full Name</span>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={update('customer_name')}
                placeholder="Your name"
              />
            </label>

            <label className="book-field">
              <span>Phone Number</span>
              <input
                type="tel"
                inputMode="numeric"
                pattern="[0-9]*"
                required
                minLength={10}
                maxLength={10}
                value={form.phone}
                onChange={updatePhone}
                placeholder="9876543210"
              />
            </label>

            <fieldset className="book-field">
              <legend>Platform</legend>
              <div className="book-platform-options">
                {CONSOLES.map((c) => {
                  const available = consolesLoading ? true : isConsoleAvailable(consoles, c)
                  return (
                    <label
                      key={c}
                      className={`book-platform-chip ${form.platform === c ? 'active' : ''} ${
                        !available ? 'disabled' : ''
                      }`}
                    >
                      <input
                        type="radio"
                        name="platform"
                        value={c}
                        checked={form.platform === c}
                        disabled={!available}
                        onChange={() => selectPlatform(c)}
                      />
                      {c}
                      {!available && <span className="book-chip-soon">Soon</span>}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            <label className="book-field">
              <span>Game</span>
              <select
                required
                value={form.game_title}
                onChange={update('game_title')}
                disabled={platformGames.length === 0}
              >
                <option value="">
                  {platformGames.length === 0 ? `No games listed for ${form.platform} yet` : 'Select a game…'}
                </option>
                {platformGames.map((g) => (
                  <option key={g.id} value={g.title}>
                    {g.title}
                    {g.tag === 'Nostalgia' ? ' (Nostalgia rate)' : ''}
                  </option>
                ))}
              </select>
            </label>

            <label className="book-field">
              <span>Plan</span>
              <select value={form.planId} onChange={selectPlan}>
                {PLANS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} — ₹{getPlanPrice(p, selectedGame)}
                  </option>
                ))}
              </select>
              {isNostalgia && <p className="book-slot-status book-plan-hint">Nostalgia pricing applied for this game.</p>}
            </label>

            <label className="book-field">
              <span>Date</span>
              <input type="date" required min={today} value={form.booking_date} onChange={selectDate} />
            </label>

            <div className="book-field">
              <span>Time Slot ({plan.duration} min)</span>

              {isClosedForToday && (
                <p className="book-slot-status">Book your slot tomorrow — we're off after 7 PM.</p>
              )}
              {!isClosedForToday && availabilityLoading && <p className="book-slot-status">Checking available times…</p>}
              {!isClosedForToday && availabilityError && (
                <p className="book-slot-status book-error">Couldn't load availability: {availabilityError}</p>
              )}

              {!isClosedForToday && !availabilityLoading && !availabilityError && (
                <>
                  <div className="book-slot-grid">
                    {slots.map((slot) => {
                      const disabled = slot.busy || slot.past
                      const selected = form.start_time === slot.start
                      return (
                        <button
                          key={slot.start}
                          type="button"
                          disabled={disabled}
                          className={`book-slot ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''}`}
                          onClick={() => selectSlot(slot)}
                          title={slot.busy ? 'Already booked' : slot.past ? 'Time has passed' : undefined}
                        >
                          {formatTime12h(slot.start)} - {formatTime12h(slot.end)}
                        </button>
                      )
                    })}
                  </div>
                  {slots.length === 0 && (
                    <p className="book-slot-status">No slots available for this date. Try another date.</p>
                  )}
                  {slots.length > 0 && slots.every((s) => s.busy || s.past) && (
                    <p className="book-slot-status">Fully booked for this date. Try another date.</p>
                  )}
                </>
              )}
            </div>

            <label className="book-field">
              <span>Notes (optional)</span>
              <textarea
                rows={3}
                value={form.notes}
                onChange={update('notes')}
                placeholder="Any specific game or request?"
              />
            </label>

            {error && <p className="book-error">{error}</p>}

            <button type="submit" className="btn btn-primary book-submit" disabled={submitting}>
              {submitting ? 'Booking…' : 'Confirm Booking Request'}
            </button>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
