<script>
  // Generic insights for a metric module: a latest/count header, a trend chart
  // per numeric field, and a 30-day average per rating field.
  import Sparkline from './Sparkline.svelte'
  import { numericSeries, ratingAverage, unitFor, metricSummary } from '../lib/metric.js'
  import { recordsSorted } from '../store.svelte.js'
  import { formatDate } from '../lib/datetime.js'

  let { mod, state, settings } = $props()

  const sorted = $derived(recordsSorted(mod.id)) // newest first
  const latest = $derived(sorted[0] || null)
  const numberFields = $derived(mod.fields.filter((f) => f.type === 'number' && f.trend !== false))
  const ratingFields = $derived(mod.fields.filter((f) => f.type === 'rating'))
</script>

<div class="card stack">
  <h2>{mod.icon} {mod.title}</h2>
  {#if !sorted.length}
    <p class="muted" style="margin:0; font-size:13px">No readings logged yet.</p>
  {:else}
    <div class="stat-grid">
      <div class="stat"><div class="num">{sorted.length}</div><div class="lbl">Readings</div></div>
      <div class="stat"><div class="num" style="font-size:18px">{metricSummary(mod, latest, settings) || '—'}</div><div class="lbl">Latest · {formatDate(latest.at)}</div></div>
      {#each ratingFields as f}
        {@const avg = ratingAverage(state, f.key, 30)}
        <div class="stat"><div class="num">{avg != null ? avg : '—'}</div><div class="lbl">Avg {f.label.toLowerCase()} (30d)</div></div>
      {/each}
    </div>

    {#each numberFields as f}
      {@const series = numericSeries(mod, state, f.key)}
      {#if series.length}
        <div>
          <span class="field">{f.label} trend{#if unitFor(f, settings)} <span class="muted">({unitFor(f, settings)})</span>{/if}</span>
          <Sparkline {series} color={mod.color} />
        </div>
      {/if}
    {/each}
  {/if}
</div>
