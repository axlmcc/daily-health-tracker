// Export helpers. Each enabled module contributes one or more tables
// ({ title, headers, rows }); this file stitches them into a single CSV (one
// section per table) and a printable report (Save-as-PDF via the browser).

import { enabledModules, moduleState, getSettings } from './store.svelte.js'
import { metricExportTables } from './lib/metric.js'
import { formatDateTime } from './lib/datetime.js'

// Collect every table from every enabled module.
export function collectTables() {
  const settings = getSettings()
  const tables = []
  for (const mod of enabledModules()) {
    const state = moduleState(mod.id)
    const t = mod.kind === 'metric'
      ? metricExportTables(mod, state, settings)
      : (mod.exportTables ? mod.exportTables(state, settings) : [])
    for (const table of t) {
      // Metric tables store raw `at` timestamps in column 0; make them friendly.
      const rows = mod.kind === 'metric'
        ? table.rows.map((r) => [formatDateTime(r[0]), ...r.slice(1)])
        : table.rows
      if (rows.length) tables.push({ ...table, rows, icon: mod.icon })
    }
  }
  return tables
}

function csvCell(value) {
  const s = String(value ?? '')
  if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"'
  return s
}

// One CSV with a titled section per table, separated by a blank line. A leading
// BOM makes Excel / Google Sheets detect UTF-8.
export function toCSV(tables) {
  const blocks = tables.map((t) => {
    const header = t.headers.map(csvCell).join(',')
    const rows = t.rows.map((r) => r.map(csvCell).join(','))
    return [csvCell(t.title), header, ...rows].join('\r\n')
  })
  return '﻿' + blocks.join('\r\n\r\n')
}

export function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function dateStamp() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// --- Printable report (Save as PDF) -----------------------------------------

function esc(s) {
  return String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))
}

export function printReport(tables) {
  const sections = tables.map((t) => {
    const head = `<tr>${t.headers.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>`
    const body = t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')
    return `<section><h2>${esc(t.icon ? t.icon + ' ' : '')}${esc(t.title)}</h2><table><thead>${head}</thead><tbody>${body}</tbody></table></section>`
  }).join('')

  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Health Log</title>
  <style>
    * { box-sizing: border-box; }
    body { font: 12px/1.5 -apple-system, Segoe UI, Roboto, sans-serif; color: #1a1a1a; margin: 32px; }
    h1 { font-size: 20px; margin: 0 0 2px; }
    .sub { color: #555; margin: 0 0 20px; }
    section { margin-bottom: 22px; page-break-inside: avoid; }
    h2 { font-size: 14px; margin: 0 0 8px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; vertical-align: top; padding: 5px 8px; border: 1px solid #ddd; }
    th { background: #f2f4f3; font-weight: 600; }
    .disclaimer { margin-top: 24px; font-size: 11px; color: #777; border-top: 1px solid #eee; padding-top: 10px; }
    @media print { body { margin: 12mm; } }
  </style></head><body>
    <h1>Daily Health Log</h1>
    <p class="sub">Generated ${esc(new Date().toLocaleDateString())}</p>
    ${sections || '<p>Nothing logged yet.</p>'}
    <p class="disclaimer">This log is self-reported and intended to support a conversation with a qualified medical professional. It is not a diagnosis. Any reference categories shown (e.g. blood-pressure ranges) are general guidance, not medical advice.</p>
  </body></html>`

  const w = window.open('', '_blank')
  if (!w) {
    alert('Please allow pop-ups for this site to generate the printable report.')
    return
  }
  w.document.write(html)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 300)
}
