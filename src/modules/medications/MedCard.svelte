<script>
  import { deleteMedGroup } from './store.js'
  import { formatDateTime } from '../../lib/datetime.js'

  let { mod, item } = $props()

  function removeGroup(id) {
    if (confirm('Delete this whole batch entry? This removes every dose logged in it.')) deleteMedGroup(id)
  }
</script>

{#if item.kind === 'medgroup'}
  {@const taken = item.events.filter((x) => !x.skipped).length}
  {@const skipped = item.events.length - taken}
  <div class="card episode" style="border-left:4px solid {mod.color}">
    <div class="row" style="justify-content:space-between; align-items:flex-start; gap:8px">
      <div>
        <div class="when">💊 {item.batchName || 'Medication'} batch</div>
        <div class="meta">{formatDateTime(item.when)} · {taken} taken{skipped ? `, ${skipped} skipped` : ''}</div>
      </div>
      <button type="button" class="linkbtn" onclick={() => removeGroup(item.id)}>Delete</button>
    </div>
    <div class="tags">
      {#each item.events as ev}<span class="pill" class:skip={ev.skipped}>{ev.medicationName}{ev.skipped ? ' (skipped)' : ''}</span>{/each}
    </div>
  </div>
{:else}
  {@const m = item.data}
  <a class="card episode" style="border-left:4px solid {mod.color}" href="#/med-event/{m.id}">
    <div class="when">💊 {m.medicationName || 'Medication'}{m.skipped ? ' — skipped' : ''}</div>
    <div class="meta">{formatDateTime(m.takenAt)}{m.dose ? ' · ' + m.dose : ''}</div>
    {#if m.notes}<div class="tags"><span class="pill">{m.notes}</span></div>{/if}
  </a>
{/if}
