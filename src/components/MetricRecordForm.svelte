<script>
  // Full-screen create/edit for a single metric record (any metric module).
  // Reached via #/m/<moduleId> (new) or #/m/<moduleId>/<recordId> (edit).
  import { untrack } from 'svelte'
  import MetricFields from './MetricFields.svelte'
  import { getModule } from '../modules/index.js'
  import { getRecord, upsertRecord, deleteRecord, getSettings } from '../store.svelte.js'
  import { createMetricRecord } from '../lib/metric.js'

  // This form is remounted per route via {#key} in App.svelte, so its props are
  // read once at init on purpose; untrack() makes that intent explicit.
  let { moduleId, id = null } = $props()
  const mod = untrack(() => getModule(moduleId))
  const settings = getSettings()
  const existing = untrack(() => (id ? getRecord(moduleId, id) : null))
  let draft = $state(existing ? $state.snapshot(existing) : createMetricRecord(mod))

  function save() {
    if (!draft.at) { alert('Please set a date and time.'); return }
    upsertRecord(moduleId, $state.snapshot(draft))
    location.hash = '#/'
  }
  function del() {
    if (confirm('Delete this entry? This cannot be undone.')) {
      deleteRecord(moduleId, existing.id)
      location.hash = '#/'
    }
  }
</script>

<main class="stack">
  <div class="card stack">
    <div>
      <label class="field" for="at">When</label>
      <input type="datetime-local" id="at" bind:value={draft.at} />
    </div>
    <MetricFields {mod} bind:draft {settings} />
  </div>

  <button type="button" class="btn-primary btn-lg btn-block" onclick={save}>{existing ? 'Save changes' : `Save ${mod.title.toLowerCase()}`}</button>
  <a class="btn btn-block" href="#/">Cancel</a>
  {#if existing}<button type="button" class="btn-danger btn-block" onclick={del}>Delete this entry</button>{/if}
</main>
