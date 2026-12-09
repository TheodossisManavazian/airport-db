import { Fragment } from 'react'
import { fmtDateTime, money } from '../api'

// How full a flight is. Turns orange at 60% (where the +25% surge price starts).
function SeatBar({ sold, total }) {
  const pct = total ? Math.round((sold * 100) / total) : 0
  return (
    <div className="seatbar" title={`${sold} of ${total} seats sold`}>
      <div className="seatbar-track"><div className={`seatbar-fill${pct >= 60 ? ' hot' : ''}`} style={{ width: `${pct}%` }} /></div>
      <span>{total - sold} left</span>
    </div>
  )
}

// Generic flight list. Optional columns appear only if the data has them.
// `actions(flight)` renders the last column (buttons).
// `detail(flight)`, if it returns something, shows it in a full-width row under that flight.
export default function FlightTable({ flights, actions, actionsLabel = '', detail }) {
  if (!flights) return null
  if (flights.length === 0) return <p className="muted">No flights found.</p>
  const f0 = flights[0]
  const hasPrice = f0.current_price != null
  const hasSold = f0.sold_price != null
  const hasSeats = f0.num_seats != null && f0.seats_sold != null
  // ticket, 7 always-present columns, then the optional ones
  const columns = 7 + [f0.ticket_id != null, hasPrice, hasSeats, hasSold, actions].filter(Boolean).length
  return (
    <table>
      <thead>
        <tr>
          {f0.ticket_id != null && <th>Ticket</th>}
          <th>Airline</th>
          <th>Flight</th>
          <th>From</th>
          <th>To</th>
          <th>Departs</th>
          <th>Arrives</th>
          <th>Status</th>
          {hasPrice && <th>Price</th>}
          {hasSeats && <th>Seats</th>}
          {hasSold && <th>Paid</th>}
          {actions && <th>{actionsLabel}</th>}
        </tr>
      </thead>
      <tbody>
        {flights.map((f) => {
          const extra = detail?.(f)
          return (
          <Fragment key={`${f.ticket_id ?? ''}${f.airline_name}${f.flight_num}${f.departure_datetime}`}>
          <tr>
            {f.ticket_id != null && <td>#{f.ticket_id}</td>}
            <td className="nowrap">{f.airline_name}</td>
            <td>{f.flight_num}</td>
            <td>
              {f.departure_airport} <span className="muted">{f.departure_city}</span>
            </td>
            <td>
              {f.arrival_airport} <span className="muted">{f.arrival_city}</span>
            </td>
            <td className="nowrap">{fmtDateTime(f.departure_datetime)}</td>
            <td className="nowrap">{fmtDateTime(f.arrival_datetime)}</td>
            <td>
              <span className={`status ${f.status}`}>{f.status}</span>
            </td>
            {hasPrice && <td>{money(f.current_price)}</td>}
            {hasSeats && <td><SeatBar sold={f.seats_sold} total={f.num_seats} /></td>}
            {hasSold && <td>{money(f.sold_price)}</td>}
            {actions && <td>{actions(f)}</td>}
          </tr>
          {extra && <tr><td colSpan={columns}>{extra}</td></tr>}
          </Fragment>
          )
        })}
      </tbody>
    </table>
  )
}
