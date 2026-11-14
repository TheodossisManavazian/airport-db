import { fmtDateTime, money } from '../api'

// Generic flight list. Optional columns appear only if the data has them.
// `actions(flight)` renders the last column (buttons / forms).
export default function FlightTable({ flights, actions, actionsLabel = '' }) {
  if (!flights) return null
  if (flights.length === 0) return <p className="muted">No flights found.</p>
  const f0 = flights[0]
  const hasPrice = f0.current_price != null
  const hasSold = f0.sold_price != null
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
          {hasPrice && <th>Seats left</th>}
          {hasSold && <th>Paid</th>}
          {actions && <th>{actionsLabel}</th>}
        </tr>
      </thead>
      <tbody>
        {flights.map((f) => (
          <tr key={`${f.ticket_id ?? ''}${f.airline_name}${f.flight_num}${f.departure_datetime}`}>
            {f.ticket_id != null && <td>#{f.ticket_id}</td>}
            <td>{f.airline_name}</td>
            <td>{f.flight_num}</td>
            <td>
              {f.departure_airport} <span className="muted">{f.departure_city}</span>
            </td>
            <td>
              {f.arrival_airport} <span className="muted">{f.arrival_city}</span>
            </td>
            <td>{fmtDateTime(f.departure_datetime)}</td>
            <td>{fmtDateTime(f.arrival_datetime)}</td>
            <td>
              <span className={`status ${f.status}`}>{f.status}</span>
            </td>
            {hasPrice && <td>{money(f.current_price)}</td>}
            {hasPrice && <td>{f.seats_left}</td>}
            {hasSold && <td>{money(f.sold_price)}</td>}
            {actions && <td>{actions(f)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
