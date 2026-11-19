import { useEffect, useState } from 'react'
import { api, fmtDate, money } from '../../api'
import BarChart from '../../components/BarChart'
import { ErrorMsg } from '../../components/Msg'

export default function Reports() {
  const [range, setRange] = useState({ start: '', end: '' })
  const [report, setReport] = useState(null)
  const [revenue, setRevenue] = useState(null)
  const [error, setError] = useState('')

  const load = async (params) => {
    setError('')
    try {
      setReport(await api('/staff/reports/sales', { params }))
    } catch (err) {
      setError(err.message)
    }
  }
  useEffect(() => {
    load({})
    api('/staff/reports/revenue').then(setRevenue).catch((e) => setError(e.message))
  }, [])

  // quick ranges, computed in the browser and sent as plain dates
  const quick = (days) => {
    const end = new Date()
    const start = new Date(Date.now() - days * 86400000)
    const r = { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) }
    setRange(r)
    load(r)
  }

  return (
    <>
      <h1>Reports</h1>
      <ErrorMsg error={error} />
      {revenue && (
        <div className="stats">
          <div className="stat"><b>{money(revenue.last_month.revenue)}</b>Revenue, past 30 days ({revenue.last_month.tickets_sold} tickets)</div>
          <div className="stat"><b>{money(revenue.last_year.revenue)}</b>Revenue, past year ({revenue.last_year.tickets_sold} tickets)</div>
        </div>
      )}
      <div className="card">
        <h2>Tickets sold</h2>
        <form className="row" onSubmit={(e) => { e.preventDefault(); load(range) }}>
          <label>From<input type="date" value={range.start} onChange={(e) => setRange({ ...range, start: e.target.value })} required /></label>
          <label>To<input type="date" value={range.end} onChange={(e) => setRange({ ...range, end: e.target.value })} required /></label>
          <button type="submit">Show range</button>
          <button type="button" className="secondary" onClick={() => quick(30)}>Last month</button>
          <button type="button" className="secondary" onClick={() => quick(365)}>Last year</button>
        </form>
        {report && (
          <>
            <div className="stats" style={{ marginTop: 14 }}>
              <div className="stat"><b>{report.tickets_sold}</b>Tickets sold, {fmtDate(report.period.start)} to {fmtDate(report.period.end)}</div>
              <div className="stat"><b>{money(report.revenue)}</b>Revenue in this range</div>
            </div>
            <h2>Top destinations</h2>
            {report.top_destinations.length === 0 ? <p className="muted">No tickets sold in this range.</p> : (
              <BarChart rows={report.top_destinations.map((d) => ({ ...d, label: `${d.airport} (${d.city})` }))} labelKey="label" valueKey="tickets" />
            )}
            <h2>Tickets sold per month</h2>
            <BarChart rows={report.monthly} labelKey="month" valueKey="tickets_sold" />
            <table style={{ marginTop: 14, maxWidth: 460 }}>
              <thead><tr><th>Month</th><th>Tickets sold</th><th>Revenue</th></tr></thead>
              <tbody>{report.monthly.map((m) => <tr key={m.month}><td>{m.month}</td><td>{m.tickets_sold}</td><td>{money(m.revenue)}</td></tr>)}</tbody>
            </table>
          </>
        )}
      </div>
    </>
  )
}
