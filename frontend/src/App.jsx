import { Navigate, Route, Routes } from 'react-router-dom'
import { RequireRole, useAuth } from './auth'
import Nav from './components/Nav'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import MyFlights from './pages/customer/MyFlights'
import SearchAndBuy from './pages/customer/SearchAndBuy'
import Spending from './pages/customer/Spending'
import StaffFlights from './pages/staff/Flights'
import CreateFlight from './pages/staff/CreateFlight'
import Airplanes from './pages/staff/Airplanes'
import Airports from './pages/staff/Airports'
import Ratings from './pages/staff/Ratings'
import Customers from './pages/staff/Customers'
import Reports from './pages/staff/Reports'

export default function App() {
  const { session } = useAuth()
  const customer = (el) => <RequireRole role="customer">{el}</RequireRole>
  const staff = (el) => <RequireRole role="staff">{el}</RequireRole>
  return (
    <>
      <Nav />
      <main>
        <Routes>
          {/* public */}
          <Route path="/" element={session?.role === 'customer' ? <Navigate to="/customer" replace /> : <Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* customer */}
          <Route path="/customer" element={customer(<MyFlights />)} />
          <Route path="/customer/search" element={customer(<SearchAndBuy />)} />
          <Route path="/customer/spending" element={customer(<Spending />)} />

          {/* staff */}
          <Route path="/staff" element={staff(<StaffFlights />)} />
          <Route path="/staff/create-flight" element={staff(<CreateFlight />)} />
          <Route path="/staff/airplanes" element={staff(<Airplanes />)} />
          <Route path="/staff/airports" element={staff(<Airports />)} />
          <Route path="/staff/ratings" element={staff(<Ratings />)} />
          <Route path="/staff/customers" element={staff(<Customers />)} />
          <Route path="/staff/reports" element={staff(<Reports />)} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}
