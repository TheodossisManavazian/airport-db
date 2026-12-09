import { useCallback, useEffect, useState } from 'react'
import { api, fmtDateTime, money } from '../../api'
import AirportSelect from '../../components/AirportSelect'
import FlightTable from '../../components/FlightTable'
import { ErrorMsg, OkMsg } from '../../components/Msg'

const today = () => new Date().toISOString().slice(0, 10)

// Customer home: purchased flights (upcoming by default), cancel + rate.
export default function MyFlights() {
  const [filters, setFilters] = useState({ start: '', end: '', source: '', destination: '' })
  const [flights, setFlights] = useState(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [rating, setRating] = useState(null) // ticket being rated: {ticket_id, rating, comment}
  const [isDefault, setIsDefault] = useState(true) // showing the default upcoming list
  const [confirming, setConfirming] = useState(null) // ticket_id awaiting cancel confirmation

  const load = useCallback(async (f) => {
    setError('')
    try {
      setFlights(await api('/customer/flights', { params: f }))
      setIsDefault(!Object.values(f).some(Boolean))
    } catch (err) {
      setError(err.message)
    }
  }, [])

  useEffect(() => { load({}) }, [load])
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })

  const cancel = async (t) => {
    setOk(''); setError(''); setConfirming(null)
    try {
      await api(`/customer/tickets/${t.ticket_id}`, { method: 'DELETE' })
      setOk(`Ticket #${t.ticket_id} canceled.`)
      load(filters)
    } catch (err) {
      setError(err.message)
    }
  }

  const submitRating = async (e, t) => {
    e.preventDefault()
    setOk(''); setError('')
    try {
      await api('/customer/ratings', {
        method: 'POST',
        body: {
          airline_name: t.airline_name, flight_num: t.flight_num, departure_datetime: t.departure_datetime,
          rating: Number(rating.rating), comment: rating.comment || null,
        },
      })
      setOk('Rating saved.')
      setRating(null)
      load(filters)
    } catch (err) {
      setError(err.message)
    }
  }

  const actions = (t) => {
    const landed = new Date(t.arrival_datetime) < new Date()
    return (
      <>
        {!landed && confirming !== t.ticket_id && (
          <button className="danger" onClick={() => setConfirming(t.ticket_id)}>Cancel</button>
        )}
        {!landed && confirming === t.ticket_id && (
          <div className="row" style={{ gap: 6 }}>
            <span>Cancel this ticket?</span>
            <button className="danger" onClick={() => cancel(t)}>Yes, cancel</button>
            <button className="secondary" onClick={() => setConfirming(null)}>Keep</button>
          </div>
        )}
        {/* a canceled flight was never flown, so it cannot be rated (the server checks too) */}
        {landed && t.status !== 'canceled' && (
          <>
            {t.rating != null && <div>Your rating: {t.rating}/5{t.comment ? ` - "${t.comment}"` : ''}</div>}
            <button className="secondary" onClick={() => setRating({ ticket_id: t.ticket_id, rating: t.rating ?? 5, comment: t.comment ?? '' })}>
              {t.rating != null ? 'Edit rating' : 'Rate'}
            </button>
          </>
        )}
      </>
    )
  }

  // Rating form, shown under the ticket's row.
  const ratingForm = (t) => rating?.ticket_id === t.ticket_id && (
    <form className="inline-form rating-form" onSubmit={(e) => submitRating(e, t)}>
      <label>Rating
        <select value={rating.rating} onChange={(e) => setRating({ ...rating, rating: e.target.value })}>
          {[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}
        </select>
      </label>
      <label className="grow">Comment (optional)
        <textarea rows={2} maxLength={500} value={rating.comment} onChange={(e) => setRating({ ...rating, comment: e.target.value })} />
      </label>
      <button type="submit">Save</button>
      <button type="button" className="secondary" onClick={() => setRating(null)}>Close</button>
    </form>
  )

  return (
    <>
      <h1>My flights</h1>
      {isDefault && flights && flights.length > 0 && (
        <div className="card next-trip">
          <h2>Next trip</h2>
          <p>
            <b>{flights[0].departure_city}</b> to <b>{flights[0].arrival_city}</b> on {flights[0].airline_name} {flights[0].flight_num}
            , departs {fmtDateTime(flights[0].departure_datetime)}{' '}
            <span className={`status ${flights[0].status}`}>{flights[0].status}</span>
          </p>
        </div>
      )}
      <div className="card">
        <form className="row" onSubmit={(e) => { e.preventDefault(); load(filters) }}>
          <label>From date<input type="date" value={filters.start} onChange={set('start')} /></label>
          <label>To date<input type="date" value={filters.end} onChange={set('end')} /></label>
          <label>From<AirportSelect value={filters.source} onChange={set('source')} /></label>
          <label>To<AirportSelect value={filters.destination} onChange={set('destination')} /></label>
          <button type="submit">Filter</button>
          <button type="button" className="secondary" onClick={() => { const f = { start: '', end: '', source: '', destination: '' }; setFilters(f); load(f) }}>Upcoming</button>
          <button type="button" className="secondary" onClick={() => { const f = { start: '2000-01-01', end: today(), source: '', destination: '' }; setFilters(f); load(f) }}>Past flights</button>
        </form>
        <p className="muted">With no dates, only upcoming flights are shown. Tickets can be canceled up to 24 hours before departure.</p>
      </div>
      <ErrorMsg error={error} />
      <OkMsg text={ok} />
      <div className="scroll"><FlightTable flights={flights} actions={actions} actionsLabel="" detail={ratingForm} /></div>
      {flights && flights.length > 0 && (
        <p className="muted">Total of listed tickets: {money(flights.reduce((s, f) => s + Number(f.sold_price), 0))}</p>
      )}
    </>
  )
}
