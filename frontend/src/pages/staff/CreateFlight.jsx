import { useEffect, useState } from 'react'
import { api } from '../../api'
import FlightTable from '../../components/FlightTable'
import { ErrorMsg, OkMsg } from '../../components/Msg'

const FORM0 = {
  flight_num: '', departure_airport: '', departure_datetime: '', arrival_airport: '',
  arrival_datetime: '', base_price: '', airplane_id: '',
}

export default function CreateFlight() {
  const [form, setForm] = useState(FORM0)
  const [airports, setAirports] = useState([])
  const [airplanes, setAirplanes] = useState([])
  const [upcoming, setUpcoming] = useState(null)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const refresh = () => api('/staff/flights').then(setUpcoming)
  useEffect(() => {
    api('/public/airports').then((a) => {
      setAirports(a)
      setForm((f) => ({ ...f, departure_airport: a[0]?.name ?? '', arrival_airport: a[1]?.name ?? a[0]?.name ?? '' }))
    })
    api('/staff/airplanes').then((p) => {
      setAirplanes(p)
      setForm((f) => ({ ...f, airplane_id: p[0]?.airplane_id ?? '' }))
    })
    refresh()
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setOk('')
    try {
      await api('/staff/flights', {
        method: 'POST',
        body: { ...form, base_price: Number(form.base_price), airplane_id: Number(form.airplane_id) },
      })
      setOk(`Flight ${form.flight_num} created.`)
      setForm({ ...FORM0, departure_airport: form.departure_airport, arrival_airport: form.arrival_airport, airplane_id: form.airplane_id })
      refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  const airportSelect = (key) => (
    <select value={form[key]} onChange={set(key)}>
      {airports.map((a) => <option key={a.name} value={a.name}>{a.name} ({a.city})</option>)}
    </select>
  )

  return (
    <>
      <h1>Create a flight</h1>
      <div className="card">
        <form onSubmit={submit}>
          <div className="grid2">
            <label>Flight number<input value={form.flight_num} onChange={set('flight_num')} maxLength={10} required /></label>
            <label>Airplane
              <select value={form.airplane_id} onChange={set('airplane_id')}>
                {airplanes.map((p) => <option key={p.airplane_id} value={p.airplane_id}>#{p.airplane_id}: {p.manufacturer}, {p.num_seats} seats</option>)}
              </select>
            </label>
            <label>Base price ($)<input type="number" min="0" step="0.01" value={form.base_price} onChange={set('base_price')} required /></label>
            <label>Departure airport{airportSelect('departure_airport')}</label>
            <label>Departure date & time<input type="datetime-local" value={form.departure_datetime} onChange={set('departure_datetime')} required /></label>
            <label>Arrival airport{airportSelect('arrival_airport')}</label>
            <label>Arrival date & time<input type="datetime-local" value={form.arrival_datetime} onChange={set('arrival_datetime')} required /></label>
          </div>
          <ErrorMsg error={error} />
          <OkMsg text={ok} />
          <button type="submit">Create flight</button>
        </form>
      </div>
      <h2>Your flights, next 30 days</h2>
      <div className="scroll"><FlightTable flights={upcoming} /></div>
    </>
  )
}
