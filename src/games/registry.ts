import { BookOpen, Brain, CircleHelp, Drama, Grid3x3, KeyRound, Link2, Map, MessageCircleQuestion, Pencil, Scale, ScanSearch, Swords, Timer, Volume2 } from 'lucide-react';
import type { CategoryId, GameDef } from '../types/app';
import { Pantomime, WhoAmI, Drawing, Sounds } from './TermGames';
import { Quiz } from './Quiz';
import { WouldYouRather } from './WouldYouRather';
import { Bingo } from './Bingo';
import { Treasure } from './Treasure';
import { Challenge60 } from './Challenge60';
import { Stories } from './Stories';
import { WordChain } from './WordChain';
import { TwentyQuestions } from './TwentyQuestions';
import { SpotDifference } from './SpotDifference';
import { FamilyDuel } from './FamilyDuel';
import { Mission } from './Mission';

export const categories: { id: CategoryId; title: string; emoji: string; color: string; desc: string }[] = [
  { id: 'denken', title: 'Rätseln & Denken', emoji: '🧩', color: 'from-blue-500 to-indigo-500', desc: 'Knobeln, kombinieren, Köpfe zusammenstecken' },
  { id: 'lachen', title: 'Lachen & Raten', emoji: '😂', color: 'from-orange-400 to-pink-500', desc: 'Albern sein und gemeinsam raten' },
  { id: 'kreativ', title: 'Kreativität', emoji: '🎨', color: 'from-pink-400 to-yellow-400', desc: 'Zeichnen, erfinden, erzählen' },
  { id: 'geschick', title: 'Geschicklichkeit', emoji: '🤹', color: 'from-yellow-400 to-orange-500', desc: 'Ruhige Hand und schnelle Finger' },
  { id: 'bewegung', title: 'Bewegung', emoji: '🏃', color: 'from-green-400 to-teal-500', desc: 'Aufstehen, suchen, bewegen' },
  { id: 'zusammen', title: 'Zusammenarbeit', emoji: '🤝', color: 'from-teal-400 to-sky-500', desc: 'Nur gemeinsam schafft ihr es' },
  { id: 'quiz', title: 'Quiz & Wissen', emoji: '🧠', color: 'from-violet-500 to-blue-500', desc: 'Wissen testen, Neues lernen' },
  { id: 'challenges', title: 'Familien-Challenges', emoji: '🏆', color: 'from-amber-400 to-red-500', desc: 'Mutproben, Missionen und Duelle' },
];

