<script lang="ts">
  // The Trophies tab: the player's trophy hall, his hero's home (a castle hall, green room, hangar, ready
  // room or barracks, rewards/heroes.ts), with the active hero's party of companions (Party.svelte) and cups. Cups for the worlds, statues of song characters and
  // the builds from the workshop, in gold, silver or bronze (learning/trophyCase.ts decides). Shown as
  // the 3D hall (TrophyHall.svelte), or as flat shelves on devices without 3D, set to 2D, or too slow.
  import BuildView from '../../ui/BuildView.svelte';
  import { figureURL } from '../../ui/figureImage';
  import TrophyHall from './TrophyHall.svelte';
  import Party from './Party.svelte';
  import { toyName } from './names';
  import { CHARACTERS, songCharacter } from '../../rewards/characters';
  import { characterOf, songChallenges, countDone } from '../../learning/mastery';
  import { medalCount, trophyShelves, type Hero, type Trophy } from '../../learning/trophyCase';
  import { UNITS } from '../../content/curriculum';
  import { infoFor } from '../../content/skillMap';
  import { library } from '../../content/songs';
  import { loadMySongs } from '../../storage/mySongs';
  import { setGraphicsMode, use3D } from '../../ui/three/stage';
  import { emptyProgress, type Profile } from '../../storage/saveData';
  import { HERO_KINDS, heroTitle } from '../../rewards/heroes';
  import { heroKindOf } from '../../rewards/knight';

  let { profile }: { profile: Profile } = $props();
  const P = $derived(profile.progress ?? emptyProgress());
  const home = $derived(HERO_KINDS[heroKindOf(profile)].home);
  const heroName = $derived(heroTitle(heroKindOf(profile), profile.hero?.name ?? '', 0));
  const songs = [...loadMySongs(), ...library];
  const worlds = UNITS.filter((u) => u.world !== 'bonus');

  /** Every song the player has started mastering. */
  const heroes = $derived<Hero[]>(
    Object.entries(P.mastery ?? {}).map(([id, m]) => {
      const song = songs.find((s) => s.id === id);
      const challenges = song ? songChallenges(song) : null;
      return {
        songId: id,
        title: song?.title ?? m.title,
        character: song ? characterOf(P, song) : songCharacter(id, m.character),
        done: challenges ? countDone(m, challenges) : Object.keys(m.done).length,
        total: challenges?.length ?? m.total ?? 1,
        mastered: !!m.mastered
      };
    })
  );
  /** A song's statue stands on the shelf of the world that plays it first (or in free play). */
  function shelfOfSong(songId: string): string | null {
    const song = library.find((s) => s.id === songId);
    const w = song ? infoFor(song).world : null;
    return w == null ? null : (worlds[w]?.id ?? null);
  }
  const shelves = $derived(trophyShelves(UNITS, P, heroes, shelfOfSong));
  const medals = $derived(medalCount(shelves));
  const anything = $derived(shelves.some((s) => s.trophies.length));
  /** Rebuild the 3D hall when what is on the shelves changes. */
  const key = $derived(JSON.stringify(shelves.map((s) => s.trophies)));

  let threeD = $state(use3D());
  function choose(mode: '3d' | '2d') {
    setGraphicsMode(mode);
    threeD = mode === '3d' && use3D();
  }
  const MEDAL_EMOJI = { gold: '🥇', silver: '🥈', bronze: '🥉' };
  const label = (t: Trophy) =>
    t.kind === 'toy' ? toyName(t) : t.kind === 'statue' ? `${CHARACTERS[t.character]?.emoji} ${t.title}` : t.title;
</script>

<section>
  <div class="head">
    <h2>{home.emoji} {profile.name}'s {home.name.toLowerCase()}</h2>
    <span class="medals" aria-label="Medals">
      🥇 {medals.gold} · 🥈 {medals.silver} · 🥉 {medals.bronze}
    </span>
    <span class="views">
      <button class:sel={threeD} onclick={() => choose('3d')}>✨ 3D</button>
      <button class:sel={!threeD} onclick={() => choose('2d')}>🖼️ Flat</button>
    </span>
  </div>

  {#if profile.progress && profile.hero}
    <Party progress={profile.progress} hero={heroName} home={home.name.toLowerCase()} />
  {/if}

  {#if !anything}
    <p class="empty">
      The shelves are waiting! Pass a world's checkpoint for a gold cup, and open a song's <b>🏅 Practice room</b> to win
      a statue of its character.
    </p>
  {/if}

  {#if threeD}
    {#key key + home.name}
      <TrophyHall {shelves} theme={home.hall} onfallback={() => (threeD = false)} />
    {/key}
  {:else}
    {#each shelves.filter((s) => s.trophies.length) as s (s.id)}
      <h3>{s.emoji} {s.title}</h3>
      <div class="shelf">
        {#each s.trophies as t}
          <div class="item {t.kind === 'toy' ? (t.finished ? 'gold' : '') : t.medal}">
            {#if t.kind === 'cup'}
              <span class="cup">{t.medal === 'gold' ? '🏆' : MEDAL_EMOJI[t.medal]}</span>
            {:else if t.kind === 'statue'}
              <!-- a whole figure: one picture, decoded once, rather than dozens of shapes per statue -->
              <img class="statue" src={figureURL(t.character)} alt="" width="156" height="120" />
            {:else}
              <BuildView kind={t.build} parts={t.parts} size={120} />
            {/if}
            <b>{label(t)}</b>
            <small>
              {t.kind === 'toy'
                ? t.finished
                  ? 'Finished build'
                  : `${t.parts} of 12 parts${t.song ? ' · on its way to a statue' : ''}`
                : `${MEDAL_EMOJI[t.medal]} ${t.how}`}
            </small>
          </div>
        {/each}
      </div>
    {/each}
  {/if}
</section>

<style>
  .head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 14px;
    margin-bottom: 10px;
  }
  h2 {
    margin: 6px 0;
    flex: 1;
  }
  h3 {
    margin: 20px 0 8px;
  }
  .medals {
    font-weight: 800;
    font-size: 1.1rem;
  }
  .views {
    display: flex;
    gap: 6px;
  }
  .views button {
    padding: 6px 14px;
    border-radius: 999px;
    border: 2px solid #2c303b;
    background: none;
    color: inherit;
    font-weight: 700;
  }
  .views button.sel {
    border-color: #f2c14e;
    color: #f2c14e;
  }
  .empty {
    background: #1f222b;
    padding: 16px;
    border-radius: 14px;
    opacity: 0.85;
  }
  .shelf {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(170px, 1fr));
    gap: 12px;
  }
  .item {
    background: #1f222b;
    border-radius: 16px;
    padding: 12px;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 2px;
    border: 2px solid transparent;
  }
  .item.gold {
    border-color: #f2c14e;
    background: linear-gradient(#2a2617, #1f222b);
  }
  .item.silver {
    border-color: #c8ced6;
  }
  .item.bronze {
    border-color: #cd7f32;
  }
  .statue {
    object-fit: cover;
  }
  .item small {
    opacity: 0.7;
  }
  .cup {
    font-size: 4.5rem;
    line-height: 1.2;
  }
</style>
