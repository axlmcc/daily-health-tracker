// Blood sugar — a glucose reading (mg/dL) with a context tag. Designed for
// several readings a day (fasting, around meals, bedtime), so it is not
// once-per-day: each check-in save adds a new reading.

export const CONTEXTS = ['Fasting', 'Before meal', 'After meal', 'Bedtime', 'Random']

export default {
  id: 'bloodSugar',
  kind: 'metric',
  title: 'Blood sugar',
  icon: '🩸',
  color: '#8e44ad',
  blurb: 'Glucose readings (mg/dL) tagged fasting / before-meal / after-meal / bedtime.',
  oncePerDay: false,

  initState() { return { records: [] } },
  loadState(saved) { return { records: saved?.records ?? [] } },

  fields: [
    { key: 'value', label: 'Blood sugar', type: 'number', unit: 'mg/dL', min: '0', placeholder: 'e.g. 110' },
    { key: 'context', label: 'When', type: 'tag', options: CONTEXTS, default: 'Fasting' },
  ],

  summary(rec) {
    if (rec.value == null || rec.value === '') return rec.context || ''
    return `${rec.value} mg/dL${rec.context ? ' · ' + rec.context : ''}`
  },
}
