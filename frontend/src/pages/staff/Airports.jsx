import { useEffect, useState } from 'react'
import { api } from '../../api'
import { ErrorMsg, OkMsg } from '../../components/Msg'

const FORM0 = { name: '', city: '', country: '', airport_type: 'both' }

export default function Airports() {
  const [form, setForm] = useState(FORM0)
  const [airports, setAirports] = useState([])
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })
  const load = () => api('/public/airports').then(setAirports)
  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError(''); setOk('')
    try {
      await api('/staff/airports', { method: 'POST', body: form })
      setOk(`Airport ${form.name} added.`)
      setForm(FORM0)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <>
      <h1>Airports</h1>
      <div className="card">
        <h2>Add an airport</h2>
        <form onSubmit={submit}>
          <div className="grid2">
            <label>Name / code<input value={form.name} onChange={set('name')} required /></label>
            <label>City<input value={form.city} onChange={set('city')} required /></label>
            <label>Country<input value={form.country} onChange={set('country')} required /></label>
            <label>Type
              <select value={form.airport_type} onChange={set('airport_type')}>
                <option value="domestic">domestic</option>
                <option value="international">international</option>
                <option value="both">both</option>
              </select>
            </label>
          </div>
          <ErrorMsg error={error} />
          <OkMsg text={ok} />
          <button type="submit">Add airport</button>
        </form>
      </div>
      <h2>All airports</h2>
      <table>
        <thead><tr><th>Name</th><th>City</th><th>Country</th><th>Type</th></tr></thead>
        <tbody>{airports.map((a) => <tr key={a.name}><td>{a.name}</td><td>{a.city}</td><td>{a.country}</td><td>{a.airport_type}</td></tr>)}</tbody>
      </table>
    </>
  )
}
