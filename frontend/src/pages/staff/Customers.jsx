import { useEffect, useState } from 'react'
import { api } from '../../api'
import FlightTable from '../../components/FlightTable'
import { ErrorMsg } from '../../components/Msg'

export default function Customers() {
  const [data, setData] = useState(null)
  const [email, setEmail] = useState('')
  const [flights, setFlights] = useState(null)
  const [shown, setShown] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    api('/staff/frequent-customers').then(setData).catch((e) => setError(e.message))
  }, [])

  const lookup = async (who) => {
    setError('')
    try {
      setFlights(await api('/staff/customer-flights', { params: { customer_email: who } }))
      setShown(who)
    } catch (err) {
      setError(err.message)
    }
  }

  const topEmails = new Set(data?.most_frequent.map((c) => c.email))
  return (
    <>
      <h1>Customers</h1>
      <ErrorMsg error={error} />
      <div className="card">
        <h2>Most frequent customers (past year)</h2>
        {data && data.ranking.length === 0 && <p className="muted">No tickets sold in the past year.</p>}
        {data && data.ranking.length > 0 && (
          <table>
            <thead><tr><th>Customer</th><th>Email</th><th>Tickets</th><th></th></tr></thead>
            <tbody>
              {data.ranking.map((c) => (
                <tr key={c.email}>
                  <td>{c.name} {topEmails.has(c.email) && <b>(most frequent)</b>}</td>
                  <td>{c.email}</td><td>{c.tickets}</td>
                  <td><button className="secondary" onClick={() => { setEmail(c.email); lookup(c.email) }}>View flights</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div className="card">
        <h2>Flights a customer has taken on your airline</h2>
        <form className="row" onSubmit={(e) => { e.preventDefault(); lookup(email) }}>
          <label>Customer email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
          <button type="submit">Look up</button>
        </form>
        {flights && (
          <div className="scroll" style={{ marginTop: 12 }}>
            <p className="muted">Past flights taken by {shown}</p>
            <FlightTable flights={flights} />
          </div>
        )}
      </div>
    </>
  )
}
