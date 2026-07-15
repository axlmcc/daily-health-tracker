// The module registry — the heart of the plug-and-play design.
//
// Each feature (weight, blood pressure, medications, …) is a self-contained
// module in src/modules/<id>/. A module is a plain descriptor object; the app
// core discovers everything it can do from that descriptor, so adding a new
// feature means dropping in a folder and listing it here — no edits to the
// store, router, log, insights, or export code.
//
// ── Module descriptor contract ──────────────────────────────────────────────
//   id            unique string id (matches the folder name and config list)
//   title         human label
//   icon          emoji shown in tabs / cards / settings
//   color         accent colour (left border of its timeline cards)
//   blurb         one line describing the feature (shown in Settings)
//   kind          'metric' (simple per-day/per-reading values, handled by the
//                 generic engine) or 'event' (brings its own screens & logic)
//   initState()   the module's initial slice of the database
//   loadState(s)  migrate a previously-saved slice (defaults to initState)
//
//   metric modules also provide:
//     oncePerDay  true → the daily check-in edits today's reading in place
//     fields      [{ key, label, type, ... }] describing what it records; the
//                 generic engine builds the check-in inputs, timeline summary,
//                 insights, and CSV/PDF columns from these
//
//   event modules also provide:
//     quickAdd(state)   [{ label, href, primary }] buttons for the Log screen
//     checkin           optional { href, label } shown on the check-in screen
//     routes            { segment: SvelteComponent } extra screens for the router
//     timeline(state)   [{ id, when, ... }] items for the merged Log timeline
//     Card              component rendering one of its timeline items
//     Insights          optional insights component
//     exportTables(state) [{ title, headers, rows }] for CSV/PDF

import weight from './weight/index.js'
import bloodPressure from './bloodPressure/index.js'
import bloodSugar from './bloodSugar/index.js'
import wellbeing from './wellbeing/index.js'
import seizure from './seizure/index.js'
import medications from './medications/index.js'

export const MODULES = [weight, bloodPressure, bloodSugar, wellbeing, seizure, medications]

export const MODULE_BY_ID = Object.fromEntries(MODULES.map((m) => [m.id, m]))

export function getModule(id) {
  return MODULE_BY_ID[id] || null
}
