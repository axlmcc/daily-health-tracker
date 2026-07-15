// Blood pressure — systolic / diastolic / pulse, with a friendly reference
// category. Can be logged more than once a day (morning vs evening reading).

// Rough grouping based on widely-published adult BP ranges (e.g. AHA). This is
// only a label to help eyeball trends — NOT a diagnosis. The higher of the
// systolic / diastolic categories wins, matching how BP is usually read.
export function bpCategory(systolic, diastolic) {
  const s = Number(systolic)
  const d = Number(diastolic)
  if (!Number.isFinite(s) || !Number.isFinite(d) || s <= 0 || d <= 0) return null
  if (s > 180 || d > 120) return { label: 'Crisis', tone: 'danger' }
  if (s >= 140 || d >= 90) return { label: 'High (stage 2)', tone: 'danger' }
  if (s >= 130 || d >= 80) return { label: 'High (stage 1)', tone: 'warn' }
  if (s >= 120) return { label: 'Elevated', tone: 'warn' }
  return { label: 'Normal', tone: 'ok' }
}

export default {
  id: 'bloodPressure',
  kind: 'metric',
  title: 'Blood pressure',
  icon: '🩺',
  color: '#b3453b',
  blurb: 'Systolic / diastolic / pulse, with a reference-range label.',
  oncePerDay: false,

  initState() { return { records: [] } },
  loadState(saved) { return { records: saved?.records ?? [] } },

  fields: [
    { key: 'systolic', label: 'Systolic', type: 'number', unit: 'mmHg', min: '0', placeholder: 'e.g. 120' },
    { key: 'diastolic', label: 'Diastolic', type: 'number', unit: 'mmHg', min: '0', placeholder: 'e.g. 80' },
    { key: 'pulse', label: 'Pulse', type: 'number', unit: 'bpm', min: '0', placeholder: 'optional', trend: false },
  ],

  // Custom one-liner: "120/80 mmHg · 68 bpm · Normal".
  summary(rec) {
    if (rec.systolic == null && rec.diastolic == null) return ''
    const bp = `${rec.systolic ?? '?'}/${rec.diastolic ?? '?'} mmHg`
    const pulse = rec.pulse ? ` · ${rec.pulse} bpm` : ''
    const cat = bpCategory(rec.systolic, rec.diastolic)
    return `${bp}${pulse}${cat ? ' · ' + cat.label : ''}`
  },
  category: bpCategory,
}
