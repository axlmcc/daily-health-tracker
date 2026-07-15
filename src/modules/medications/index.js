// Medications — an event module ported from the seizure-tracker project. Keeps
// a regimen list, time-of-day batches, and a log of taken/skipped doses (with
// batch doses collapsed into a single timeline entry).

import MedList from './MedList.svelte'
import MedForm from './MedForm.svelte'
import Batches from './Batches.svelte'
import LogMeds from './LogMeds.svelte'
import LogBatch from './LogBatch.svelte'
import MedEventForm from './MedEventForm.svelte'
import MedCard from './MedCard.svelte'
import MedInsights from './MedInsights.svelte'
import { createBatch, DEFAULT_BATCH_NAMES } from './model.js'
import { formatDateTime } from '../../lib/datetime.js'

function seedBatches() {
  return DEFAULT_BATCH_NAMES.map((name, i) => createBatch({ name, order: i }))
}

export default {
  id: 'medications',
  kind: 'event',
  title: 'Medications',
  icon: '💊',
  color: '#7ea8a3',
  blurb: 'A regimen list, time-of-day batches, and taken/skipped dose logging.',

  initState() {
    return { medications: [], batches: seedBatches(), events: [] }
  },
  loadState(saved) {
    if (!saved) return this.initState()
    return {
      // Backfill batchIds on medications saved before batches existed.
      medications: (saved.medications ?? []).map((m) => ({ batchIds: [], ...m })),
      // Seed default batches only when entirely absent; respect an emptied list.
      batches: saved.batches === undefined ? seedBatches() : saved.batches,
      events: saved.events ?? [],
    }
  },

  quickAdd() {
    return [{ label: '💊 Medication', href: '#/log-med', primary: false }]
  },
  routes: {
    meds: MedList,
    med: MedForm,
    batches: Batches,
    'log-med': LogMeds,
    'log-batch': LogBatch,
    'med-event': MedEventForm,
  },

  // Doses logged together as a batch collapse into one "medgroup" item.
  timeline(state) {
    const items = []
    const groups = new Map()
    for (const m of state?.events || []) {
      if (m.groupId) {
        if (!groups.has(m.groupId)) {
          groups.set(m.groupId, { kind: 'medgroup', when: m.takenAt, id: m.groupId, batchName: m.batchName, events: [] })
        }
        groups.get(m.groupId).events.push(m)
      } else {
        items.push({ kind: 'med', when: m.takenAt, id: m.id, data: m })
      }
    }
    for (const g of groups.values()) items.push(g)
    return items
  },
  Card: MedCard,
  Insights: MedInsights,

  exportTables(state) {
    const meds = [...(state?.medications || [])]
    const medTable = {
      title: 'Medications',
      headers: ['Name', 'Dose', 'Frequency', 'Started', 'Status'],
      rows: meds.map((m) => [m.name || '', m.dose || '', m.frequency || '', m.startedAt || '', m.active ? 'Active' : 'Stopped']),
    }
    const events = [...(state?.events || [])].sort((a, b) => new Date(b.takenAt) - new Date(a.takenAt))
    const doseTable = {
      title: 'Medication doses',
      headers: ['Date & time', 'Medication', 'Dose', 'Batch', 'Status', 'Notes'],
      rows: events.map((e) => [
        formatDateTime(e.takenAt),
        e.medicationName || '',
        e.dose || '',
        e.batchName || '',
        e.skipped ? 'Skipped' : 'Taken',
        e.notes || '',
      ]),
    }
    return [medTable, doseTable]
  },
}
