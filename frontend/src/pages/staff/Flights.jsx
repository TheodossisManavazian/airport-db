import { useCallback, useEffect, useState } from 'react'
import { api, money } from '../../api'
import AirportSelect from '../../components/AirportSelect'
import FlightTable from '../../components/FlightTable'
import { ErrorMsg, OkMsg } from '../../components/Msg'

const EMPTY = { start: '', end: '', source: '', destination: '' }

// Staff home: the airline's flights (next 30 days by default), their customers, and status changes.
export default function StaffFlights() {
  const [filters, setFilters] = useState(EMPTY)
  const [flights, setFlights] = useState(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [summary, setSummary] = useState(null)
  const [open, setOpen] = useState(null) // { flight, customers }
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })

  const load = useCallback(async (f) => {
    setError('')
    try {
      setFlights(await api('/staff/flights', { params: f }))
    } catch (err) {
      setError(err.message)
    }
  }, [])
  const loadSummary = useCallback(() => {
    api('/staff/summary').then(setSummary).catch((e) => setError(e.message))
  }, [])
  useEffect(() => { load({}); loadSummary() }, [load, loadSummary])

  const showCustomers = async (f) => {
    setError('')
    try {
      const customers = await api('/staff/flights/customers', {
        params: { flight_num: f.flight_num, departure_datetime: f.departure_datetime },
      })
      setOpen({ flight: f, customers })
    } catch (err) {
      setError(err.message)
    }
  }

  const changeStatus = async (f, status) => {
    setError(''); setOk('')
    try {
      await api('/staff/flights/status', {
        method: 'PATCH',
        body: { flight_num: f.flight_num, departure_datetime: f.departure_datetime, status },
      })
      setOk(`Flight ${f.flight_num} is now ${status}.`)
      load(filters)
      loadSummary()
    } catch (err) {
      setError(err.message)
    }
  }

  const actions = (f) => (
    <div className="row" style={{ gap: 6 }}>
      <select value={f.status} onChange={(e) => changeStatus(f, e.target.value)}>
        <option value="on-time">on-time</option>
        <option value="delayed">delayed</option>
        <option value="canceled">canceled</option>
      </select>
      <button className="secondary" onClick={() => showCustomers(f)}>Customers ({f.seats_sold})</button>
    </div>
  )

  return (
    <>
      <h1>Flights</h1>
      {summary && (
        <div className="stats">
          <div className="stat"><b>{summary.next_30_days.flights}</b>Flights, next 30 days</div>
          <div className="stat"><b>{summary.next_30_days.delayed_count}</b>Delayed</div>
          <div className="stat"><b>{summary.next_30_days.canceled_count}</b>Canceled</div>
          <div className="stat"><b>{summary.this_month.tickets_sold}</b>Tickets sold this month</div>
          <div className="stat"><b>{money(summary.this_month.revenue)}</b>Revenue this month</div>
        </div>
      )}
      <div className="card">
        <form className="row" onSubmit={(e) => { e.preventDefault(); load(filters) }}>
          <label>From date<input type="date" value={filters.start} onChange={set('start')} /></label>
          <label>To date<input type="date" value={filters.end} onChange={set('end')} /></label>
          <label>From<AirportSelect value={filters.source} onChange={set('source')} /></label>
          <label>To<AirportSelect value={filters.destination} onChange={set('destination')} /></label>
          <button type="submit">Filter</button>
          <button type="button" className="secondary" onClick={() => { setFilters(EMPTY); load({}) }}>Next 30 days</button>
          <button type="button" className="secondary" onClick={() => { const f = { ...EMPTY, start: '2000-01-01', end: '2100-01-01' }; setFilters(f); load(f) }}>All flights</button>
        </form>
        <p className="muted">With no dates, flights for the next 30 days are shown.</p>
      </div>
      <ErrorMsg error={error} />
      <OkMsg text={ok} />
      <div className="scroll"><FlightTable flights={flights} actions={actions} actionsLabel="Status / customers" /></div>
      {open && (
        <div className="card" style={{ marginTop: 18 }}>
          <h2>Customers on {open.flight.flight_num} ({open.flight.departure_airport} to {open.flight.arrival_airport})</h2>
          {open.customers.length === 0 ? <p className="muted">No tickets sold yet.</p> : (
            <table style={{ maxWidth: 520 }}>
              <thead><tr><th>Name</th><th>Email</th><th>Ticket</th></tr></thead>
              <tbody>{open.customers.map((c) => <tr key={c.ticket_id}><td>{c.name}</td><td>{c.email}</td><td>#{c.ticket_id}</td></tr>)}</tbody>
            </table>
          )}
          <button className="secondary" style={{ marginTop: 10 }} onClick={() => setOpen(null)}>Close</button>
        </div>
      )}
    </>
  )
}
