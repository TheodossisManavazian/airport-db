import { useEffect, useState } from 'react'
import { api } from '../api'

// Dropdown of real airports ("" = any), so a bad airport can't be typed.
export default function AirportSelect({ value, onChange }) {
  const [airports, setAirports] = useState([])
  useEffect(() => {
    api('/public/airports').then(setAirports).catch(() => setAirports([]))
  }, [])
  return (
    <select value={value} onChange={onChange}>
      <option value="">Any airport</option>
      {airports.map((a) => (
        <option key={a.name} value={a.name}>{a.name} ({a.city})</option>
      ))}
    </select>
  )
}
