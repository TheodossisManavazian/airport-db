// Tiny bar chart, no library: one bar per row, scaled to the largest value.
export default function BarChart({ rows, labelKey, valueKey, format = (v) => v }) {
  const max = Math.max(1, ...rows.map((r) => Number(r[valueKey])))
  return (
    <div className="bars">
      {rows.map((r) => (
        <div className="bar-row" key={r[labelKey]}>
          <span className="bar-label">{r[labelKey]}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(Number(r[valueKey]) / max) * 100}%` }} />
          </div>
          <span className="bar-value">{format(r[valueKey])}</span>
        </div>
      ))}
    </div>
  )
}
