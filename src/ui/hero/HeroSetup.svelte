<script lang="ts">
  // Meeting the hero: the player picks who he is (knight, rock star, civilian pilot, naval aviator or Roman
  // legionary), names him and picks his colors (livery, cape, hair, skin); the naval aviator also gets a
  // call sign once he has his wings. Shown on the Quest screen the first time, and again from the hero
  // card's "change". Picking another hero switches heroes: the one on the quest now keeps his rank and
  // gear and waits (rewards/knight.ts → switchHero). Saved on the profile.
  import { untrack } from 'svelte';
  import { UNITS } from '../../content/curriculum';
  import {
    CALL_SIGN_MAX,
    CALL_SIGN_RANK,
    HERO_KINDS,
    PROFESSIONS,
    cleanCallSign,
    heroTitle,
    type Profession
  } from '../../rewards/heroes';
  import {
    CAPES,
    DEFAULT_COLORS,
    HAIR,
    LIVERY,
    SKINS,
    earnedItems,
    heroKindOf,
    heroProgress,
    rankIndex,
    switchHero,
    wornLook
  } from '../../rewards/knight';
  import type { Profile } from '../../storage/saveData';
  import Hero from './Hero.svelte';

  let { profile, onclose }: { profile: Profile; onclose?: () => void } = $props();

  // a draft, saved only on "done", so "cancel" leaves him as he was
  const now = untrack(() => heroKindOf(profile));
  const draft = $state(
    untrack(() => ({
      ...DEFAULT_COLORS,
      name: profile.name,
      callSign: '',
      ...profile.hero,
      kind: now
    }))
  );
  const first = untrack(() => !profile.hero);

  /** Each hero as he is now: his look, rank and how much gear he has (a new one has nothing yet). */
  const heroes = $derived(
    PROFESSIONS.map((kind) => {
      const p = heroProgress(profile, kind);
      return { kind, look: wornLook(p), rank: rankIndex(UNITS, p), items: earnedItems(p).length };
    })
  );
  const sel = $derived(heroes.find((h) => h.kind === draft.kind)!);
  const H = $derived(HERO_KINDS[draft.kind]);
  const switching = $derived(!first && draft.kind !== now);
  const canCallSign = $derived(draft.kind === 'naval' && sel.rank >= CALL_SIGN_RANK);
  const title = $derived(heroTitle(draft.kind, draft.name, sel.rank, cleanCallSign(draft.callSign)));

  const ROWS = $derived([
    { key: 'livery', label: 'His colors', swatches: LIVERY },
    { key: 'cape', label: draft.kind === 'knight' ? 'Cape' : 'Second color', swatches: CAPES },
    { key: 'hair', label: 'Hair', swatches: HAIR },
    { key: 'skin', label: 'Skin', swatches: SKINS }
  ] as const);

  function pick(kind: Profession) {
    draft.kind = kind;
  }

  function save() {
    if (switching) switchHero(profile, draft.kind);
    const { callSign, ...rest } = draft;
    const cs = cleanCallSign(callSign);
    profile.hero = { ...rest, name: draft.name.trim() || profile.name, ...(cs ? { callSign: cs } : {}) };
    onclose?.();
  }
</script>

