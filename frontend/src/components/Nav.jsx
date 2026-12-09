import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'

const LINKS = {
  customer: [
    ['/customer', 'My Flights', true],
    ['/customer/search', 'Search & Buy'],
    ['/customer/spending', 'Spending'],
  ],
  staff: [
    ['/staff', 'Flights', true],
    ['/staff/create-flight', 'Create Flight'],
    ['/staff/airplanes', 'Airplanes'],
    ['/staff/airports', 'Airports'],
    ['/staff/ratings', 'Ratings'],
    ['/staff/customers', 'Customers'],
    ['/staff/reports', 'Reports'],
  ],
}

// Each role only sees its own links.
export default function Nav() {
  const { session, logout } = useAuth()
  const navigate = useNavigate()
  const onLogout = async () => {
    await logout()
    navigate('/login')
  }
  const name = session?.role === 'customer' ? session.user.name : session?.user.first_name
  return (
    <nav>
      <span className="brand">Air Ticket Reservation</span>
      {/* customers get search and status on Search & Buy instead */}
      {session?.role !== 'customer' && <NavLink to="/" end>Home</NavLink>}
      {!session && (
        <>
          <NavLink to="/login">Login</NavLink>
          <NavLink to="/register">Register</NavLink>
        </>
      )}
      {session && LINKS[session.role].map(([to, label, end]) => (
        <NavLink key={to} to={to} end={end}>{label}</NavLink>
      ))}
      <span className="spacer" />
      {session && (
        <>
          <span>
            {name} ({session.role}
            {session.role === 'staff' ? `, ${session.user.airline_name}` : ''})
          </span>
          <button onClick={onLogout}>Logout</button>
        </>
      )}
    </nav>
  )
}
