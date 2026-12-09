import type { Level, WeeklyChallenge } from '../types/content';
import type {
  AppState,
  CategoryId,
  Difficulty,
  GameResult,
  HistoryEntry,
  PlayMode,
  Player,
  PlayerId,
  Settings,
} from '../types/app';
import { weekKey } from '../utils/date';

export const AWARD_POINTS = 3;
export const DAILY_POINTS = 5;
export const WEEKLY_POINTS = 15;

export const defaultSettings: Settings = {
  sound: true,
  animations: true,
  defaultSeconds: 60,
  difficulty: 'normal',
  theme: 'hell',
  readAloud: false,
};

export function defaultPlayers(): Player[] {
  const base = { points: 0, gamesPlayed: 0, challengesWon: 0, awards: {} };
  return [
    { id: 'papa', name: 'Papa', avatar: '🦁', age: null, ...base },
    { id: 'kind1', name: 'Kind 1', avatar: '🐰', age: 6, ...base },
    { id: 'kind2', name: 'Kind 2', avatar: '🦊', age: 12, ...base },
  ];
}

export function defaultState(): AppState {
  return {
    version: 1,
    players: defaultPlayers(),
    familyPoints: 0,
    history: [],
    favorites: [],
    records: {},
    settings: { ...defaultSettings },
    dailyDone: {},
    weeklyDone: {},
    customClues: [],
  };
}

/** Liest einen gespeicherten Stand und ergänzt fehlende Felder, statt ihn zu verwerfen. */
export function migrateState(raw: unknown): AppState {
  const def = defaultState();
  if (!raw || typeof raw !== 'object') return def;
  const r = raw as Partial<AppState>;
  const players = def.players.map((p) => {
    const saved = Array.isArray(r.players) ? r.players.find((s) => s?.id === p.id) : undefined;
    return saved ? { ...p, ...saved, awards: { ...(saved.awards ?? {}) } } : p;
  });
  return {
    ...def,
    ...r,
    version: 1,
    players,
    settings: { ...def.settings, ...(r.settings && typeof r.settings === 'object' ? r.settings : {}) },
    history: Array.isArray(r.history) ? r.history : [],
    favorites: Array.isArray(r.favorites) ? r.favorites : [],
    records: r.records && typeof r.records === 'object' ? r.records : {},
    dailyDone: r.dailyDone && typeof r.dailyDone === 'object' ? r.dailyDone : {},
    weeklyDone: r.weeklyDone && typeof r.weeklyDone === 'object' ? r.weeklyDone : {},
    customClues: Array.isArray(r.customClues) ? r.customClues : [],
  };
}

export interface FinishInput {
  gameId: string;
  mode: PlayMode;
  playerIds: PlayerId[];
  result: GameResult;
  awards: { playerId: PlayerId; awardId: string }[];
  id: string;
  date: string;
}

/** Summe aller Punkte einer Runde (persönlich + Team + Auszeichnungen) – fließt in die Familienpunkte. */
export function roundFamilyPoints(result: GameResult, awardCount: number): number {
  const personal = Object.values(result.points).reduce((a, b) => a + (b ?? 0), 0);
  return personal + result.teamPoints + awardCount * AWARD_POINTS;
}

export function applyFinish(state: AppState, input: FinishInput): AppState {
  const { result, awards, playerIds } = input;
  const players = state.players.map((p) => {
    if (!playerIds.includes(p.id)) return p;
    const myAwards = awards.filter((a) => a.playerId === p.id);
    const newAwards = { ...p.awards };
    for (const a of myAwards) newAwards[a.awardId] = (newAwards[a.awardId] ?? 0) + 1;
    return {
      ...p,
      points: p.points + (result.points[p.id] ?? 0) + myAwards.length * AWARD_POINTS,
      gamesPlayed: p.gamesPlayed + 1,
      challengesWon: p.challengesWon + (result.won?.includes(p.id) ? 1 : 0),
      awards: newAwards,
    };
  });
  const entry: HistoryEntry = {
    id: input.id,
    gameId: input.gameId,
    date: input.date,
    players: playerIds,
    mode: input.mode,
    points: result.points,
    teamPoints: result.teamPoints,
    summary: result.summary,
    awards: awards.length ? awards : undefined,
  };
  return {
    ...state,
    players,
    familyPoints: state.familyPoints + roundFamilyPoints(result, awards.length),
    history: [entry, ...state.history].slice(0, 500),
  };
}

