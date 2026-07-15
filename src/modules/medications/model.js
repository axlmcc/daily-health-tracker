// Medication data model and factories.

import { newId, nowLocalInput, todayLocalDate } from '../../lib/datetime.js'

export { todayLocalDate }

// Common dosing schedules offered as autocomplete suggestions (free text still allowed).
export const MED_FREQUENCIES = [
  'Once daily',
  'Twice daily',
  'Three times daily',
  'Every morning',
  'Every night',
  'As needed',
]

// A medication in the regimen. This is the "list" that dose events reference.
export function createMedication(overrides = {}) {
  return {
    id: newId(),
    name: '',
    dose: '', // e.g. "50 mg"
    frequency: '', // free text, with MED_FREQUENCIES as suggestions
    startedAt: todayLocalDate(),
    active: true, // false = stopped taking it (kept for history)
    batchIds: [], // which time-of-day batches this med belongs to
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}

// A time-of-day group of medications (e.g. "Morning").
export const DEFAULT_BATCH_NAMES = ['Morning', 'Midday', 'Evening']

export function createBatch(overrides = {}) {
  return {
    id: newId(),
    name: '',
    order: 0,
    createdAt: new Date().toISOString(),
    ...overrides,
  }
}

// A logged "took (or skipped) a dose" event. Snapshots name/dose so the log
// stays accurate even if the medication is later edited or removed.
export function createMedEvent(overrides = {}) {
  return {
    id: newId(),
    medicationId: '',
    medicationName: '',
    dose: '',
    takenAt: nowLocalInput(),
    skipped: false, // true = a missed / skipped dose
    batchId: '', // set when logged as part of a batch
    batchName: '', // snapshot for display
    groupId: '', // shared by all doses logged together in one batch action
    notes: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides,
  }
}
