// Each world's colours for the parts of the map drawn on top of its scenery: the path, the stones and
// the gate. Text on the map is always light with a dark outline, so it reads on every background.
import type { WorldId } from '../../content/curriculum/types';

export interface MapTheme {
  /** The path's fill and its edge. */
  path: string;
  edge: string;
  /** Stones that are still to come. */
  stone: string;
  /** The gate's stonework. */
  gate: string;
  /** The friendly boss who guards the checkpoint, and their name. */
  boss: string;
  bossName: string;
}

export const MAP_THEMES: Record<WorldId, MapTheme> = {
  meadowvale: {
    path: '#ecd9a6',
    edge: '#b9965a',
    stone: '#fff6dc',
    gate: '#c8a46a',
    boss: '🐸',
    bossName: 'Sir Hopsalot'
  },
  woods: { path: '#9a7a4f', edge: '#5e4527', stone: '#e7d9b8', gate: '#6e5a3a', boss: '🦉', bossName: 'Old Owl' },
  caverns: {
    path: '#4fc3f7',
    edge: '#1b6f9c',
    stone: '#d6c9ff',
    gate: '#5b47c2',
    boss: '🦇',
    bossName: 'Echo the Bat'
  },
  marsh: {
    path: '#9fb3c8',
    edge: '#5b6f85',
    stone: '#dfe9f2',
    gate: '#4b5d70',
    boss: '🐊',
    bossName: 'Mossback the Croc'
  },
  peaks: {
    path: '#3a2418',
    edge: '#ff8a2a',
    stone: '#ffd8a8',
    gate: '#5a2c1c',
    boss: '🐲',
    bossName: 'Ember the Dragon'
  },
  citadel: {
    path: '#f6d77a',
    edge: '#c99a2e',
    stone: '#ffffff',
    gate: '#e8c35a',
    boss: '🦅',
    bossName: 'Herald Eagle'
  },
  frostfjord: {
    path: '#d7f0ff',
    edge: '#7fb8dc',
    stone: '#ffffff',
    gate: '#8fc3e6',
    boss: '⛄',
    bossName: 'The Snowman'
  },
  castle: {
    path: '#c9c1b2',
    edge: '#6e6658',
    stone: '#efe6d2',
    gate: '#8a8170',
    boss: '🤴',
    bossName: 'The Knight King'
  },
  bonus: {
    path: '#ffd6d6',
    edge: '#b3262c',
    stone: '#ffffff',
    gate: '#2e7d32',
    boss: '👼',
    bossName: 'The Christmas Angel'
  }
};
