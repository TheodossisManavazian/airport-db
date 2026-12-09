import { Link } from 'react-router-dom'
import { useAuth } from '../auth'
import FlightSearch from '../components/FlightSearch'
import FlightStatus from '../components/FlightStatus'

// Public info: anyone, logged in or not, can search flights and check status.
export default function Home() {
  const { session } = useAuth()
  return (
    <>
      <h1>Find your flight</h1>
      {!session && (
        <p className="muted">
          <Link to="/login">Log in</Link> or <Link to="/register">register</Link> to buy tickets.
        </p>
      )}
      <FlightSearch />
      <FlightStatus />
    </>
  )
}
