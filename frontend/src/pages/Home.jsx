import { Link } from 'react-router-dom'
import FlightSearch from '../components/FlightSearch'
import FlightStatus from '../components/FlightStatus'

// Public home: anyone can search flights and check status.
export default function Home() {
  return (
    <>
      <h1>Find your flight</h1>
      <p className="muted">
        <Link to="/login">Log in</Link> or <Link to="/register">register</Link> to buy tickets.
      </p>
      <FlightSearch />
      <FlightStatus />
    </>
  )
}
