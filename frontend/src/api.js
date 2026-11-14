// Thin fetch wrapper. All calls go to /api/* with the session cookie.
export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

// Turn FastAPI/Pydantic validation text into something a user can read.
function friendlyMsg(msg) {
  return msg
    .replace(/^Value error, /, '')
    .replace(/^String should match pattern.*/, 'has an invalid format')
    .replace(/^Field required/, 'is required')
    .replace(/^Input should be a valid (date|datetime).*/, 'is not a valid $1')
    .replace(/^Input should be a valid (integer|number).*/, 'must be a number')
    .replace(/^String should have at least (\d+) character.*/, 'is required')
    .replace(/^Input should be (greater|less) than( or equal to)? (\S+)/, (m, dir, eq, n) => `must be ${dir === 'greater' ? 'at least' : 'at most'} ${n}`)
}

// FastAPI sends either {detail: "text"} or {detail: [{loc, msg}, ...]} for validation errors.
function readableDetail(detail) {
  if (!detail) return 'Something went wrong.'
  if (typeof detail === 'string') return detail
  if (Array.isArray(detail)) {
    return detail
      .map((d) => {
        const field = (d.loc || []).slice(1).join(' ').replace(/_/g, ' ')
        const msg = friendlyMsg(d.msg)
        return field ? `${field[0].toUpperCase()}${field.slice(1)} ${msg}` : msg
      })
      .join('; ')
  }
  return 'Something went wrong.'
}

export async function api(path, { method = 'GET', body, params } = {}) {
  let url = '/api' + path
  if (params) {
    const clean = Object.entries(params).filter(([, v]) => v !== '' && v != null)
    if (clean.length) url += '?' + new URLSearchParams(clean).toString()
  }
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined,
    credentials: 'same-origin',
  })
  let data = null
  try {
    data = await res.json()
  } catch {
    /* empty body */
  }
  if (!res.ok) throw new ApiError(res.status, readableDetail(data?.detail))
  return data
}

export const fmtDateTime = (s) => (s ? s.replace('T', ' ').slice(0, 16) : '')
export const fmtDate = (s) => (s ? s.slice(0, 10) : '')
export const money = (n) => (n == null ? '' : `$${Number(n).toFixed(2)}`)
