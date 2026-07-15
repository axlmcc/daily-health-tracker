// Seizures — an event module ported from the seizure-tracker project. Brings
// its own detailed episode form, timeline card, and insights.

import SeizureForm from './SeizureForm.svelte'
import SeizureCard from './SeizureCard.svelte'
import SeizureInsights from './SeizureInsights.svelte'
import { formatDuration } from './model.js'
import { formatDateTime } from '../../lib/datetime.js'

export default {
  id: 'seizure',
  kind: 'event',
  title: 'Seizures',
  icon: '⚡',
  color: '#d98a2b',
  blurb: 'Detailed seizure episodes — duration, awareness, symptoms, triggers.',

  initState() { return { records: [] } },
  loadState(saved) { return { records: saved?.records ?? [] } },

  quickAdd() {
    return [{ label: '⚡ Seizure', href: '#/seizure/new', primary: true }]
  },
  routes: { seizure: SeizureForm },

  timeline(state) {
    return (state?.records || []).map((e) => ({ id: e.id, when: e.occurredAt, data: e }))
  },
  Card: SeizureCard,
  Insights: SeizureInsights,

  exportTables(state) {
    const episodes = [...(state?.records || [])].sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt))
    const headers = [
      'Date & time', 'Duration', 'Awareness', 'Severity (1-5)', 'During episode',
      'Warning signs (before)', 'After (recovery)', 'Possible triggers', 'Other symptoms',
      'Activity before', 'Witnessed by', 'Injury?', 'Notes',
    ]
    const rows = episodes.map((e) => [
      formatDateTime(e.occurredAt),
      formatDuration(e.durationSeconds),
      e.awareness || '',
      e.severity ? String(e.severity) : '',
      e.during.join('; '),
      e.before.join('; '),
      e.after.join('; '),
      e.triggers.join('; '),
      e.customSymptoms.join('; '),
      e.activityBefore || '',
      e.witnessedBy || '',
      e.injury ? `Yes${e.injuryNote ? ' — ' + e.injuryNote : ''}` : 'No',
      e.notes || '',
    ])
    return [{ title: 'Seizures', headers, rows }]
  },
}
