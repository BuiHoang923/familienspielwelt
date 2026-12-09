import type { GameResult, PlayMode, PlayerId } from '../types/app';
import { uid } from '../utils/random';
import type { FinishInput } from './logic';

/** Speichert eine beendete Runde und gibt die ID des Verlaufseintrags zurück. */
export function applyFinishInput(
  dispatch: (a: { type: 'finish'; input: FinishInput }) => void,
  gameId: string,
  mode: PlayMode,
  playerIds: PlayerId[],
  result: GameResult,
): string {
  const id = uid();
  dispatch({ type: 'finish', input: { id, date: new Date().toISOString(), gameId, mode, playerIds, result, awards: [] } });
  return id;
}
