<script>
  import { formatDuration } from './model.js'
  import { formatDateTime } from '../../lib/datetime.js'

  let { mod, item } = $props()
  const e = $derived(item.data)
  const symptoms = $derived([...e.during, ...e.customSymptoms])
</script>

<a class="card episode" style="border-left:4px solid {mod.color}" href="#/seizure/{e.id}">
  <div class="when">{mod.icon} Seizure</div>
  <div class="meta">{formatDateTime(e.occurredAt)} · {formatDuration(e.durationSeconds)}{e.awareness ? ' · ' + e.awareness : ''}{e.severity ? ' · severity ' + e.severity + '/5' : ''}</div>
  {#if symptoms.length}
    <div class="tags">
      {#each symptoms.slice(0, 3) as s}<span class="pill">{s}</span>{/each}
      {#if symptoms.length > 3}<span class="pill">+{symptoms.length - 3} more</span>{/if}
    </div>
  {/if}
</a>
