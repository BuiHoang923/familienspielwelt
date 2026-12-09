/**
 * Inhaltstypen der FamilienSpielwelt.
 *
 * Schwierigkeitsstufe (`level`):
 *   1 = einfach  – das 6-jährige Kind schafft es allein
 *   2 = mittel   – für beide Kinder machbar
 *   3 = knifflig – fordert das 12-jährige Kind (und Papa)
 */
export type Level = 1 | 2 | 3;

/** Ein Begriff für Pantomime, Wer bin ich?, Zeichnen & Raten oder Geräusche-Raten. */
export interface Term {
  text: string;
  level: Level;
  /** Themenkategorie, z. B. "Tiere", "Berufe". */
  cat: string;
}

export interface QuizQuestion {
  q: string;
  /** 3 oder 4 Antwortmöglichkeiten. */
  options: string[];
  /** Index der richtigen Antwort in `options`. */
  answer: number;
  /** Kurze, kindgerechte Erklärung (1–2 Sätze). */
  explain: string;
  level: Level;
  cat: QuizCategory;
}

export type QuizCategory =
  | 'Allgemeinwissen'
  | 'Tiere'
  | 'Natur'
  | 'Welt & Länder'
  | 'Wissenschaft'
  | 'Mathematik'
  | 'Sprache'
  | 'Schätzfragen'
  | 'Kinderwissen'
  | 'Knifflig';

/** „Was wäre dir lieber?“ – zwei Möglichkeiten, ohne „Lieber“ und ohne Fragezeichen. */
export interface WouldYouRather {
  a: string;
  b: string;
}

export interface Challenge {
  text: string;
  level: Level;
  /** true = alle zusammen als Team, false = jeder für sich nacheinander. */
  team: boolean;
  /** Was gezählt wird: Anzahl (z. B. Tiere genannt), Sekunden (z. B. auf einem Bein) oder nur geschafft/nicht geschafft. */
  measure: 'anzahl' | 'sekunden' | 'geschafft';
  /** Dauer des Countdowns in Sekunden (meist 60). Bei measure 'sekunden' die Höchstdauer. */
  seconds: number;
  /** Was man braucht, z. B. "Papier, Papierkorb". Leer lassen, wenn nichts nötig ist. */
  material?: string;
}

export interface StoryElements {
  starts: string[];
  figures: string[];
  places: string[];
  problems: string[];
  twists: string[];
  endings: string[];
}

export interface BingoTask {
  text: string;
  emoji: string;
}

/** Ein Hinweis der Schatzsuche – nur sichere, gut erreichbare Verstecke in der Wohnung. */
export interface TreasureClue {
  /** Kurzer Ortsname, den Papa beim Verstecken sieht, z. B. "Sofa (unter einem Kissen)". */
  place: string;
  /** Das Rätsel, das die Kinder lesen/hören. Endet mit einer Frage. */
  clue: string;
  level: Level;
}

export type MissionStep =
  | { kind: 'aufgabe'; text: string }
  | { kind: 'raetsel'; text: string; answer: string; hint: string }
  | { kind: 'code'; text: string; /** verschlüsselter Text */ cipher: string; /** Klartext-Lösung, Großbuchstaben */ answer: string; hint: string };

export interface Mission {
  title: string;
  emoji: string;
  level: Level;
  /** Einleitung im Agenten-Ton, 1–3 Sätze. */
  briefing: string;
  steps: MissionStep[];
}

/** Ein Element einer Bildszene für „Fehler finden“. Koordinaten im viewBox 0 0 400 300, (x, y) ist der Mittelpunkt. */
export interface SceneItem {
  e: string;
  x: number;
  y: number;
  /** Schriftgröße in viewBox-Einheiten, typischerweise 24–60. */
  s: number;
}

export type SpotDiff =
  | { kind: 'remove'; i: number }
  | { kind: 'swap'; i: number; e: string }
  | { kind: 'size'; i: number; s: number }
  | { kind: 'move'; i: number; x: number; y: number }
  | { kind: 'add'; e: string; x: number; y: number; s: number };

export interface SpotPuzzle {
  title: string;
  level: Level;
  /** Himmel-/Hintergrundfarbe (CSS-Farbe). */
  sky: string;
  /** Optionaler Boden: Farbe und Oberkante (y). */
  ground?: { color: string; y: number };
  items: SceneItem[];
  diffs: SpotDiff[];
}

export interface Award {
  id: string;
  title: string;
  emoji: string;
}

export interface FamilyMissionOfDay {
  text: string;
  emoji: string;
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  description: string;
  /** Wie viele Male in der Woche erfüllt werden muss. */
  target: number;
  /** Welche Aktion zählt: Spiele spielen, verschiedene Spiele, Team-Siege, Kategorie. */
  metric: 'spiele' | 'verschiedene' | 'teamPunkte' | 'kategorie';
  /** Bei metric 'kategorie': Kategorie-ID. */
  category?: string;
}
