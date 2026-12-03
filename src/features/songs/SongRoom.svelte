<script lang="ts">
  // A song's practice room: the song's character, built part by part as the player completes
  // the song's challenges (learn the chords, the tune, quiz, tempo ladder, memory, duet, levels, performance).
  import { untrack } from 'svelte';
  import Lesson from '../lesson/Lesson.svelte';
  import BuildView from '../../ui/BuildView.svelte';
  import ToyView from '../../ui/three/ToyView.svelte';
  import { CHARACTERS, CHARACTER_PARTS } from '../../rewards/characters';
  import {
    songChallenges,
    masteryOf,
    countDone,
    partsFor,
    completeChallenge,
    characterName,
    GROUPS
  } from '../../learning/mastery';
  import { pacedSteps } from '../../learning/pace';

  import type { Song } from '../../music/types';
  import type { Profile } from '../../storage/saveData';
  import type { Challenge } from '../../learning/mastery';

  type Reward = ReturnType<typeof completeChallenge> & { c: Challenge };
  type View = { name: 'room' } | { name: 'pick' } | { name: 'lesson'; c: Challenge } | ({ name: 'reward' } & Reward);

  let { song, profile, onback }: { song: Song; profile: Profile; onback: () => void } = $props();
  // the room is rebuilt for each song (the parent keys it by song)
  const challenges = untrack(() => songChallenges(song));
  const m = untrack(() => masteryOf(profile.progress!, song));
  let view = $state<View>({ name: 'room' });

  const done = $derived(countDone(m, challenges));
  const parts = $derived(partsFor(done, challenges.length));
  const next = $derived(challenges.find((c) => !m.done[c.id]));

  function start(c: Challenge) {
    view = { name: 'lesson', c };
  }
  function finished(c: Challenge) {
    view = { name: 'reward', c, ...completeChallenge(profile.progress!, song, c.id) };
  }
  const when = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
</script>

