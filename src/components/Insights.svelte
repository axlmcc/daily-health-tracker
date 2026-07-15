<script>
  import { enabledModules, moduleState, getSettings } from '../store.svelte.js'
  import MetricInsights from './MetricInsights.svelte'

  const settings = getSettings()
  const mods = $derived(enabledModules())
</script>

<main class="stack">
  {#if mods.length === 0}
    <div class="empty"><div class="big">📊</div><p>No features are turned on.<br>Open <strong>Settings</strong> to choose what to track.</p></div>
  {:else}
    {#each mods as m (m.id)}
      {#if m.kind === 'metric'}
        <MetricInsights mod={m} state={moduleState(m.id)} {settings} />
      {:else if m.Insights}
        {@const Card = m.Insights}
        <Card mod={m} state={moduleState(m.id)} {settings} />
      {/if}
    {/each}
    <p class="disclaimer">These summaries are only as reliable as what's been logged. Bring the full log to a doctor for interpretation — a pattern here is a question to ask, not an answer.</p>
  {/if}
</main>
