import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { ErrorMsg, OkMsg } from '../components/Msg'

const CUSTOMER0 = {
  email: '', password: '', name: '', building_num: '', street: '', city: '', state: '',
  phone_num: '', passport_num: '', passport_exp: '', passport_country: '', dob: '',
}
const STAFF0 = {
  username: '', password: '', first_name: '', last_name: '', dob: '', email: '', phones: '', airline_name: '',
}

export default function Register() {
  const [role, setRole] = useState('customer')
  const [customer, setCustomer] = useState(CUSTOMER0)
  const [staff, setStaff] = useState(STAFF0)
  const [airlines, setAirlines] = useState([])
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    api('/public/airlines').then((a) => {
      setAirlines(a)
      setStaff((s) => ({ ...s, airline_name: s.airline_name || a[0] || '' }))
    })
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      if (role === 'customer') {
        await api('/auth/register/customer', { method: 'POST', body: customer })
      } else {
        const { phones, ...rest } = staff
        const phone_nums = phones.split(',').map((p) => p.trim()).filter(Boolean)
        await api('/auth/register/staff', { method: 'POST', body: { ...rest, phone_nums } })
      }
      setDone(true)
    } catch (err) {
      setError(err.message)
    }
  }

  if (done) {
    return (
      <div className="card">
        <OkMsg text="Account created." />
        <Link to="/login">Go to login</Link>
      </div>
    )
  }

  const field = (obj, setObj, key, label, type = 'text') => (
    <label key={key}>{label}
      <input type={type} value={obj[key]} onChange={(e) => setObj({ ...obj, [key]: e.target.value })} required={key !== 'phones'} />
    </label>
  )

  return (
    <div className="card">
      <h1>Register</h1>
      <div className="tabs">
        <button type="button" className={role === 'customer' ? 'on' : ''} onClick={() => setRole('customer')}>Customer</button>
        <button type="button" className={role === 'staff' ? 'on' : ''} onClick={() => setRole('staff')}>Airline staff</button>
      </div>
      <form onSubmit={submit}>
        {role === 'customer' ? (
          <div className="grid2">
            {field(customer, setCustomer, 'name', 'Full name')}
            {field(customer, setCustomer, 'email', 'Email (your username)')}
            {field(customer, setCustomer, 'password', 'Password', 'password')}
            {field(customer, setCustomer, 'dob', 'Date of birth', 'date')}
            {field(customer, setCustomer, 'phone_num', 'Phone number')}
            {field(customer, setCustomer, 'building_num', 'Building number')}
            {field(customer, setCustomer, 'street', 'Street')}
            {field(customer, setCustomer, 'city', 'City')}
            {field(customer, setCustomer, 'state', 'State')}
            {field(customer, setCustomer, 'passport_num', 'Passport number')}
            {field(customer, setCustomer, 'passport_exp', 'Passport expiration', 'date')}
            {field(customer, setCustomer, 'passport_country', 'Passport country')}
          </div>
        ) : (
          <div className="grid2">
            {field(staff, setStaff, 'username', 'Username')}
            {field(staff, setStaff, 'password', 'Password', 'password')}
            {field(staff, setStaff, 'first_name', 'First name')}
            {field(staff, setStaff, 'last_name', 'Last name')}
            {field(staff, setStaff, 'dob', 'Date of birth', 'date')}
            {field(staff, setStaff, 'email', 'Email')}
            {field(staff, setStaff, 'phones', 'Phone numbers (comma separated)')}
            <label>Airline
              <select value={staff.airline_name} onChange={(e) => setStaff({ ...staff, airline_name: e.target.value })}>
                {airlines.map((a) => <option key={a}>{a}</option>)}
              </select>
            </label>
          </div>
        )}
        <ErrorMsg error={error} />
        <button type="submit">Create account</button>
      </form>
    </div>
  )
}