{#if view.name === 'lesson'}
  {@const c = view.c}
  <Lesson
    title="{c.emoji} {c.title}"
    subtitle="{song.title} · practice room"
    steps={pacedSteps(c.steps, profile.pace)}
    logAs="room:{song.id}/{c.id}"
    ask={!m.done[c.id]}
    backLabel="Practice room"
    onfinish={() => finished(c)}
    onexit={() => (view = { name: 'room' })}
  />
{:else if view.name === 'reward'}
  {@const r = view}
  <div class="reward">
    <h2>{r.justMastered ? '🏆' : '🎉'} {r.c.title} — done!</h2>
    {#if r.justMastered}
      <p class="big">You mastered {song.title}!</p>
      <p>Your {characterName(r.character)} is complete and has moved into your trophy room.</p>
    {:else if r.first && r.parts > r.before}
      <p class="big">
        +{r.parts - r.before}
        {r.parts - r.before === 1 ? 'part' : 'parts'} for your {characterName(r.character)}!
      </p>
    {:else if r.first}
      <p class="big">Challenge {r.done} of {r.total} done!</p>
      <p>Keep going — your {characterName(r.character)}'s next part is coming soon.</p>
    {:else}
      <p>You'd already done this one — great practice!</p>
    {/if}
    <ToyView kind={r.character} parts={r.parts} fresh={Math.max(0, r.parts - r.before)} size={220} />
    <p>{r.done} of {r.total} challenges</p>
    {#if next}<button class="go" onclick={() => start(next)}>Next: {next.emoji} {next.title} →</button>{/if}
    <button class="ghost" onclick={() => (view = { name: 'room' })}>Back to the practice room</button>
  </div>
{:else}
  <div class="top">
    <button class="ghost" onclick={onback}>← Song</button>
    <h2>🏅 Practice room <small>{song.title}</small></h2>
  </div>

  <div class="hero">
    <div class="char">
      <ToyView kind={m.character} {parts} size={170} />
      <p>
        <b>{CHARACTERS[m.character].emoji} Your {CHARACTERS[m.character].name}</b> · {parts}/{CHARACTER_PARTS} parts
      </p>
      <button class="link" onclick={() => (view = { name: view.name === 'pick' ? 'room' : 'pick' })}>
        change character
      </button>
    </div>
    <div class="info">
      <p class="lead">
        {m.mastered
          ? `🏆 Mastered! Every challenge done.`
          : `Every challenge you finish builds your ${CHARACTERS[m.character].name}. Finish them all to master the song.`}
      </p>
      <div class="bar"><div style="width:{(done / challenges.length) * 100}%"></div></div>
      <p>{done} of {challenges.length} challenges done</p>
      {#if next}<button class="go" onclick={() => start(next)}>▶ Next: {next.emoji} {next.title}</button>{/if}
    </div>
  </div>

  {#if view.name === 'pick'}
    <div class="picks">
      {#each Object.entries(CHARACTERS) as [k, c]}
        <button
          class:sel={m.character === k}
          onclick={() => {
            m.character = k;
            view = { name: 'room' };
          }}
        >
          <BuildView kind={k} size={70} /><span>{c.emoji} {c.name}</span><small>{c.about}</small>
        </button>
      {/each}
    </div>
    <p class="note">Your parts stay — they move to the new character.</p>
  {/if}

  {#each GROUPS as [g, label]}
    {@const list = challenges.filter((c) => c.group === g)}
    {#if list.length}
      <h3>{label}</h3>
      <div class="grid">
        {#each list as c}
          <button class="card" class:done={!!m.done[c.id]} class:next={c === next} onclick={() => start(c)}>
            <span class="em">{m.done[c.id] ? '✅' : c.emoji}</span>
            <span class="t">
              <b>{c.title}</b><small>{c.about}</small>
              <small class="meta">
                {c.steps.length}
                {c.steps.length === 1 ? 'step' : 'steps'}{m.done[c.id] ? ` · done ${when(m.done[c.id])}` : ''}
              </small>
            </span>
          </button>
        {/each}
      </div>
    {/if}
  {/each}
{/if}

<style>
  .top {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .top h2 {
    margin: 0;
    flex: 1;
  }
  .top small {
    opacity: 0.6;
    font-weight: 400;
    font-size: 1rem;
  }
  .ghost {
    background: none;
    border: 1px solid #444;
    color: inherit;
    padding: 10px 16px;
    border-radius: 12px;
    font-size: 1rem;
  }
  .hero {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 18px;
    align-items: center;
    background: #1f222b;
    border-radius: 20px;
    padding: 16px;
    margin: 14px 0;
  }
  @media (max-width: 640px) {
    .hero {
      grid-template-columns: 1fr;
    }
  }
  .char {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 2px;
  }
  .char p {
    margin: 0;
  }
  .link {
    background: none;
    border: none;
    color: #5dade2;
    text-decoration: underline;
  }
  .lead {
    margin-top: 0;
    font-size: 1.05rem;
  }
  .bar {
    height: 10px;
    background: #2c303b;
    border-radius: 999px;
    overflow: hidden;
  }
  .bar div {
    height: 100%;
    background: #f2c14e;
  }
  .go {
    font-size: 1.15rem;
    font-weight: 800;
    padding: 12px 22px;
    border-radius: 14px;
    border: none;
    background: #3bb273;
    color: #fff;
  }
  h3 {
    margin: 18px 0 8px;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
    gap: 10px;
  }
  .card {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    text-align: left;
    background: #1f222b;
    border: 2px solid transparent;
    color: inherit;
    border-radius: 14px;
    padding: 12px;
  }
  .card.next {
    border-color: #3bb273;
  }
  .card.done {
    opacity: 0.75;
  }
  .em {
    font-size: 1.6rem;
  }
  .t {
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .t small {
    opacity: 0.7;
  }
  .t .meta {
    opacity: 0.5;
  }
  .picks {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    justify-content: center;
    margin: 10px 0;
  }
  .picks button {
    background: #14161c;
    border: 2px solid #2c303b;
    color: inherit;
    border-radius: 14px;
    padding: 8px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    max-width: 140px;
  }
  .picks button.sel {
    border-color: #f2c14e;
  }
  .picks small {
    opacity: 0.6;
    font-size: 0.75rem;
  }
  .note {
    text-align: center;
    opacity: 0.6;
  }
  .reward {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    text-align: center;
    padding: 10px;
  }
  .big {
    font-size: 1.6rem;
    font-weight: 900;
    margin: 0;
    color: #f2c14e;
  }
</style>
