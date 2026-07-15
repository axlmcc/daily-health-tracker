// Single source of truth: a deeply-reactive Svelte 5 store backed by
// localStorage. The store itself knows nothing about specific features — it
// just holds each module's own slice of state plus shared settings, and asks
// the modules to seed and migrate their own data. Everything stays on device.

import { MODULES, getModule } from './modules/index.js'
import { DEFAULT_ENABLED } from './config.js'
import { newId } from './lib/datetime.js'

const KEY = 'daily-health-tracker:v1'

function defaultSettings() {
  return {
    enabledModules: [...DEFAULT_ENABLED],
    weightUnit: 'lb', // 'lb' | 'kg'
    driveFileId: null,
    driveFileName: 'Health Log',
  }
}

function seedModules() {
  const state = {}
  for (const m of MODULES) state[m.id] = m.initState()
  return state
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    const p = raw ? JSON.parse(raw) : {}
    const modules = {}
    for (const m of MODULES) {
      const saved = p.modules?.[m.id]
      modules[m.id] = m.loadState ? m.loadState(saved) : (saved ?? m.initState())
    }
    return {
      settings: { ...defaultSettings(), ...(p.settings || {}) },
      modules,
    }
  } catch (err) {
    console.error('Failed to load saved data; starting fresh.', err)
    return { settings: defaultSettings(), modules: seedModules() }
  }
}

export const db = $state(load())

// Persist on any change. Stringifying the whole object makes this effect depend
// on the entire (deep) state.
$effect.root(() => {
  $effect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(db))
    } catch (err) {
      console.error('Failed to save data.', err)
    }
  })
})

// --- Modules ----------------------------------------------------------------

export function moduleState(id) {
  return db.modules[id]
}
export function isEnabled(id) {
  return db.settings.enabledModules.includes(id)
}
export function enabledModules() {
  return MODULES.filter((m) => isEnabled(m.id))
}
export function setModuleEnabled(id, on) {
  const set = new Set(db.settings.enabledModules)
  if (on) set.add(id)
  else set.delete(id)
  // Preserve the module display order when saving.
  db.settings.enabledModules = MODULES.filter((m) => set.has(m.id)).map((m) => m.id)
}

// --- Generic record helpers (used by metric modules & the metric engine) -----
// A module's slice is expected to hold an array at state.records for these to
// apply; richer modules manage their own state directly via moduleState().

export function records(id) {
  return moduleState(id)?.records ?? []
}
export function recordsSorted(id) {
  return [...records(id)].sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
}
export function getRecord(id, recId) {
  return records(id).find((r) => r.id === recId) || null
}
export function upsertRecord(id, rec) {
  const list = moduleState(id).records
  rec.updatedAt = new Date().toISOString()
  const i = list.findIndex((r) => r.id === rec.id)
  if (i >= 0) list[i] = rec
  else list.push(rec)
  return rec
}
export function deleteRecord(id, recId) {
  const st = moduleState(id)
  st.records = st.records.filter((r) => r.id !== recId)
}

// --- Settings ---------------------------------------------------------------

export function getSettings() {
  return db.settings
}
export function updateSettings(patch) {
  Object.assign(db.settings, patch)
}

// --- Backup / restore -------------------------------------------------------

export function exportJSON() {
  return JSON.stringify(db, null, 2)
}

// Merge an imported backup in, module by module. Each module's slice is merged
// by record id where it exposes a records array; unknown/other shapes are
// merged shallowly so nothing is silently lost.
export function importJSON(json) {
  const incoming = JSON.parse(json)
  if (!incoming || typeof incoming !== 'object' || !incoming.modules) {
    throw new Error('This file does not look like a Daily Health Tracker backup.')
  }
  let total = 0
  for (const m of MODULES) {
    const inc = incoming.modules[m.id]
    if (!inc) continue
    const cur = db.modules[m.id]
    for (const key of Object.keys(inc)) {
      if (Array.isArray(inc[key]) && Array.isArray(cur?.[key])) {
        const byId = new Map(cur[key].map((x) => [x.id, x]))
        for (const x of inc[key]) if (x && x.id) byId.set(x.id, x)
        cur[key] = [...byId.values()]
        if (key === 'records') total += inc[key].length
      } else if (inc[key] !== undefined) {
        cur[key] = inc[key]
      }
    }
  }
  if (incoming.settings?.weightUnit) db.settings.weightUnit = incoming.settings.weightUnit
  return total
}

export { newId, getModule }
