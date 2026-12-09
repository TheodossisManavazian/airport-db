import { useEffect, useState } from 'react'
import { api } from '../api'

// Dropdown of real cities and airports ("" = any), so a bad value can't be typed.
export default function AirportSelect({ value, onChange }) {
  const [airports, setAirports] = useState([])
  useEffect(() => {
    api('/public/airports').then(setAirports).catch(() => setAirports([]))
  }, [])
  const cities = [...new Set(airports.map((a) => a.city))].sort()
  return (
    <select value={value} onChange={onChange}>
      <option value="">Anywhere</option>
      <optgroup label="Cities">
        {cities.map((c) => (
          <option key={c} value={c}>{c} (all airports)</option>
        ))}
      </optgroup>
      <optgroup label="Airports">
        {airports.map((a) => (
          <option key={a.name} value={a.name}>{a.name} ({a.city})</option>
        ))}
      </optgroup>
    </select>
  )
}
