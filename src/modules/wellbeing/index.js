// Mood & stress — a once-a-day 1–5 mood rating, a 1–5 stress/anxiety rating,
// and a short free-text note about the day.

export const MOOD_SCALE = [
  { value: 1, emoji: '😞', label: 'Very low' },
  { value: 2, emoji: '🙁', label: 'Low' },
  { value: 3, emoji: '😐', label: 'Okay' },
  { value: 4, emoji: '🙂', label: 'Good' },
  { value: 5, emoji: '😄', label: 'Great' },
]

// Higher = more stressed.
export const STRESS_SCALE = [
  { value: 1, emoji: '😌', label: 'Calm' },
  { value: 2, emoji: '🙂', label: 'Relaxed' },
  { value: 3, emoji: '😕', label: 'Tense' },
  { value: 4, emoji: '😟', label: 'Stressed' },
  { value: 5, emoji: '😫', label: 'Overwhelmed' },
]

export default {
  id: 'wellbeing',
  kind: 'metric',
  title: 'Mood & stress',
  icon: '🧠',
  color: '#2e7d5b',
  blurb: 'A daily mood and stress rating, plus a short note.',
  oncePerDay: true,

  initState() { return { records: [] } },
  loadState(saved) { return { records: saved?.records ?? [] } },

  fields: [
    { key: 'mood', label: 'Mood', type: 'rating', scale: MOOD_SCALE },
    { key: 'stress', label: 'Stress / anxiety', type: 'rating', scale: STRESS_SCALE },
    { key: 'note', label: 'Note', type: 'text', multiline: true, placeholder: 'Anything worth remembering about today…' },
  ],
}
