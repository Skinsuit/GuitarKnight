<script lang="ts">
  // The start screen: pick who is playing, and add, edit or remove players.
  import type { Profile } from '../../storage/saveData';
  import { VERSION } from '../../app/version';

  let {
    profiles = $bindable(),
    onpick,
    onparents
  }: { profiles: Profile[]; onpick: (p: Profile) => void; onparents?: () => void } = $props();
  let editing = $state<number | null>(null);
  let removing = $state<number | null>(null); // id of a player waiting for "really remove?"
  const COLORS = ['#e4572e', '#2e86ab', '#3bb273', '#f2c14e', '#8e44ad', '#e67e22', '#16a085', '#d35480'];
  const AVATARS = ['🎸', '🪕', '🎻', '🥁', '🎹', '🎺', '🎷', '🐉', '🦄', '🐱', '🐶', '🦊'];

  function add() {
    const id = Math.max(0, ...profiles.map((p) => p.id)) + 1;
    const used = new Set(profiles.map((p) => p.color));
    profiles.push({
      id,
      name: `Player ${id}`,
      color: COLORS.find((c) => !used.has(c)) ?? COLORS[id % COLORS.length],
      avatar: '🎸',
      minutes: 0
    });
    editing = id;
  }
  function remove(p: Profile) {
    profiles.splice(profiles.indexOf(p), 1);
    removing = null;
    editing = null;
  }
</script>

<h1>Who's playing?</h1>
<div class="grid">
  {#each profiles as p (p.id)}
    <div class="card" style="--c:{p.color}">
      {#if editing === p.id}
        <input
          bind:value={p.name}
          maxlength="16"
          aria-label="Name"
          onkeydown={(e) => e.key === 'Enter' && (editing = null)}
        />
        <div class="swatches">
          {#each COLORS as c}<button
              class="sw"
              class:sel={p.color === c}
              style="background:{c}"
              aria-label="Color"
              onclick={() => (p.color = c)}
            ></button>{/each}
        </div>
        <div class="swatches">
          {#each AVATARS as a}<button class="av" class:sel={(p.avatar ?? '🎸') === a} onclick={() => (p.avatar = a)}>
              {a}
            </button>{/each}
        </div>
        <div class="row">
          <button class="small done" onclick={() => (editing = null)}>Done</button>
          {#if profiles.length > 1}
            {#if removing === p.id}
              <button class="small danger" onclick={() => remove(p)}>Really remove {p.name}?</button>
            {:else}
              <button class="small" onclick={() => (removing = p.id)}>🗑 Remove</button>
            {/if}
          {/if}
        </div>
        {#if removing === p.id}<p class="warn">This deletes {p.name}'s progress, knight and trophies.</p>{/if}
      {:else}
        <button class="pick" onclick={() => onpick(p)}>
          <span class="avatar">{p.avatar ?? '🎸'}</span>
          <span class="name">{p.name}</span>
          <span class="mins">{Math.round(p.minutes)} min practiced</span>
        </button>
        <button
          class="small"
          onclick={() => {
            editing = p.id;
            removing = null;
          }}
        >
          ✏️ Edit
        </button>
      {/if}
    </div>
  {/each}
  <button class="card addcard" onclick={add}>
    <span class="plus">＋</span>
    <span class="name">Add a player</span>
  </button>
</div>
{#if onparents}
  <p class="grownups"><button onclick={onparents}>👪 For grown-ups: progress and how to help</button></p>
{/if}
<p class="version">GuitarKnight · {VERSION}</p>

<style>
  .version {
    text-align: center;
    margin: 18px 0 0;
    font-size: 0.8rem;
    letter-spacing: 0.08em;
    opacity: 0.5;
  }
  .grownups {
    text-align: center;
    margin-top: 28px;
  }
  .grownups button {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 12px 20px;
    border-radius: 14px;
    font-size: 1rem;
  }
  h1 {
    text-align: center;
    font-size: 2.2rem;
    margin: 32px 0;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 24px;
  }
  .card {
    background: #1f222b;
    border-radius: 24px;
    padding: 20px;
    border-top: 8px solid var(--c);
    display: flex;
    flex-direction: column;
    gap: 12px;
    align-items: center;
  }
  .pick {
    background: none;
    border: none;
    color: inherit;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    width: 100%;
    padding: 16px;
    cursor: pointer;
  }
  .avatar {
    font-size: 4rem;
    width: 110px;
    height: 110px;
    border-radius: 50%;
    background: var(--c);
    display: grid;
    place-items: center;
  }
  .name {
    font-size: 1.6rem;
    font-weight: 800;
  }
  .mins {
    opacity: 0.7;
  }
  .small {
    background: #2c303b;
    border: none;
    color: inherit;
    padding: 10px 16px;
    border-radius: 10px;
    font-size: 0.95rem;
  }
  .small.done {
    background: #3bb273;
    color: #fff;
    font-weight: 700;
  }
  .small.danger {
    background: #e4572e;
    color: #fff;
    font-weight: 700;
  }
  .row {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
  }
  .warn {
    color: #e4572e;
    font-size: 0.85rem;
    margin: 0;
    text-align: center;
  }
  input {
    font-size: 1.4rem;
    padding: 10px;
    border-radius: 10px;
    border: none;
    width: 80%;
    text-align: center;
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    justify-content: center;
  }
  .sw {
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: 3px solid transparent;
  }
  .sw.sel {
    border-color: #fff;
  }
  .av {
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 2px solid transparent;
    background: #14161c;
    font-size: 1.3rem;
  }
  .av.sel {
    border-color: var(--c);
  }
  .addcard {
    border-top-color: #2c303b;
    border-style: dashed;
    border-width: 8px 2px 2px;
    border-color: #2c303b;
    color: inherit;
    justify-content: center;
    min-height: 200px;
    cursor: pointer;
    opacity: 0.8;
  }
  .plus {
    font-size: 4rem;
    line-height: 1;
  }
</style>
