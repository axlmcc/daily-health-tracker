<script>
  // A 1–5 emoji rating row. `value` is bindable (0 = not set). Tapping the
  // selected value again clears it back to 0.
  let { scale, value = $bindable(0) } = $props()
  function pick(v) { value = value === v ? 0 : v }
</script>

<div class="rating">
  {#each scale as opt}
    <button type="button" class="rate-dot" class:on={value === opt.value}
      aria-label={opt.label} title={opt.label} onclick={() => pick(opt.value)}>
      <span class="emoji">{opt.emoji}</span>
      <span class="rate-label">{opt.label}</span>
    </button>
  {/each}
</div>
