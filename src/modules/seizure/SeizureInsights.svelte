<script>
  import { formatDuration } from './model.js'
  import { formatDateTime } from '../../lib/datetime.js'

  let { mod, state } = $props()
  const episodes = $derived([...(state?.records || [])].sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt)))

  const last30 = $derived(episodes.filter((e) => Date.now() - new Date(e.occurredAt).getTime() <= 30 * 864e5).length)
  const withDur = $derived(episodes.filter((e) => e.durationSeconds != null))
  const avgDur = $derived(withDur.length ? Math.round(withDur.reduce((s, e) => s + Number(e.durationSeconds), 0) / withDur.length) : null)
  const mostRecent = $derived(episodes.length ? formatDateTime(episodes[0].occurredAt).split(',')[0] : '—')

  function tally(key) {
    const counts = {}
    episodes.forEach((e) => (e[key] || []).forEach((v) => { counts[v] = (counts[v] || 0) + 1 }))
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)
  }
  const topSymptoms = $derived(tally('during'))
  const topTriggers = $derived(tally('triggers'))

  const chart = $derived(buildChart(episodes))
  function buildChart(episodes) {
    const WEEKS = 12, DAY = 864e5
    const startOfWeek = (d) => {
      const x = new Date(d)
      x.setHours(0, 0, 0, 0)
      x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
      return x
    }
    const thisWeek = startOfWeek(new Date())
    const first = new Date(thisWeek)
    first.setDate(first.getDate() - (WEEKS - 1) * 7)
    const weeks = Array.from({ length: WEEKS }, (_, i) => {
      const s = new Date(first)
      s.setDate(s.getDate() + i * 7)
      return { start: s, count: 0 }
    })
    episodes.forEach((e) => {
      const idx = Math.floor((startOfWeek(new Date(e.occurredAt)) - first) / (7 * DAY))
      if (idx >= 0 && idx < WEEKS) weeks[idx].count++
    })
    const max = Math.max(1, ...weeks.map((w) => w.count))
    const W = 320, H = 150, padL = 6, padR = 6, padT = 14, padB = 26
    const plotW = W - padL - padR, plotH = H - padT - padB
    const bw = plotW / WEEKS, yBase = padT + plotH
    const bars = weeks.map((w, i) => {
      const h = (w.count / max) * plotH
      const x = padL + i * bw + bw * 0.18
      const bwi = bw * 0.64
      return { x, y: yBase - h, w: bwi, h: Math.max(0, h), count: w.count, cx: x + bwi / 2 }
    })
    const xLabels = weeks.map((w, i) => (i % 3 === 0
      ? { x: padL + i * bw + bw / 2, text: w.start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) }
      : null)).filter(Boolean)
    return { W, H, padL, padR, yBase, bars, xLabels }
  }
</script>

<div class="card stack">
  <h2>{mod.icon} {mod.title}</h2>
  {#if !episodes.length}
    <p class="muted" style="margin:0; font-size:13px">No episodes logged yet.</p>
  {:else}
    <div class="stat-grid">
      <div class="stat"><div class="num">{episodes.length}</div><div class="lbl">Total</div></div>
      <div class="stat"><div class="num">{last30}</div><div class="lbl">Last 30 days</div></div>
      <div class="stat"><div class="num">{avgDur != null ? formatDuration(avgDur) : '—'}</div><div class="lbl">Avg duration</div></div>
      <div class="stat"><div class="num" style="font-size:18px">{mostRecent}</div><div class="lbl">Most recent</div></div>
    </div>

    <div>
      <span class="field">Episodes per week (last 12)</span>
      <svg class="chart" viewBox="0 0 {chart.W} {chart.H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Seizures per week">
        <line x1={chart.padL} y1={chart.yBase} x2={chart.W - chart.padR} y2={chart.yBase} stroke="var(--border)" stroke-width="1" />
        {#each chart.bars as b}
          <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="2" fill={mod.color} />
          {#if b.count > 0}<text x={b.cx} y={b.y - 3} text-anchor="middle" font-size="8" fill="var(--muted)">{b.count}</text>{/if}
        {/each}
        {#each chart.xLabels as l}
          <text x={l.x} y={chart.H - 8} text-anchor="middle" font-size="8" fill="var(--muted)">{l.text}</text>
        {/each}
      </svg>
    </div>

    <div>
      <span class="field">Most common symptoms</span>
      {#if topSymptoms.length}
        {#each topSymptoms as [name, n]}
          <div class="bar-row"><div class="name">{name}</div><div class="bar-track"><div class="bar-fill" style="width:{Math.round((n / topSymptoms[0][1]) * 100)}%"></div></div><div class="n">{n}</div></div>
        {/each}
      {:else}<p class="muted">Nothing recorded yet.</p>{/if}
    </div>

    <div>
      <span class="field">Most common triggers</span>
      {#if topTriggers.length}
        {#each topTriggers as [name, n]}
          <div class="bar-row"><div class="name">{name}</div><div class="bar-track"><div class="bar-fill" style="width:{Math.round((n / topTriggers[0][1]) * 100)}%"></div></div><div class="n">{n}</div></div>
        {/each}
      {:else}<p class="muted">Nothing recorded yet.</p>{/if}
    </div>
  {/if}
</div>
