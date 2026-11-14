import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth'
import { ErrorMsg, OkMsg } from '../components/Msg'

export default function Login() {
  const { session, goodbye, login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('customer')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  if (session) return <Navigate to={`/${session.role}`} replace />

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const data = await login(role, username, password)
      navigate(`/${data.role}`)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: '0 auto' }}>
      <h1>Log in</h1>
      <OkMsg text={goodbye ? 'You have been logged out. Goodbye!' : ''} />
      <div className="tabs">
        <button type="button" className={role === 'customer' ? 'on' : ''} onClick={() => setRole('customer')}>Customer</button>
        <button type="button" className={role === 'staff' ? 'on' : ''} onClick={() => setRole('staff')}>Airline staff</button>
      </div>
      <form className="grid2" style={{ gridTemplateColumns: '1fr' }} onSubmit={submit}>
        <label>{role === 'customer' ? 'Email' : 'Username'}
          <input value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <ErrorMsg error={error} />
        <button type="submit">Log in</button>
      </form>
    </div>
  )
}
