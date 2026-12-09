import { useEffect, useState } from 'react'
import { api, fmtDateTime } from '../../api'
import { ErrorMsg } from '../../components/Msg'

export default function Ratings() {
  const [flights, setFlights] = useState(null)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('') // flight number, narrows the list in the browser
  const shown = flights?.filter((f) => f.flight_num.toLowerCase().includes(search.trim().toLowerCase()))
  useEffect(() => {
    api('/staff/ratings').then(setFlights).catch((e) => setError(e.message))
  }, [])

  return (
    <>
      <h1>Flight ratings</h1>
      <ErrorMsg error={error} />
      <label style={{ maxWidth: 260, marginBottom: 10 }}>Search by flight number
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. 201" />
      </label>
      {flights && flights.length === 0 && <p className="muted">No ratings yet.</p>}
      {flights && flights.length > 0 && shown.length === 0 && <p className="muted">No flights found.</p>}
      {shown?.map((f) => (
        <div className="card" key={f.flight_num + f.departure_datetime}>
          <h2>
            Flight {f.flight_num}, {fmtDateTime(f.departure_datetime)}: {f.avg_rating.toFixed(2)} / 5
            <span className="muted"> ({f.num_ratings} rating{f.num_ratings === 1 ? '' : 's'})</span>
          </h2>
          <table className="ratings-table">
            <thead><tr><th>Customer</th><th>Rating</th><th>Comment</th></tr></thead>
            <tbody>
              {f.ratings.map((r, i) => <tr key={i}><td>{r.name}</td><td>{r.rating}</td><td>{r.comment}</td></tr>)}
            </tbody>
          </table>
        </div>
      ))}
    </>
  )
}
