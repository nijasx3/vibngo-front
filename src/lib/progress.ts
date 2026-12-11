import { trophiesData } from '../api/mockApi';
import type { Finish } from '../types';

export const TROPHIES = trophiesData.list;
export const trophyById = (id: string) => TROPHIES.find((t) => t.id === id);
export const trophyImg = (id: string, finish: Finish) => `trophies/${id}-${finish}.png`;
export const finishLabel = (f: Finish) => trophiesData.finishLabel[f];

/** Niveau, XP dans le niveau et palier suivant : 100 XP par niveau (seul le palier 1 → 2 vient du design). */
export function levelOf(xp: number) {
  const step = trophiesData.levelXp;
  const level = 1 + Math.floor(xp / step);
  return { level, xp, next: level * step, ratio: (xp % step) / step };
}
