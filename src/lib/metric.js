// The generic engine for "metric" modules — weight, blood pressure, blood
// sugar, mood/stress. A metric module only declares a list of `fields`; this
// file turns those declarations into record factories, timeline summaries,
// insights series, and export columns, so those modules carry almost no code.

import { newId, nowLocalInput, parseLocalDate, dateOf } from './datetime.js'

// Field types: 'number' | 'rating' | 'tag' | 'text'.

export function fieldDefault(field) {
  if (field.type === 'rating') return 0
  if (field.type === 'text' || field.type === 'tag') return field.default ?? ''
  return null // number
}

export function createMetricRecord(mod, overrides = {}) {
  const rec = { id: newId(), at: nowLocalInput() }
  for (const f of mod.fields) rec[f.key] = fieldDefault(f)
  rec.createdAt = new Date().toISOString()
  rec.updatedAt = new Date().toISOString()
  return { ...rec, ...overrides }
}

// True if a record has at least one field filled in (used to skip blank
// check-in sections rather than saving empty rows).
export function recordHasData(mod, rec) {
  return mod.fields.some((f) => {
    const v = rec[f.key]
    return v !== null && v !== '' && v !== 0
  })
}

export function unitFor(field, settings) {
  if (field.unitSetting) return settings?.[field.unitSetting] || ''
  return field.unit || ''
}

// A short display string for one field's value (empty string if unset).
export function fieldDisplay(field, rec, settings) {
  const v = rec[field.key]
  if (v === null || v === undefined || v === '') return ''
  if (field.type === 'rating') {
    const opt = (field.scale || []).find((o) => o.value === v)
    return opt ? `${opt.label} (${v}/5)` : `${v}/5`
  }
  if (field.type === 'number') {
    const unit = unitFor(field, settings)
    return unit ? `${v} ${unit}` : `${v}`
  }
  return String(v)
}

// Timeline items for a metric module: newest first is handled by the caller.
export function metricTimeline(mod, state) {
  return (state?.records || []).map((rec) => ({ id: rec.id, when: rec.at, rec }))
}

// The one-line summary shown on a timeline card. Modules may override with
// their own `summary(rec, settings)`; otherwise we join non-empty fields.
export function metricSummary(mod, rec, settings) {
  if (mod.summary) return mod.summary(rec, settings)
  return mod.fields
    .map((f) => fieldDisplay(f, rec, settings))
    .filter(Boolean)
    .join(' · ')
}

// Chronological numeric series for one field — for trend charts.
export function numericSeries(mod, state, key) {
  return (state?.records || [])
    .filter((r) => r[key] !== null && r[key] !== '' && Number.isFinite(Number(r[key])))
    .map((r) => ({ at: r.at, x: parseLocalDate(dateOf(r.at)), y: Number(r[key]) }))
    .sort((a, b) => a.x - b.x)
}

// Average of a rating field over the last N days (null if none).
export function ratingAverage(state, key, days = 30) {
  const since = Date.now() - days * 864e5
  const vals = (state?.records || [])
    .filter((r) => r[key] && new Date(r.at).getTime() >= since)
    .map((r) => Number(r[key]))
  if (!vals.length) return null
  return Math.round((vals.reduce((s, v) => s + v, 0) / vals.length) * 10) / 10
}

// CSV/PDF table for a metric module.
export function metricExportTables(mod, state, settings) {
  const headers = ['Date & time', ...mod.fields.map((f) => headerFor(f, settings))]
  const rows = [...(state?.records || [])]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .map((rec) => [rec.at, ...mod.fields.map((f) => exportCell(f, rec))])
  return [{ title: mod.title, headers, rows }]
}

function headerFor(field, settings) {
  const unit = unitFor(field, settings)
  return unit ? `${field.label} (${unit})` : field.label
}

function exportCell(field, rec) {
  const v = rec[field.key]
  if (v === null || v === undefined || v === '' || v === 0) return ''
  if (field.type === 'rating') {
    const opt = (field.scale || []).find((o) => o.value === v)
    return opt ? `${v} — ${opt.label}` : String(v)
  }
  return String(v)
}
