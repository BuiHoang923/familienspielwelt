import { useStore } from '../store/store';
import { levelsFor, levelsForGroup } from '../store/logic';
import type { Level } from '../types/content';
import type { PlayMode, Player } from '../types/app';

/** Schwierigkeitsstufen für einen Spieler bzw. für die ganze Gruppe. */
export function useLevels(mode: PlayMode) {
  const { state } = useStore();
  const diff = state.settings.difficulty;
  return {
    forPlayer: (p: Player): Level[] => levelsFor(p.age, mode, diff),
    forGroup: (players: Player[]): Level[] => levelsForGroup(players, mode, diff),
    defaultSeconds: state.settings.defaultSeconds,
  };
}

export const levelLabel: Record<Level, string> = { 1: 'leicht', 2: 'mittel', 3: 'knifflig' };
export const levelColor: Record<Level, string> = {
  1: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200',
  2: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  3: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
};
