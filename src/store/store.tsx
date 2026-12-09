import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, type ReactNode } from 'react';
import type { AppState, CustomClue, Player, PlayerId, Settings } from '../types/app';
import { DAILY_POINTS, WEEKLY_POINTS, applyAward, applyFinish, defaultPlayers, defaultState, migrateState, type FinishInput } from './logic';
import { setSoundEnabled } from '../utils/sound';

const STORAGE_KEY = 'familienspielwelt:v1';

type Action =
  | { type: 'finish'; input: FinishInput }
  | { type: 'award'; entryId: string; playerId: PlayerId; awardId: string }
  | { type: 'updatePlayer'; id: PlayerId; patch: Partial<Pick<Player, 'name' | 'avatar' | 'age'>> }
  | { type: 'toggleFavorite'; gameId: string }
  | { type: 'settings'; patch: Partial<Settings> }
  | { type: 'toggleDaily'; day: string }
  | { type: 'claimWeekly'; week: string; id: string }
  | { type: 'record'; key: string; value: number }
  | { type: 'addClue'; clue: CustomClue }
  | { type: 'removeClue'; index: number }
  | { type: 'resetPoints' }
  | { type: 'resetHistory' }
  | { type: 'resetAll' };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'finish':
      return applyFinish(state, action.input);
    case 'award':
      return applyAward(state, action.entryId, action.playerId, action.awardId);
    case 'updatePlayer':
      return { ...state, players: state.players.map((p) => (p.id === action.id ? { ...p, ...action.patch } : p)) };
    case 'toggleFavorite': {
      const has = state.favorites.includes(action.gameId);
      return { ...state, favorites: has ? state.favorites.filter((f) => f !== action.gameId) : [...state.favorites, action.gameId] };
    }
    case 'settings':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'toggleDaily': {
      const done = !state.dailyDone[action.day];
      return {
        ...state,
        dailyDone: { ...state.dailyDone, [action.day]: done },
        familyPoints: Math.max(0, state.familyPoints + (done ? DAILY_POINTS : -DAILY_POINTS)),
      };
    }
    case 'claimWeekly': {
      const list = state.weeklyDone[action.week] ?? [];
      if (list.includes(action.id)) return state;
      return {
        ...state,
        weeklyDone: { ...state.weeklyDone, [action.week]: [...list, action.id] },
        familyPoints: state.familyPoints + WEEKLY_POINTS,
      };
    }
    case 'record':
      return { ...state, records: { ...state.records, [action.key]: action.value } };
    case 'addClue':
      return { ...state, customClues: [...state.customClues, action.clue] };
    case 'removeClue':
      return { ...state, customClues: state.customClues.filter((_, i) => i !== action.index) };
    case 'resetPoints': {
      const fresh = defaultPlayers();
      return {
        ...state,
        familyPoints: 0,
        dailyDone: {},
        weeklyDone: {},
        records: {},
        players: state.players.map((p) => {
          const f = fresh.find((x) => x.id === p.id)!;
          return { ...p, points: f.points, gamesPlayed: f.gamesPlayed, challengesWon: f.challengesWon, awards: {} };
        }),
      };
    }
    case 'resetHistory':
      return { ...state, history: [] };
    case 'resetAll':
      return defaultState();
  }
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return migrateState(raw ? JSON.parse(raw) : null);
  } catch {
    return defaultState();
  }
}

interface Store {
  state: AppState;
  dispatch: (a: Action) => void;
  player: (id: PlayerId) => Player;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* Speicher voll oder gesperrt – Spiel läuft trotzdem weiter */
    }
  }, [state]);

  useEffect(() => setSoundEnabled(state.settings.sound), [state.settings.sound]);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const dark =
        state.settings.theme === 'dunkel' ||
        (state.settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
      root.classList.toggle('dark', dark);
    };
    apply();
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [state.settings.theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('no-anim', !state.settings.animations);
  }, [state.settings.animations]);

  const player = useCallback((id: PlayerId) => state.players.find((p) => p.id === id)!, [state.players]);
  const value = useMemo(() => ({ state, dispatch, player }), [state, player]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error('useStore außerhalb von StoreProvider');
  return s;
}

