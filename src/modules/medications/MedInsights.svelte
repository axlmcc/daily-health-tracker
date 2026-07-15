<script>
  import { medicationsSorted, activeMedications } from './store.js'

  let { mod, state } = $props()

  const active = $derived(activeMedications())
  const totalMeds = $derived(medicationsSorted().length)

  const last30 = $derived((state?.events || []).filter((e) => Date.now() - new Date(e.takenAt).getTime() <= 30 * 864e5))
  const taken30 = $derived(last30.filter((e) => !e.skipped).length)
  const skipped30 = $derived(last30.filter((e) => e.skipped).length)
  const adherence = $derived(last30.length ? Math.round((taken30 / last30.length) * 100) : null)
</script>

<div class="card stack">
  <h2>{mod.icon} {mod.title}</h2>
  {#if totalMeds === 0}
    <p class="muted" style="margin:0; font-size:13px">No medications on file yet.</p>
  {:else}
    <div class="stat-grid">
      <div class="stat"><div class="num">{active.length}</div><div class="lbl">Active medications</div></div>
      <div class="stat"><div class="num">{last30.length}</div><div class="lbl">Doses logged (30d)</div></div>
      <div class="stat"><div class="num">{adherence != null ? adherence + '%' : '—'}</div><div class="lbl">Taken as logged (30d)</div></div>
      <div class="stat"><div class="num">{skipped30}</div><div class="lbl">Skipped (30d)</div></div>
    </div>
    <a class="btn btn-block" href="#/meds">Manage medications</a>
  {/if}
</div>