<div class="setup">
  <h2>{first ? '⚔️ Meet your hero!' : '⚔️ Your hero'}</h2>
  {#if first}
    <p class="intro">
      Who will you be? Every skill you learn earns him new gear, and every world you clear makes him a higher rank. You
      can switch later: each hero keeps his own gear and rank.
    </p>
  {/if}
  <div class="kinds" role="radiogroup" aria-label="Who will you be?">
    {#each heroes as h (h.kind)}
      {@const k = HERO_KINDS[h.kind]}
      <button
        class="kind"
        class:sel={draft.kind === h.kind}
        role="radio"
        aria-checked={draft.kind === h.kind}
        onclick={() => pick(h.kind)}
      >
        <Hero
          kind={h.kind}
          look={h.look}
          colors={draft}
          rank={h.rank}
          callSign={profile.hero?.callSign}
          view="portrait"
          size={56}
          label={k.name}
        />
        <b>{k.name}</b>
        <small>{h.items || h.rank ? k.ranks[h.rank] : h.kind === now && !first ? k.ranks[0] : 'New'}</small>
      </button>
    {/each}
  </div>
  <p class="blurb">{H.emoji} {H.blurb}</p>
  {#if switching}
    <p class="switch">
      Your {HERO_KINDS[now].name.toLowerCase()} keeps his gear and rank and waits for you. {sel.items || sel.rank
        ? `Your ${H.name.toLowerCase()} picks up where he left off.`
        : `The ${H.name.toLowerCase()} starts his own quest at the beginning: lessons you already know are quick replays.`}
    </p>
  {/if}
  <div class="body">
    <div class="preview">
      <Hero
        kind={draft.kind}
        look={sel.look}
        colors={draft}
        rank={sel.rank}
        callSign={cleanCallSign(draft.callSign)}
        view="standing"
        size={170}
        label={title}
      />
      <b>{title}</b>
      <small>{H.ranks[sel.rank]}</small>
    </div>
    <div class="pick">
      <label class="name">
        <span>His name</span>
        <span class="field">
          {#if draft.kind === 'knight'}Sir
          {/if}<input bind:value={draft.name} maxlength="16" aria-label="Hero's name" />
        </span>
      </label>
      {#if draft.kind === 'naval'}
        <label class="name">
          <span>Call sign</span>
          {#if canCallSign}
            <span class="field">
              <input
                class="cs"
                value={draft.callSign}
                oninput={(e) => (draft.callSign = e.currentTarget.value = cleanCallSign(e.currentTarget.value))}
                maxlength={CALL_SIGN_MAX}
                placeholder="STRUM"
                aria-label="Call sign"
              />
            </span>
            <small class="hint">Painted on his helmet and guitar. Letters only.</small>
          {:else}
            <small class="hint">🔒 He gets his call sign with his wings, at {H.ranks[CALL_SIGN_RANK]}.</small>
          {/if}
        </label>
      {/if}
      {#each ROWS as row (row.key)}
        <div class="row">
          <span>{row.label}</span>
          <div class="swatches">
            {#each row.swatches as c (c)}
              <button
                class="sw"
                class:sel={draft[row.key] === c}
                style="background:{c}"
                aria-label="{row.label} {c}"
                aria-pressed={draft[row.key] === c}
                onclick={() => (draft[row.key] = c)}
              ></button>
            {/each}
          </div>
        </div>
      {/each}
    </div>
  </div>
  <div class="actions">
    <button class="go" onclick={save}>
      {first ? '🗺️ Start the quest' : switching ? `${H.emoji} Switch to the ${H.name.toLowerCase()}` : 'Done'}
    </button>
    {#if !first && onclose}<button class="link" onclick={onclose}>Cancel</button>{/if}
  </div>
</div>

<style>
  .setup {
    background: #1f222b;
    border: 2px solid #f2c14e;
    border-radius: 20px;
    padding: 16px 20px;
    margin-bottom: 16px;
  }
  h2 {
    margin: 0 0 6px;
    text-align: center;
  }
  .intro {
    margin: 0 auto 10px;
    max-width: 36em;
    text-align: center;
    opacity: 0.85;
  }
  .kinds {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 8px;
    margin: 4px 0 6px;
  }
  @media (max-width: 560px) {
    .kinds {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
  .kind {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    background: #14161c;
    border: 2px solid #2c303b;
    border-radius: 14px;
    color: inherit;
    padding: 6px 4px;
    font-size: 0.85rem;
    cursor: pointer;
  }
  .kind.sel {
    border-color: #f2c14e;
    background: #2a2618;
  }
  .kind small {
    opacity: 0.65;
    font-size: 0.72rem;
  }
  .blurb,
  .switch {
    text-align: center;
    margin: 4px auto 10px;
    max-width: 36em;
  }
  .switch {
    background: #2a2618;
    border-radius: 12px;
    padding: 8px 12px;
    font-size: 0.9rem;
  }
  .preview small,
  .hint {
    opacity: 0.65;
    font-size: 0.8rem;
  }
  .cs {
    text-transform: uppercase;
    letter-spacing: 0.08em;
    width: 8em;
  }
  .body {
    display: flex;
    gap: 20px;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
  }
  .preview {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    background: #14161c;
    border-radius: 16px;
    padding: 10px 16px;
  }
  .preview b {
    font-size: 1.2rem;
  }
  .pick {
    display: flex;
    flex-direction: column;
    gap: 10px;
    min-width: 0;
  }
  .name,
  .row {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .name > span:first-child,
  .row > span {
    opacity: 0.6;
    text-transform: uppercase;
    font-size: 0.75rem;
    letter-spacing: 0.1em;
  }
  .field {
    font-size: 1.2rem;
    font-weight: 800;
    display: flex;
    align-items: center;
    gap: 6px;
  }
  input {
    font: inherit;
    width: 10em;
    padding: 6px 10px;
    border-radius: 10px;
    border: 2px solid #2c303b;
    background: #14161c;
    color: inherit;
  }
  .swatches {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }
  .sw {
    width: 36px;
    height: 36px;
    border-radius: 50%;
    border: 3px solid #14161c;
    box-shadow: 0 0 0 2px #2c303b;
    cursor: pointer;
  }
  .sw.sel {
    box-shadow: 0 0 0 3px #f2c14e;
  }
  .actions {
    display: flex;
    gap: 12px;
    justify-content: center;
    align-items: center;
    margin-top: 14px;
  }
  .go {
    font-size: 1.2rem;
    font-weight: 800;
    padding: 12px 24px;
    border-radius: 16px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  .link {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
  }
</style>