/** Welche Schwierigkeitsstufen ein Spieler in diesem Modus bekommt. */
export function levelsFor(age: number | null, mode: PlayMode, difficulty: Difficulty): Level[] {
  let base: Level[];
  if (mode === 'klein') base = [1];
  else if (mode === 'gross') base = [2, 3];
  else if (age !== null && age <= 8) base = [1];
  else if (age !== null && age <= 10) base = [1, 2];
  else base = [2, 3];

  if (difficulty === 'leichter') {
    if (base.includes(3)) return [1, 2];
    return [1];
  }
  if (difficulty === 'schwerer') {
    if (base.length === 1 && base[0] === 1) return [1, 2];
    if (base.includes(1)) return [2, 3];
    return [3];
  }
  return base;
}

/** Stufen für Aufgaben, die alle gemeinsam lösen (z. B. Fehler finden, Missionen). */
export function levelsForGroup(players: Player[], mode: PlayMode, difficulty: Difficulty): Level[] {
  if (mode === 'klein' || mode === 'gross') return levelsFor(null, mode, difficulty);
  const youngest = players.reduce<number | null>((min, p) => {
    if (p.age === null) return min;
    return min === null ? p.age : Math.min(min, p.age);
  }, null);
  if (youngest !== null && youngest <= 8) return difficulty === 'schwerer' ? [1, 2] : difficulty === 'leichter' ? [1] : [1, 2];
  return levelsFor(youngest, mode, difficulty);
}

export function weeklyProgress(
  history: HistoryEntry[],
  challenge: WeeklyChallenge,
  gameCategories: Record<string, CategoryId[]>,
  week: string = weekKey(),
): number {
  const entries = history.filter((h) => weekKey(new Date(h.date)) === week);
  switch (challenge.metric) {
    case 'spiele':
      return entries.length;
    case 'verschiedene':
      return new Set(entries.map((e) => e.gameId)).size;
    case 'teamPunkte':
      return entries.reduce(
        (sum, e) => sum + e.teamPoints + Object.values(e.points).reduce((a, b) => a + (b ?? 0), 0),
        0,
      );
    case 'kategorie':
      return entries.filter((e) => challenge.category && gameCategories[e.gameId]?.includes(challenge.category as CategoryId)).length;
  }
}

/** Bingo: Indizes der vollständigen Reihen, Spalten und Diagonalen. */
export function bingoLines(checked: boolean[], size: number): number[][] {
  const lines: number[][] = [];
  for (let r = 0; r < size; r++) lines.push(Array.from({ length: size }, (_, c) => r * size + c));
  for (let c = 0; c < size; c++) lines.push(Array.from({ length: size }, (_, r) => r * size + c));
  lines.push(Array.from({ length: size }, (_, i) => i * size + i));
  lines.push(Array.from({ length: size }, (_, i) => i * size + (size - 1 - i)));
  return lines.filter((l) => l.every((i) => checked[i]));
}

/** Vergibt nachträglich eine Auszeichnung für einen bereits gespeicherten Spielverlauf-Eintrag. */
export function applyAward(state: AppState, entryId: string, playerId: PlayerId, awardId: string): AppState {
  const entry = state.history.find((h) => h.id === entryId);
  if (!entry) return state;
  if (entry.awards?.some((a) => a.playerId === playerId && a.awardId === awardId)) return state;
  return {
    ...state,
    familyPoints: state.familyPoints + AWARD_POINTS,
    players: state.players.map((p) =>
      p.id === playerId
        ? { ...p, points: p.points + AWARD_POINTS, awards: { ...p.awards, [awardId]: (p.awards[awardId] ?? 0) + 1 } }
        : p,
    ),
    history: state.history.map((h) => (h.id === entryId ? { ...h, awards: [...(h.awards ?? []), { playerId, awardId }] } : h)),
  };
}
