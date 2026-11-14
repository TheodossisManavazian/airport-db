import { useState } from 'react'
import { api } from '../api'
import AirportSelect from './AirportSelect'
import FlightTable from './FlightTable'
import { ErrorMsg } from './Msg'

// Search future flights, one way or round trip. `actions(flight)` adds a column
// (the customer page uses it for a Buy button).
export default function FlightSearch({ actions, actionsLabel }) {
  const [form, setForm] = useState({ source: '', destination: '', depart_date: '', return_date: '' })
  const [roundTrip, setRoundTrip] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const search = async (e) => {
    e.preventDefault()
    setError('')
    try {
      setResult(await api('/public/flights', { params: { ...form, return_date: roundTrip ? form.return_date : '' } }))
    } catch (err) {
      setError(err.message)
      setResult(null)
    }
  }

  return (
    <div className="card">
      <h2>Search flights</h2>
      <form className="row" onSubmit={search}>
        <label>From<AirportSelect value={form.source} onChange={set('source')} /></label>
        <label>To<AirportSelect value={form.destination} onChange={set('destination')} /></label>
        <label>Departure date<input type="date" value={form.depart_date} onChange={set('depart_date')} /></label>
        {roundTrip && (
          <label>Return date<input type="date" value={form.return_date} onChange={set('return_date')} required /></label>
        )}
        <label style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          <input type="checkbox" checked={roundTrip} onChange={(e) => setRoundTrip(e.target.checked)} /> Round trip
        </label>
        <button type="submit">Search</button>
      </form>
      <ErrorMsg error={error} />
      {result && (
        <>
          <h2 style={{ marginTop: 16 }}>{result.return ? 'Outbound' : 'Flights'}</h2>
          <div className="scroll"><FlightTable flights={result.outbound} actions={actions} actionsLabel={actionsLabel} /></div>
          {result.return && (
            <>
              <h2 style={{ marginTop: 16 }}>Return</h2>
              <div className="scroll"><FlightTable flights={result.return} actions={actions} actionsLabel={actionsLabel} /></div>
            </>
          )}
        </>
      )}
    </div>
  )
}
