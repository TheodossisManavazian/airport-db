import { useEffect, useState } from 'react'
import { api } from '../../api'
import { ErrorMsg, OkMsg } from '../../components/Msg'

const FORM0 = { airplane_id: '', num_seats: '', manufacturer: '', age: '' }

export default function Airplanes() {
  const [form, setForm] = useState(FORM0)
  const [airplanes, setAirplanes] = useState([])
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  useEffect(() => { api('/staff/airplanes').then(setAirplanes) }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setOk('')
    try {
      const fleet = await api('/staff/airplanes', {
        method: 'POST',
        body: { ...form, airplane_id: Number(form.airplane_id), num_seats: Number(form.num_seats), age: Number(form.age) },
      })
      setAirplanes(fleet)
      setOk(`Airplane #${form.airplane_id} added.`)
      setForm(FORM0)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <h1>Airplanes</h1>
      <div className="card">
        <h2>Add an airplane</h2>
        <form onSubmit={submit}>
          <div className="grid2">
            <label>Airplane ID<input type="number" min="1" value={form.airplane_id} onChange={set('airplane_id')} required /></label>
            <label>Number of seats<input type="number" min="1" value={form.num_seats} onChange={set('num_seats')} required /></label>
            <label>Manufacturer<input value={form.manufacturer} onChange={set('manufacturer')} required /></label>
            <label>Age (years)<input type="number" min="0" value={form.age} onChange={set('age')} required /></label>
          </div>
          <ErrorMsg error={error} />
          <OkMsg text={ok} />
          <button type="submit">Add airplane</button>
        </form>
      </div>
      <h2>Your airline's airplanes</h2>
      <table>
        <thead><tr><th>ID</th><th>Seats</th><th>Manufacturer</th><th>Age</th></tr></thead>
        <tbody>{airplanes.map((a) => <tr key={a.airplane_id}><td>{a.airplane_id}</td><td>{a.num_seats}</td><td>{a.manufacturer}</td><td>{a.age}</td></tr>)}</tbody>
      </table>
    </>
  )
}
