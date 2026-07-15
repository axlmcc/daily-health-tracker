<script>
  // Renders the inputs for one metric module's fields, bound to a draft record.
  // Shared by the daily check-in and the single-record editor.
  import Rating from './Rating.svelte'
  import { unitFor } from '../lib/metric.js'

  let { mod, draft = $bindable(), settings } = $props()

  function setNumber(key, raw) {
    draft[key] = raw === '' ? null : Number(raw)
  }
</script>

<div class="stack">
  {#each mod.fields as f (f.key)}
    <div>
      <span class="field">{f.label}{#if unitFor(f, settings)} <span class="muted">({unitFor(f, settings)})</span>{/if}</span>

      {#if f.type === 'number'}
        <input type="number" inputmode="decimal" min={f.min} step={f.step ?? 'any'}
          placeholder={f.placeholder ?? ''}
          value={draft[f.key] ?? ''}
          oninput={(e) => setNumber(f.key, e.target.value)} />

      {:else if f.type === 'rating'}
        <Rating scale={f.scale} bind:value={draft[f.key]} />

      {:else if f.type === 'tag'}
        <div class="chips">
          {#each f.options as opt}
            <button type="button" class="chip" class:on={draft[f.key] === opt}
              onclick={() => (draft[f.key] = draft[f.key] === opt ? '' : opt)}>
              <span>{opt}</span>
            </button>
          {/each}
        </div>

      {:else if f.multiline}
        <textarea bind:value={draft[f.key]} placeholder={f.placeholder ?? ''}></textarea>
      {:else}
        <input type="text" bind:value={draft[f.key]} placeholder={f.placeholder ?? ''} />
      {/if}
    </div>
  {/each}
</div>
