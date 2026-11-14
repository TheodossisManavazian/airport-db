import { useEffect, useState } from 'react'
import { api, fmtDate, money } from '../../api'
import BarChart from '../../components/BarChart'
import { ErrorMsg } from '../../components/Msg'

export default function Spending() {
  const [range, setRange] = useState({ start: '', end: '' })
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  const load = async (params) => {
    setError('')
    try {
      setData(await api('/customer/spending', { params }))
    } catch (err) {
      setError(err.message)
    }
  }
  useEffect(() => { load({}) }, [])

  const custom = range.start && range.end
  return (
    <>
      <h1>Track my spending</h1>
      <div className="card">
        <form className="row" onSubmit={(e) => { e.preventDefault(); load(range) }}>
          <label>From<input type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} /></label>
          <label>To<input type="date" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} /></label>
          <button type="submit">Show range</button>
          <button type="button" className="secondary" onClick={() => { setRange({ start: '', end: '' }); load({}) }}>Default view</button>
        </form>
      </div>
      <ErrorMsg error={error} />
      {data && (
        <div className="card">
          <div className="stats">
            <div className="stat">
              <b>{money(data.total)}</b>
              {custom ? `Spent ${fmtDate(data.total_period.start)} to ${fmtDate(data.total_period.end)}` : 'Spent in the past year'}
            </div>
          </div>
          <h2>{custom ? 'Month by month' : 'Last 6 months'}</h2>
          <BarChart rows={data.monthly} labelKey="month" valueKey="total" format={money} />
          <table style={{ marginTop: 14, maxWidth: 360 }}>
            <thead><tr><th>Month</th><th>Spent</th></tr></thead>
            <tbody>{data.monthly.map((m) => <tr key={m.month}><td>{m.month}</td><td>{money(m.total)}</td></tr>)}</tbody>
          </table>
        </div>
      )}
    </>
  )
}
