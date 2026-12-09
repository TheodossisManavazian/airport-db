import { useCallback, useEffect, useState } from 'react'
import { api, money } from '../../api'
import AirportSelect from '../../components/AirportSelect'
import FlightTable from '../../components/FlightTable'
import { ErrorMsg, OkMsg } from '../../components/Msg'

const EMPTY = { start: '', end: '', source: '', destination: '' }

// YYYY-MM-DD in local time, `days` from today.
const dateFromToday = (days) => {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString('en-CA')
}
const next30Days = () => ({ ...EMPTY, start: dateFromToday(0), end: dateFromToday(30) })

// Staff home: the airline's flights (next 30 days by default), their customers, and status changes.
export default function StaffFlights() {
  const [filters, setFilters] = useState(next30Days) // date boxes show the default range
  const [flights, setFlights] = useState(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [open, setOpen] = useState(null) // { flight, customers }
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value })
  const [search, setSearch] = useState('') // flight number, narrows the loaded list in the browser
  const shown = flights && flights.filter((f) => f.flight_num.toLowerCase().includes(search.trim().toLowerCase()))

  const load = useCallback(async (f) => {
    setError('')
    try {
      setFlights(await api('/staff/flights', { params: f }))
    } catch (err) {
      setError(err.message)
    }
  }, [])
  useEffect(() => { load({}) }, [load])

  const isOpen = (f) => open?.flight.flight_num === f.flight_num && open.flight.departure_datetime === f.departure_datetime

  // Click once to expand the flight's row, again to close it.
  const showCustomers = async (f) => {
    if (isOpen(f)) return setOpen(null)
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
    } catch (err) {
      setError(err.message)
    }
  }

  const actions = (f) => (
    <div className="row-actions">
      <select value={f.status} onChange={(e) => changeStatus(f, e.target.value)}>
        <option value="on-time">on-time</option>
        <option value="delayed">delayed</option>
        <option value="canceled">canceled</option>
      </select>
      <button className="secondary" onClick={() => showCustomers(f)}>
        Customers ({f.seats_sold}) {isOpen(f) ? '▴' : '▾'}
      </button>
    </div>
  )

  const customerList = (f) => isOpen(f) && (
    <div className="inline-form">
      {open.customers.length === 0 ? <p className="muted">No tickets sold yet.</p> : (
        <table style={{ maxWidth: 560 }}>
          <thead><tr><th>Name</th><th>Email</th><th>Ticket</th><th>Paid</th></tr></thead>
          <tbody>{open.customers.map((c) => <tr key={c.ticket_id}><td>{c.name}</td><td>{c.email}</td><td>#{c.ticket_id}</td><td>{money(c.sold_price)}</td></tr>)}</tbody>
        </table>
      )}
    </div>
  )

  return (
    <>
      <h1>Flights</h1>
      <div className="card">
        <form className="row" onSubmit={(e) => { e.preventDefault(); load(filters) }}>
          <label>From date<input type="date" value={filters.start} onChange={set('start')} /></label>
          <label>To date<input type="date" value={filters.end} onChange={set('end')} /></label>
          <label>From<AirportSelect value={filters.source} onChange={set('source')} /></label>
          <label>To<AirportSelect value={filters.destination} onChange={set('destination')} /></label>
          <button type="submit">Filter</button>
          {/* kept together so they never wrap onto separate lines */}
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <button type="button" className="secondary" onClick={() => { setFilters(next30Days()); load({}) }}>Next 30 days</button>
            <button type="button" className="secondary" onClick={() => { const f = { ...EMPTY, start: '2000-01-01', end: '2100-01-01' }; setFilters(f); load(f) }}>All flights</button>
          </div>
        </form>
      </div>
      <ErrorMsg error={error} />
      <OkMsg text={ok} />
      <label style={{ maxWidth: 260, marginBottom: 10 }}>Search by flight number
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. 601" />
      </label>
      <div className="scroll"><FlightTable flights={shown} actions={actions} actionsLabel="Status / customers" detail={customerList} /></div>
    </>
  )
}
