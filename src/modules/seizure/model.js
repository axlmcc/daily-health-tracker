// Seizure episode vocabulary and factory. Tuned for absence-type and
// focal-aware-impaired ("checking out") seizures, but every checklist supports
// free-text custom entries, so nothing here is a hard limit.

import { newId, nowLocalInput } from '../../lib/datetime.js'

export const DURING_SYMPTOMS = [
  'Blank stare / "checked out"',
  'Unresponsive to voice or touch',
  'Stopped mid-activity / froze',
  'Eyelid fluttering or rapid blinking',
  'Eyes rolled or drifted up / to the side',
  'Lip smacking, chewing, or swallowing',
  'Hand movements (picking, fumbling, rubbing)',
  'Mumbling or random speech',
  'Slight head nodding or dropping',
  'Brief body stiffening or twitching',
  'No memory of the episode',
]

export const BEFORE_SYMPTOMS = [
  'No warning at all',
  'Déjà vu or a strange familiar feeling',
  'Dizziness or lightheadedness',
  'Visual changes (spots, blurring)',
  'Nausea or a rising stomach feeling',
  'Sudden fear or anxiety',
  'Unusual smell or taste',
  'Tingling or numbness',
]

export const AFTER_SYMPTOMS = [
  'Back to normal quickly',
  'Confusion',
  'Tiredness / needing to sleep',
  'Headache',
  'Trouble speaking or finding words',
  'Emotional (tearful, irritable)',
  'Muscle soreness',
]

export const TRIGGERS = [
  'Poor or little sleep',
  'Stress or anxiety',
  'Missed medication',
  'Skipped meal / hunger',
  'Illness or fever',
  'Flashing or flickering lights',
  'Menstruation / hormonal',
  'Alcohol',
  'Caffeine',
  'Dehydration',
  'Overheating',
  'Long screen time',
]

export const AWARENESS_LEVELS = [
  'Fully aware throughout',
  'Partly aware',
  'Not aware / no memory',
  'Unsure',
]

export const DURATION_PRESETS = [
  { label: '<10s', seconds: 5 },
  { label: '10s', seconds: 10 },
  { label: '30s', seconds: 30 },
  { label: '1 min', seconds: 60 },
  { label: '2 min', seconds: 120 },
  { label: '5 min', seconds: 300 },
]

export function createEpisode(overrides = {}) {
  return {
    id: newId(),
    occurredAt: nowLocalInput(),
    durationSeconds: null,
    awareness: '',
    severity: 0, // 0 = not set, 1 (mild) .. 5 (severe)
    during: [],
    before: [],
    after: [],
    triggers: [],
    customSymptoms: [],
    activityBefore: '',
    witnessedBy: '',
    injury: false,
    injuryNote: '',
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

export function formatDuration(seconds) {
  if (seconds == null || seconds === '') return '—'
  const s = Number(seconds)
  if (!Number.isFinite(s)) return '—'
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  const rem = s % 60
  return rem ? `${m}m ${rem}s` : `${m}m`
}