export const games: GameDef[] = [
  {
    id: 'pantomime', title: 'Pantomime', emoji: '🎭', icon: Drama, categories: ['lachen', 'bewegung'], minutes: 15,
    short: 'Begriffe ohne Worte darstellen – die anderen raten.',
    rules: ['Wer dran ist, deckt die Karte auf – die anderen schauen weg.', 'Den Begriff ohne Worte und ohne Geräusche darstellen.', 'Wer richtig rät, bekommt einen Punkt – und die darstellende Person auch.'],
    component: Pantomime,
  },
  {
    id: 'whoami', title: 'Wer bin ich?', emoji: '🤔', icon: CircleHelp, categories: ['denken', 'lachen'], minutes: 15,
    short: 'Rate, wer oder was du bist – mit Ja/Nein-Fragen.',
    rules: ['Die ratende Person hält das Gerät an die Stirn oder schließt die Augen.', 'Die anderen lesen die Karte und beantworten nur mit Ja oder Nein.', 'Wird es erraten, gibt es Punkte für alle Beteiligten.'],
    component: WhoAmI,
  },
  {
    id: 'quiz', title: 'Familienquiz', emoji: '🧠', icon: Brain, categories: ['quiz', 'denken'], minutes: 15,
    short: 'Fragen für jedes Alter – leichte und knifflige im Wechsel.',
    rules: ['Jede Person bekommt Fragen, die zu ihrem Alter passen.', 'Einmal pro Runde dürfen zwei falsche Antworten weggenommen werden (Joker).', 'Haben alle in einer Runde richtig, gibt es einen Team-Bonus.'],
    component: Quiz,
  },
  {
    id: 'wouldyourather', title: 'Was wäre dir lieber?', emoji: '🤷', icon: Scale, categories: ['lachen', 'zusammen'], minutes: 10,
    short: 'Zwei verrückte Möglichkeiten – wofür entscheidest du dich?',
    rules: ['Alle wählen links oder rechts.', 'Dann erklärt jede Person in einem Satz, warum.', 'Es gibt kein Richtig oder Falsch – Erklären bringt Team-Punkte.'],
    component: WouldYouRather,
  },
  {
    id: 'drawing', title: 'Zeichnen & Raten', emoji: '✏️', icon: Pencil, categories: ['kreativ', 'lachen'], minutes: 20, material: 'Papier und Stifte',
    short: 'Zeichne den Begriff – die anderen erraten ihn.',
    rules: ['Nur die zeichnende Person schaut auf die Karte.', 'Keine Buchstaben und keine Zahlen im Bild!', 'Wer es errät, bekommt einen Punkt – und die zeichnende Person auch.'],
    component: Drawing,
  },
  {
    id: 'bingo', title: 'Familien-Bingo', emoji: '🎯', icon: Grid3x3, categories: ['zusammen', 'challenges'], minutes: 20,
    short: 'Aufgaben erfüllen und abhaken – drei in einer Reihe!',
    rules: ['Jedes Feld ist eine kleine Aufgabe.', 'Wer sie erfüllt hat, tippt das Feld an.', 'Eine volle Reihe, Spalte oder Diagonale ist ein Bingo.'],
    component: Bingo,
  },
  {
    id: 'treasure', title: 'Schatzsuche', emoji: '🗺️', icon: Map, categories: ['bewegung', 'zusammen'], minutes: 25, material: 'Zettel, Stift und ein kleiner Schatz',
    short: 'Rätsel lösen, Hinweise finden – bis zum Schatz!',
    rules: ['Papa versteckt vorher Zettel an sicheren Orten – die App sagt, wo.', 'Die App liest den ersten Hinweis vor.', 'Wer das Versteck findet, tippt „Gefunden“ und bekommt den nächsten Hinweis.'],
    component: Treasure,
  },
  {
    id: 'challenge60', title: '60-Sekunden-Challenge', emoji: '⏱️', icon: Timer, categories: ['challenges', 'geschick', 'bewegung'], minutes: 10,
    short: 'Kurze Aufgaben gegen die Uhr – Rekorde sammeln.',
    rules: ['Die App nennt eine Aufgabe und startet den Countdown.', 'Zählt gemeinsam oder nacheinander.', 'Eure Rekorde werden gespeichert.'],
    component: Challenge60,
  },
  {
    id: 'stories', title: 'Geschichten-Maschine', emoji: '📖', icon: BookOpen, categories: ['kreativ', 'zusammen'], minutes: 15,
    short: 'Eine Geschichte gemeinsam erfinden – Satz für Satz.',
    rules: ['Die App gibt einen Anfang vor.', 'Reihum erzählt jede Person einen Satz weiter.', 'Zufällige Figuren, Orte und Überraschungen bringen neue Ideen.'],
    component: Stories,
  },
  {
    id: 'sounds', title: 'Geräusche-Raten', emoji: '🔊', icon: Volume2, categories: ['lachen'], minutes: 10,
    short: 'Mach das Geräusch nach – wer errät es?',
    rules: ['Wer dran ist, deckt die Karte auf.', 'Das Geräusch mit Mund, Händen oder Gegenständen nachmachen – keine Wörter!', 'Wer richtig rät, bekommt einen Punkt.'],
    component: Sounds,
  },
  {
    id: 'wordchain', title: 'Wortkette', emoji: '🔗', icon: Link2, categories: ['denken'], minutes: 10,
    short: 'Das nächste Wort beginnt mit dem letzten Buchstaben.',
    rules: ['Haus → Sonne → Elefant → Tiger …', 'Kein Wort darf zweimal vorkommen.', 'Wem nichts mehr einfällt, scheidet aus – oder ihr bauen gemeinsam die längste Kette.'],
    component: WordChain,
  },
  {
    id: 'twentyq', title: '20 Fragen', emoji: '❓', icon: MessageCircleQuestion, categories: ['denken'], minutes: 15,
    short: 'Denk dir etwas aus – die anderen fragen höchstens 20 Mal.',
    rules: ['Eine Person denkt sich einen Gegenstand, ein Tier oder eine Person aus.', 'Die anderen stellen Ja-/Nein-Fragen – die App zählt mit.', 'Nach 20 Fragen wird aufgelöst.'],
    component: TwentyQuestions,
  },
  {
    id: 'spot', title: 'Fehler finden', emoji: '🔍', icon: ScanSearch, categories: ['denken', 'zusammen'], minutes: 15,
    short: 'Zwei Bilder, ein paar Unterschiede – wer sieht sie?',
    rules: ['Vergleicht die beiden Bilder.', 'Tippt im zweiten Bild auf jeden Unterschied.', 'Gemeinsam suchen bringt Team-Punkte.'],
    component: SpotDifference,
  },
  {
    id: 'duel', title: 'Familien-Duell', emoji: '⚔️', icon: Swords, categories: ['challenges', 'lachen', 'geschick'], minutes: 25,
    short: 'Bunte Mini-Spiele reihum – mit lustiger Auswertung.',
    rules: ['Reihum ist jede Person mit einem Mini-Spiel dran.', 'Quiz, Pantomime, Zeichnen, Schätzen, Wörter und Geschicklichkeit wechseln sich ab.', 'Anfeuern bringt Team-Punkte!'],
    component: FamilyDuel,
  },
  {
    id: 'mission', title: 'Geheimagenten-Mission', emoji: '🕵️', icon: KeyRound, categories: ['zusammen', 'denken', 'challenges'], minutes: 20, material: 'Stift und Papier',
    short: 'Eine gemeinsame Mission mit Rätseln und Geheimcodes.',
    rules: ['Wählt eine Mission – sie hat mehrere Aufgaben.', 'Löst Rätsel, entschlüsselt Geheimcodes und erledigt Aufträge.', 'Nur gemeinsam schafft ihr die Mission.'],
    component: Mission,
  },
];

export const gameById = (id: string) => games.find((g) => g.id === id);
export const gameCategoryMap: Record<string, CategoryId[]> = Object.fromEntries(games.map((g) => [g.id, g.categories]));
