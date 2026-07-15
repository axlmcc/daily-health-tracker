<script>
  import { enabledModules, moduleState, getSettings } from '../store.svelte.js'
  import { metricTimeline } from '../lib/metric.js'
  import MetricCard from './MetricCard.svelte'

  const settings = getSettings()
  const mods = $derived(enabledModules())

  // Quick-add buttons: event modules' own actions, plus a shortcut to add a
  // fresh reading for metric modules that are logged more than once a day.
  const quickAdds = $derived(
    mods.flatMap((m) => {
      if (m.kind === 'event') return (m.quickAdd?.(moduleState(m.id)) || []).map((q) => ({ ...q, key: m.id + q.href }))
      if (m.kind === 'metric' && !m.oncePerDay) return [{ label: `${m.icon} ${m.title}`, href: `#/m/${m.id}`, key: m.id }]
      return []
    })
  )

  const items = $derived(buildTimeline(mods))
  function buildTimeline(mods) {
    const out = []
    for (const m of mods) {
      const st = moduleState(m.id)
      const its = m.kind === 'metric' ? metricTimeline(m, st) : (m.timeline ? m.timeline(st) : [])
      for (const it of its) out.push({ ...it, mod: m })
    }
    return out.sort((a, b) => new Date(b.when) - new Date(a.when))
  }
</script>

<main class="stack">
  <a class="btn btn-primary btn-lg btn-block" href="#/checkin">＋ Daily check-in</a>
  {#if quickAdds.length}
    <div class="row">
      {#each quickAdds as q (q.key)}
        <a class="btn" style="flex:1; min-width:120px" href={q.href}>{q.label}</a>
      {/each}
    </div>
  {/if}

  {#if mods.length === 0}
    <div class="empty"><div class="big">⚙️</div><p>No features are turned on.<br>Open <strong>Settings</strong> to choose what to track.</p></div>
  {:else if items.length === 0}
    <div class="empty"><div class="big">🗓️</div><p>Nothing logged yet.<br>Tap <strong>Daily check-in</strong> to start.</p></div>
  {/if}

  {#each items as item (item.mod.id + ':' + (item.kind || 'm') + ':' + item.id)}
    {#if item.mod.kind === 'metric'}
      <MetricCard mod={item.mod} {item} {settings} />
    {:else}
      {@const Card = item.mod.Card}
      <Card mod={item.mod} {item} />
    {/if}
  {/each}

  <p class="disclaimer">Everything stays on this device. A private record to share with a doctor — not a diagnosis.</p>
</main>
