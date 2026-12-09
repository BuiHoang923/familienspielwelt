import type { LucideIcon } from 'lucide-react';
import type { ComponentType } from 'react';

export type PlayerId = 'papa' | 'kind1' | 'kind2';

export interface Player {
  id: PlayerId;
  name: string;
  avatar: string;
  /** Alter in Jahren; null = erwachsen. Steuert die Schwierigkeit. */
  age: number | null;
  points: number;
  gamesPlayed: number;
  challengesWon: number;
  /** Auszeichnungs-ID → Anzahl */
  awards: Record<string, number>;
}

/** Spielweise, die vor jedem Spiel gewählt wird. */
export type PlayMode = 'alle' | 'klein' | 'gross' | 'zeit' | 'koop';

export type CategoryId =
  | 'denken'
  | 'lachen'
  | 'kreativ'
  | 'geschick'
  | 'bewegung'
  | 'zusammen'
  | 'quiz'
  | 'challenges';

export interface GameResult {
  /** Persönliche Punkte dieser Runde */
  points: Partial<Record<PlayerId, number>>;
  /** Gemeinsame Teampunkte dieser Runde */
  teamPoints: number;
  /** Wer eine Challenge gewonnen bzw. geschafft hat */
  won?: PlayerId[];
  /** Kurzer Satz für den Spielverlauf, z. B. „8 von 10 Fragen richtig“ */
  summary?: string;
  /** Neuer Rekord o. Ä. */
  highlight?: string;
}

export interface GameProps {
  mode: PlayMode;
  players: Player[];
  onFinish: (result: GameResult) => void;
}

export interface GameDef {
  id: string;
  title: string;
  emoji: string;
  icon: LucideIcon;
  /** Erste Kategorie = Hauptkategorie */
  categories: CategoryId[];
  /** Ein Satz für die Spielkarte */
  short: string;
  /** Regeln, die der Spielleiter vorliest */
  rules: string[];
  /** Typische Dauer in Minuten */
  minutes: number;
  /** Benötigtes Material, falls nötig */
  material?: string;
  component: ComponentType<GameProps>;
}

export interface HistoryEntry {
  id: string;
  gameId: string;
  date: string;
  players: PlayerId[];
  mode: PlayMode;
  points: Partial<Record<PlayerId, number>>;
  teamPoints: number;
  summary?: string;
  awards?: { playerId: PlayerId; awardId: string }[];
}

export type Difficulty = 'leichter' | 'normal' | 'schwerer';
export type Theme = 'hell' | 'dunkel' | 'system';

export interface Settings {
  sound: boolean;
  animations: boolean;
  /** Standard-Spielzeit für Timer in Sekunden */
  defaultSeconds: number;
  difficulty: Difficulty;
  theme: Theme;
  /** Spielregeln automatisch vorlesen (Papa-Modus) */
  readAloud: boolean;
}

export interface CustomClue {
  place: string;
  clue: string;
}

export interface AppState {
  version: 1;
  players: Player[];
  familyPoints: number;
  history: HistoryEntry[];
  favorites: string[];
  /** Rekorde, Schlüssel z. B. "challenge:<text>" oder "wortkette" */
  records: Record<string, number>;
  settings: Settings;
  /** Datum (YYYY-MM-DD) → Familienmission erledigt */
  dailyDone: Record<string, boolean>;
  /** Woche (YYYY-Www) → abgeschlossene Wochen-Challenge-IDs */
  weeklyDone: Record<string, string[]>;
  customClues: CustomClue[];
}
