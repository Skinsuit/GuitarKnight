// The player who is practicing right now, shared by every screen.
// barre stage: 0 = easy shapes, 1 = small shapes (default), 2 = full barres.
export const session = $state({ profile: null });

export const barreStage = () => session.profile?.barre ?? 1;
export function setBarreStage(n) { if (session.profile) session.profile.barre = n; }
