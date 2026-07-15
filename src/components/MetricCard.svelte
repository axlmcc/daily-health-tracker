<script>
  // A timeline card for one metric record. Tapping it opens the record editor.
  import { metricSummary } from '../lib/metric.js'
  import { formatDateTime } from '../lib/datetime.js'

  let { mod, item, settings } = $props()
  const summary = $derived(metricSummary(mod, item.rec, settings))
  const note = $derived(mod.id === 'wellbeing' ? item.rec.note : '')
</script>

<a class="card episode" style="border-left:4px solid {mod.color}" href="#/m/{mod.id}/{item.id}">
  <div class="when">{mod.icon} {mod.title}</div>
  <div class="meta">{formatDateTime(item.when)}{summary ? ' · ' + summary : ''}</div>
  {#if note}<div class="tags"><span class="pill">{note}</span></div>{/if}
</a>
