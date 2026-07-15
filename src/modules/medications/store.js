// Medication-specific selectors and mutations over this module's slice of the
// database (db.modules.medications = { medications, batches, events }).

import { moduleState, newId } from '../../store.svelte.js'
import { createMedEvent } from './model.js'

const state = () => moduleState('medications')
const stamp = () => new Date().toISOString()

function upsert(list, item) {
  const i = list.findIndex((x) => x.id === item.id)
  item.updatedAt = stamp()
  if (i >= 0) list[i] = item
  else list.push(item)
  return item
}

// --- Medications ---
export function medicationsSorted() {
  return [...state().medications].sort((a, b) => {
    if (a.active !== b.active) return a.active ? -1 : 1
    return (a.name || '').localeCompare(b.name || '')
  })
}
export function activeMedications() {
  return medicationsSorted().filter((m) => m.active)
}
export function getMedication(id) {
  return state().medications.find((m) => m.id === id) || null
}
export const upsertMedication = (m) => upsert(state().medications, m)
export function deleteMedication(id) {
  const st = state()
  st.medications = st.medications.filter((m) => m.id !== id)
}

// --- Batches ---
export function batchesSorted() {
  return [...state().batches].sort((a, b) => a.order - b.order || (a.name || '').localeCompare(b.name || ''))
}
export function getBatch(id) {
  return state().batches.find((b) => b.id === id) || null
}
export function medicationsInBatch(batchId) {
  return activeMedications().filter((m) => (m.batchIds || []).includes(batchId))
}
export const upsertBatch = (b) => upsert(state().batches, b)
export function deleteBatch(id) {
  const st = state()
  st.batches = st.batches.filter((b) => b.id !== id)
  st.medications.forEach((m) => {
    if ((m.batchIds || []).includes(id)) m.batchIds = m.batchIds.filter((x) => x !== id)
  })
}

// --- Dose events ---
export function getMedEvent(id) {
  return state().events.find((m) => m.id === id) || null
}
export const upsertMedEvent = (m) => upsert(state().events, m)
export const deleteMedEvent = (id) => { state().events = state().events.filter((m) => m.id !== id) }
export function deleteMedGroup(groupId) {
  state().events = state().events.filter((m) => m.groupId !== groupId)
}

// Log a set of doses for a batch in one action. `entries` is [{ med, skipped }].
export function logBatchDoses(batch, entries, takenAt) {
  const groupId = newId()
  for (const { med, skipped } of entries) {
    state().events.push(createMedEvent({
      medicationId: med.id,
      medicationName: med.name,
      dose: med.dose,
      takenAt,
      skipped,
      batchId: batch.id,
      batchName: batch.name,
      groupId,
    }))
  }
  return groupId
}
