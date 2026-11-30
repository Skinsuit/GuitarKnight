// Who is practising right now, shared by every screen. Set when a player is picked on the start screen.
import type { Profile } from '../storage/saveData';

export const session = $state<{ profile: Profile | null }>({ profile: null });

/** The current player's barre chord size: 0 = easy shapes, 1 = small shapes (default), 2 = full barres. */
export const barreStage = (): number => session.profile?.barre ?? 1;

export function setBarreStage(stage: number): void {
  if (session.profile) session.profile.barre = stage;
}
