<script>
  // A tiny responsive line chart for a numeric series. `series` is an array of
  // { x: Date, y: number }, assumed already sorted by x.
  let { series = [], color = 'var(--accent)', unit = '' } = $props()

  const chart = $derived(build(series))

  function build(pts) {
    const W = 320, H = 130, padL = 30, padR = 8, padT = 12, padB = 20
    if (pts.length === 0) return { W, H, empty: true }
    const ys = pts.map((p) => p.y)
    let min = Math.min(...ys), max = Math.max(...ys)
    if (min === max) { min -= 1; max += 1 }
    const xs = pts.map((p) => p.x.getTime())
    const x0 = Math.min(...xs), x1 = Math.max(...xs)
    const plotW = W - padL - padR, plotH = H - padT - padB
    const sx = (t) => (x1 === x0 ? padL + plotW / 2 : padL + ((t - x0) / (x1 - x0)) * plotW)
    const sy = (v) => padT + plotH - ((v - min) / (max - min)) * plotH
    const nodes = pts.map((p) => ({ cx: sx(p.x.getTime()), cy: sy(p.y), y: p.y }))
    const path = nodes.map((n, i) => `${i ? 'L' : 'M'}${n.cx.toFixed(1)} ${n.cy.toFixed(1)}`).join(' ')
    const firstLabel = pts[0].x.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    const lastLabel = pts[pts.length - 1].x.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
    return {
      W, H, padL, padR, padT, plotH, empty: false, nodes, path,
      minLabel: round(min), maxLabel: round(max), firstLabel, lastLabel,
      single: pts.length === 1,
    }
  }
  const round = (n) => Math.round(n * 10) / 10
</script>

{#if chart.empty}
  <p class="muted" style="margin:0; font-size:13px">Not enough data yet.</p>
{:else}
  <svg class="chart" viewBox="0 0 {chart.W} {chart.H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Trend chart">
    <text x="2" y={chart.padT + 4} font-size="9" fill="var(--muted)">{chart.maxLabel}</text>
    <text x="2" y={chart.padT + chart.plotH} font-size="9" fill="var(--muted)">{chart.minLabel}</text>
    {#if !chart.single}<path d={chart.path} fill="none" stroke={color} stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />{/if}
    {#each chart.nodes as n}<circle cx={n.cx} cy={n.cy} r="2.6" fill={color} />{/each}
    <text x={chart.padL} y={chart.H - 5} font-size="8" fill="var(--muted)">{chart.firstLabel}</text>
    <text x={chart.W - chart.padR} y={chart.H - 5} text-anchor="end" font-size="8" fill="var(--muted)">{chart.lastLabel}</text>
  </svg>
{/if}
