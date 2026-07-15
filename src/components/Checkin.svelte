<script>
  // The daily check-in: one screen that gathers every enabled metric module's
  // values at once. Once-per-day modules edit today's reading in place; others
  // (blood pressure, blood sugar) add a new reading each time. Event modules
  // (seizures, medications) get shortcut buttons to their own screens.
  import { enabledModules, moduleState, getSettings, upsertRecord } from '../store.svelte.js'
  import { createMetricRecord, recordHasData } from '../lib/metric.js'
  import { todayLocalDate, dateOf } from '../lib/datetime.js'
  import MetricFields from './MetricFields.svelte'

  const settings = getSettings()
  const metricMods = enabledModules().filter((m) => m.kind === 'metric')
  const eventMods = enabledModules().filter((m) => m.kind === 'event')

  function todayRecord(m) {
    const today = todayLocalDate()
    return (moduleState(m.id).records || []).find((r) => dateOf(r.at) === today) || null
  }

  // A draft record per metric module, pre-filled from today's reading where the
  // module is once-per-day.
  let drafts = $state(Object.fromEntries(metricMods.map((m) => {
    const ex = m.oncePerDay ? todayRecord(m) : null
    return [m.id, ex ? $state.snapshot(ex) : createMetricRecord(m)]
  })))

  const quickAdds = eventMods.flatMap((m) => (m.quickAdd?.(moduleState(m.id)) || []))

  function save() {
    let saved = 0
    for (const m of metricMods) {
      const d = $state.snapshot(drafts[m.id])
      const isEdit = m.oncePerDay && todayRecord(m)?.id === d.id
      if (recordHasData(m, d) || isEdit) { upsertRecord(m.id, d); saved++ }
    }
    location.hash = '#/'
  }
</script>

<main class="stack">
  {#if metricMods.length === 0 && eventMods.length === 0}
    <div class="empty"><div class="big">⚙️</div><p>No features are turned on.<br>Open <strong>Settings</strong> to choose what to track.</p></div>
  {/if}

  {#each metricMods as m (m.id)}
    <div class="card stack">
      <h2>{m.icon} {m.title}{#if !m.oncePerDay} <span class="muted" style="text-transform:none; letter-spacing:0; font-weight:400">· adds a new reading</span>{/if}</h2>
      <MetricFields mod={m} bind:draft={drafts[m.id]} {settings} />
    </div>
  {/each}

  {#if metricMods.length}
    <button type="button" class="btn-primary btn-lg btn-block" onclick={save}>Save check-in</button>
  {/if}

  {#if quickAdds.length}
    <div class="card stack">
      <h2>Log an event</h2>
      {#each quickAdds as q}
        <a class="btn btn-block" href={q.href}>{q.label}</a>
      {/each}
    </div>
  {/if}

  <a class="btn btn-block" href="#/">Cancel</a>
</main>
