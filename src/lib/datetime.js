// Small date/time helpers shared across modules. All parsing treats bare
// yyyy-mm-dd as *local* time to avoid off-by-one-day surprises.

// "YYYY-MM-DDTHH:mm" in local time — for <input type="datetime-local">.
export function nowLocalInput() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// "YYYY-MM-DD" in local time.
export function todayLocalDate() {
  return nowLocalInput().slice(0, 10)
}

// The local date portion ("YYYY-MM-DD") of any stored timestamp.
export function dateOf(value) {
  return String(value || '').slice(0, 10)
}

export function parseLocalDate(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value || '')
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value)
}

// Friendly date + time from a datetime-local (or ISO) string.
export function formatDateTime(value) {
  if (!value) return '—'
  const d = new Date(value)
  if (isNaN(d)) return value
  return d.toLocaleString(undefined, {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  })
}

// Friendly date-only.
export function formatDate(value) {
  if (!value) return '—'
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value)
  if (isNaN(d)) return value
  return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })
}

export function newId() {
  return crypto.randomUUID()
}
