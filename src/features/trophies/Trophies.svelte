<script lang="ts">
  // The player's trophy room: song characters (mastered and in progress), finished builds,
  // the build in progress, and unit-test trophies.
  import BuildView from '../../ui/BuildView.svelte';
  import { BUILDS, PARTS_PER_BUILD } from '../../rewards/builds';
  import { CHARACTERS } from '../../rewards/characters';
  import { songChallenges, countDone, partsFor } from '../../learning/mastery';
  import { UNITS } from '../../content/curriculum';
  import { library } from '../../content/songs';
  import { loadMySongs } from '../../storage/mySongs';

  import { emptyProgress, type Profile } from '../../storage/saveData';

  let { profile }: { profile: Profile } = $props();
  const P = $derived(profile.progress ?? emptyProgress());
  const songs = [...loadMySongs(), ...library];

  // One entry per song the player has started mastering, mastered first.
  const heroes = $derived(
    Object.entries(P.mastery ?? {})
      .map(([id, m]) => {
        const song = songs.find((s) => s.id === id);
        const challenges = song ? songChallenges(song) : null;
        const total = challenges?.length ?? m.total ?? 1;
        const done = challenges ? countDone(m, challenges) : Object.keys(m.done).length;
        return { id, m, title: song?.title ?? m.title, done, total, parts: partsFor(done, total) };
      })
      .filter((h) => h.done > 0)
      .sort((a, b) => (b.m.mastered ?? 0) - (a.m.mastered ?? 0) || b.done / b.total - a.done / a.total)
  );

  const finishedBuilds = $derived(P.gallery ?? []);
  const unitTrophies = $derived(UNITS.filter((u) => P.tests?.[u.id]));
  const empty = $derived(!heroes.length && !finishedBuilds.length && !P.build?.parts && !unitTrophies.length);
</script>

<section>
  <h2>🏆 {profile.name}'s trophy room</h2>

  {#if empty}
    <p class="empty">
      Nothing here yet! Finish Quest lessons to build robots and rockets, and open a song's <b>🏅 Practice room</b> to build
      its character.
    </p>
  {/if}

  {#if heroes.length}
    <h3>🎵 Song heroes</h3>
    <div class="shelf">
      {#each heroes as h}
        <div class="item" class:gold={!!h.m.mastered}>
          <BuildView kind={h.m.character} parts={h.parts} size={130} ghost={!h.m.mastered} />
          <b>{CHARACTERS[h.m.character].emoji} {CHARACTERS[h.m.character].name}</b>
          <span>{h.title}</span>
          <small>
            {h.m.mastered
              ? `🏆 Mastered ${new Date(h.m.mastered).toLocaleDateString()}`
              : `${h.done} of ${h.total} challenges`}
          </small>
        </div>
      {/each}
    </div>
  {/if}

  {#if finishedBuilds.length || P.build}
    <h3>🔧 Builds</h3>
    <div class="shelf">
      {#each finishedBuilds as k, i}
        <div class="item gold">
          <BuildView kind={k} size={130} ghost={false} />
          <b>{BUILDS[k].emoji} {BUILDS[k].name}</b>
          <small>Finished build #{i + 1}</small>
        </div>
      {/each}
      {#if P.build}
        <div class="item">
          <BuildView kind={P.build.kind} parts={P.build.parts} size={130} />
          <b>{BUILDS[P.build.kind].emoji} {BUILDS[P.build.kind].name}</b>
          <small>Being built: {P.build.parts} / {PARTS_PER_BUILD} parts</small>
        </div>
      {/if}
    </div>
  {/if}

  {#if unitTrophies.length}
    <h3>🥇 Unit tests passed</h3>
    <div class="cups">
      {#each unitTrophies as u}<span>🏆 {u.emoji} {u.title}</span>{/each}
    </div>
  {/if}
</section>

<style>
  h2 {
    margin: 6px 0 10px;
  }
  h3 {
    margin: 20px 0 8px;
  }
  .empty {
    background: #1f222b;
    padding: 16px;
    border-radius: 14px;
    opacity: 0.85;
  }
  .shelf {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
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
  .item span {
    opacity: 0.8;
  }
  .item small {
    opacity: 0.6;
  }
  .cups {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .cups span {
    background: #1f222b;
    padding: 8px 12px;
    border-radius: 999px;
  }
</style>
