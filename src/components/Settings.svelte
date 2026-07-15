<script>
  import { MODULES } from '../modules/index.js'
  import {
    isEnabled, setModuleEnabled, getSettings, updateSettings,
    exportJSON, importJSON,
  } from '../store.svelte.js'
  import { collectTables, toCSV, printReport, downloadFile, dateStamp } from '../export.js'
  import { isConfigured as driveConfigured, exportToDrive } from '../google.js'

  const settings = getSettings()
  const driveOn = driveConfigured()
  const weightOn = $derived(isEnabled('weight'))

  let status = $state('')
  let statusErr = $state(false)
  let driveBusy = $state(false)

  const doPdf = () => printReport(collectTables())
  const doCsv = () => downloadFile(`health-log-${dateStamp()}.csv`, toCSV(collectTables()), 'text/csv;charset=utf-8')
  const doBackup = () => downloadFile(`health-tracker-backup-${dateStamp()}.json`, exportJSON(), 'application/json')

  async function doDrive() {
    driveBusy = true; status = 'Connecting to Google…'; statusErr = false
    try {
      const f = await exportToDrive(toCSV(collectTables()), settings.driveFileName || 'Health Log')
      status = ''
      if (f.webViewLink && confirm(`Saved to Google Drive as “${f.name}”.\n\nOpen it now?`)) window.open(f.webViewLink, '_blank')
      else alert(`Saved to Google Drive as “${f.name}”.`)
    } catch (err) {
      status = err.message || 'Google Drive export failed.'; statusErr = true
    } finally {
      driveBusy = false
    }
  }
  async function onRestore(e) {
    const file = e.target.files[0]
    if (!file) return
    try {
      const count = importJSON(await file.text())
      alert(`Restored — ${count} record${count === 1 ? '' : 's'} merged in.`)
    } catch (err) {
      alert('Could not restore: ' + (err.message || err))
    } finally {
      e.target.value = ''
    }
  }
</script>

<main class="stack">
  <div class="card stack">
    <h2>Features</h2>
    <p class="muted" style="margin:0; font-size:13px">Turn on only what you want to track. Your choice is saved on this device — changing it never deletes data, so you can turn a feature back on later and its history is still there.</p>
    {#each MODULES as m (m.id)}
      <label class="toggle-row">
        <span class="toggle-main">
          <span class="toggle-title">{m.icon} {m.title}</span>
          <span class="toggle-blurb">{m.blurb}</span>
        </span>
        <input type="checkbox" checked={isEnabled(m.id)} onchange={(e) => setModuleEnabled(m.id, e.target.checked)} />
      </label>
    {/each}
  </div>

  {#if weightOn}
    <div class="card stack">
      <h2>Units</h2>
      <div>
        <label class="field" for="weightUnit">Weight unit</label>
        <select id="weightUnit" value={settings.weightUnit} onchange={(e) => updateSettings({ weightUnit: e.target.value })}>
          <option value="lb">Pounds (lb)</option>
          <option value="kg">Kilograms (kg)</option>
        </select>
      </div>
    </div>
  {/if}

  <div class="card stack">
    <h2>Export for the doctor</h2>
    <button type="button" class="btn-primary btn-block" onclick={doPdf}>🖨️ Printable report (Save as PDF)</button>
    <button type="button" class="btn-block" onclick={doCsv}>⬇️ Download spreadsheet (CSV)</button>
    {#if driveOn}
      <button type="button" class="btn-block" disabled={driveBusy} onclick={doDrive}>📄 Export to Google Drive (Sheets)</button>
      {#if settings.driveFileId}<p class="muted" style="margin:0; font-size:13px">Updates your existing “{settings.driveFileName}” sheet.</p>{/if}
    {:else}
      <div class="banner banner-info">Google Drive export is off. Add a Google client ID (see README) to turn it on. CSV and PDF work without it.</div>
    {/if}
    {#if status}<div style="font-size:13px; color:{statusErr ? 'var(--danger)' : 'var(--muted)'}">{status}</div>{/if}
  </div>

  <div class="card stack">
    <h2>Backup &amp; restore</h2>
    <p class="muted" style="margin:0; font-size:13px">A full backup file (every feature's data) you can keep or move to a new phone.</p>
    <button type="button" class="btn-block" onclick={doBackup}>Save backup file (JSON)</button>
    <label class="btn btn-block" style="cursor:pointer">Restore from backup…
      <input type="file" accept="application/json,.json" class="hidden" onchange={onRestore} />
    </label>
  </div>

  <div class="card">
    <h2>About</h2>
    <p class="muted" style="margin:0; font-size:13px">Daily Health Tracker keeps everything on this device. Nothing is uploaded unless you export it.</p>
  </div>
</main>
