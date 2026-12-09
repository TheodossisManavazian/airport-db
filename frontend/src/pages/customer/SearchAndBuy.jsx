import { useState } from 'react'
import { api, fmtDateTime, money } from '../../api'
import FlightSearch from '../../components/FlightSearch'
import FlightStatus from '../../components/FlightStatus'
import { ErrorMsg, OkMsg } from '../../components/Msg'

const CARD0 = { card_type: 'credit', card_number: '', name_on_card: '', card_expiration: '' }

// Search (same component as the public page) plus a Buy button on each row.
export default function SearchAndBuy() {
  const [buying, setBuying] = useState(null) // flight being purchased
  const [card, setCard] = useState(CARD0)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const [version, setVersion] = useState(0) // bump to refresh prices/seats after a purchase

  const set = (k) => (e) => setCard({ ...card, [k]: e.target.value })

  const buy = async (e) => {
    e.preventDefault()
    setError(''); setOk('')
    try {
      const res = await api('/customer/tickets', {
        method: 'POST',
        body: {
          airline_name: buying.airline_name, flight_num: buying.flight_num,
          departure_datetime: buying.departure_datetime, ...card,
        },
      })
      setOk(`Purchased ticket #${res.ticket_id} for ${money(res.sold_price)}. Search again to see updated seats.`)
      setBuying(null)
      setCard(CARD0)
      setVersion((v) => v + 1)
    } catch (err) {
      setError(err.message)
    }
  }

  const actions = (f) => (
    <button disabled={f.status === 'canceled' || f.seats_left <= 0} onClick={() => { setBuying(f); setError(''); setOk('') }}>
      {f.seats_left <= 0 ? 'Sold out' : 'Buy'}
    </button>
  )

  return (
    <>
      <h1>Search & buy tickets</h1>
      <OkMsg text={ok} />
      {buying && (
        <div className="card">
          <h2>Buy {buying.airline_name} {buying.flight_num}: {buying.departure_airport} to {buying.arrival_airport}, {fmtDateTime(buying.departure_datetime)}</h2>
          <p>Price: <b>{money(buying.current_price)}</b> <span className="muted">(final price is set when you confirm; it rises 25% once 60% of seats are sold)</span></p>
          <form onSubmit={buy}>
            <div className="grid2">
              <label>Card type
                <select value={card.card_type} onChange={set('card_type')}>
                  <option value="credit">Credit</option>
                  <option value="debit">Debit</option>
                </select>
              </label>
              <label>Card number<input value={card.card_number} onChange={set('card_number')} inputMode="numeric" required /></label>
              <label>Name on card<input value={card.name_on_card} onChange={set('name_on_card')} required /></label>
              <label>Expiration date<input type="date" value={card.card_expiration} onChange={set('card_expiration')} required /></label>
            </div>
            <ErrorMsg error={error} />
            <div className="row" style={{ marginTop: 10 }}>
              <button type="submit">Confirm purchase</button>
              <button type="button" className="secondary" onClick={() => setBuying(null)}>Cancel</button>
            </div>
          </form>
        </div>
      )}
      {!buying && <ErrorMsg error={error} />}
      <FlightSearch key={version} actions={actions} actionsLabel="" />
      <FlightStatus />
    </>
  )
}
