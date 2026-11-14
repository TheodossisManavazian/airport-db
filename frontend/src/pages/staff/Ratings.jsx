import { useEffect, useState } from 'react'
import { api, fmtDateTime } from '../../api'
import { ErrorMsg } from '../../components/Msg'

export default function Ratings() {
  const [flights, setFlights] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api('/staff/ratings').then(setFlights).catch((e) => setError(e.message))
  }, [])

  return (
    <>
      <h1>Flight ratings</h1>
      <ErrorMsg error={error} />
      {flights && flights.length === 0 && <p className="muted">No ratings yet.</p>}
      {flights?.map((f) => (
        <div className="card" key={f.flight_num + f.departure_datetime}>
          <h2>
            Flight {f.flight_num}, {fmtDateTime(f.departure_datetime)}: average {f.avg_rating.toFixed(2)} / 5
            <span className="muted"> ({f.num_ratings} rating{f.num_ratings === 1 ? '' : 's'})</span>
          </h2>
          <table>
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
