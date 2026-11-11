<script>
  let { profiles = $bindable(), onpick } = $props();
  let editing = $state(null);
</script>

<h1>Who's playing?</h1>
<div class="grid">
  {#each profiles as p (p.id)}
    <div class="card" style="--c:{p.color}">
      {#if editing === p.id}
        <input bind:value={p.name} maxlength="16" onkeydown={(e) => e.key === 'Enter' && (editing = null)} />
        <button class="small" onclick={() => (editing = null)}>Done</button>
      {:else}
        <button class="pick" onclick={() => onpick(p)}>
          <span class="avatar">🎸</span>
          <span class="name">{p.name}</span>
          <span class="mins">{p.minutes} min practiced</span>
        </button>
        <button class="small" onclick={() => (editing = p.id)}>Rename</button>
      {/if}
    </div>
  {/each}
</div>

<style>
  h1 { text-align:center; font-size:2.2rem; margin: 32px 0; }
  .grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(220px,1fr)); gap:24px; }
  .card { background:#1f222b; border-radius:24px; padding:20px; border-top: 8px solid var(--c); display:flex; flex-direction:column; gap:12px; align-items:center; }
  .pick { background:none; border:none; color:inherit; display:flex; flex-direction:column; align-items:center; gap:8px; width:100%; padding:16px; cursor:pointer; }
  .avatar { font-size:4rem; width:110px; height:110px; border-radius:50%; background:var(--c); display:grid; place-items:center; }
  .name { font-size:1.6rem; font-weight:800; }
  .mins { opacity:.7; }
  .small { background:#2c303b; border:none; color:inherit; padding:10px 16px; border-radius:10px; font-size:.95rem; }
  input { font-size:1.4rem; padding:10px; border-radius:10px; border:none; width:80%; text-align:center; }
</style>
