import { useEffect, useState } from 'react'
import { api } from '../api'
import FlightTable from './FlightTable'
import { ErrorMsg } from './Msg'

export default function FlightStatus() {
  const [form, setForm] = useState({ airline_name: '', flight_num: '', on_date: '' })
  const [airlines, setAirlines] = useState([])
  const [flightNums, setFlightNums] = useState([])
  const [flights, setFlights] = useState(null)
  const [error, setError] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  useEffect(() => {
    api('/public/airlines').then(setAirlines).catch((err) => setError(err.message))
  }, [])

  // Picking an airline loads its flight numbers; the old flight number no longer applies.
  const chooseAirline = async (e) => {
    const airline_name = e.target.value
    setForm({ ...form, airline_name, flight_num: '' })
    setFlightNums([])
    if (!airline_name) return
    try {
      setFlightNums(await api('/public/flight-numbers', { params: { airline_name } }))
    } catch (err) {
      setError(err.message)
    }
  }

  const lookup = async (e) => {
    e.preventDefault()
    setError('')
    try {
      setFlights(await api('/public/flight-status', { params: form }))
    } catch (err) {
      setError(err.message)
      setFlights(null)
    }
  }

  return (
    <div className="card">
      <h2>Check flight status</h2>
      <form className="row" onSubmit={lookup}>
        <label>Airline
          <select value={form.airline_name} onChange={chooseAirline} required>
            <option value="">Select an airline</option>
            {airlines.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label>Flight number
          <select value={form.flight_num} onChange={set('flight_num')} required disabled={!form.airline_name}>
            <option value="">{form.airline_name ? 'Select a flight' : 'Choose an airline first'}</option>
            {flightNums.map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
        <label>Departure or arrival date<input type="date" value={form.on_date} onChange={set('on_date')} /></label>
        <button type="submit">Check status</button>
      </form>
      <ErrorMsg error={error} />
      {flights && <div className="scroll" style={{ marginTop: 12 }}><FlightTable flights={flights} /></div>}
    </div>
  )
}
