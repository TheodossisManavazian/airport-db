export function ErrorMsg({ error }) {
  if (!error) return null
  return <p className="msg error">{error}</p>
}

export function OkMsg({ text }) {
  if (!text) return null
  return <p className="msg ok">{text}</p>
}
