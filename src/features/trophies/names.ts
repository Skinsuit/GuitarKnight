// What a workshop toy is called on the trophy hall's labels: a build ("🤖 Robot") or a song character
// still on its way to a statue ("🎺 Herald · Mary Had a Little Lamb").
import { BUILDS } from '../../rewards/builds';
import { CHARACTERS } from '../../rewards/characters';
import type { ToyTrophy } from '../../learning/trophyCase';

export function toyName(t: ToyTrophy): string {
  const what = BUILDS[t.build] ?? CHARACTERS[t.build];
  const name = what ? `${what.emoji} ${what.name}` : t.build;
  return t.song ? `${name} · ${t.song}` : name;
}
