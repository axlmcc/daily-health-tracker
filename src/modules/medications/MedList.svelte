<script>
  import { medicationsSorted } from './store.js'
  import { formatDate } from '../../lib/datetime.js'
  const meds = $derived(medicationsSorted())
</script>

<main class="stack">
  <a class="btn btn-primary btn-lg btn-block" href="#/med/new">＋ Add a medication</a>
  {#if meds.length === 0}
    <div class="empty"><div class="big">💊</div><p>No medications added yet.</p></div>
  {/if}
  {#each meds as m (m.id)}
    <a class="card episode" style="border-left:4px solid var(--accent)" href="#/med/{m.id}">
      <div class="when">{m.name}{#if !m.active} <span class="pill">stopped</span>{/if}</div>
      <div class="meta">{[m.dose, m.frequency].filter(Boolean).join(' · ') || '—'}{m.startedAt ? ' · since ' + formatDate(m.startedAt) : ''}</div>
    </a>
  {/each}
  <a class="btn btn-block" href="#/settings">Back to settings</a>
</main>
