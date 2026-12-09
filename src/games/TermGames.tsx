import type { GameProps } from '../types/app';
import { TermGame } from './TermGame';
import { pantomimeTerms } from '../data/pantomime';
import { whoAmITerms } from '../data/whoami';
import { drawingPrompts } from '../data/drawing';
import { soundTerms } from '../data/sounds';

export function Pantomime(props: GameProps) {
  return (
    <TermGame
      {...props}
      config={{ terms: pantomimeTerms, verb: 'stellt dar – ohne Worte!', secretFrom: 'actor', color: 'from-orange-400 to-pink-500', emoji: '🎭' }}
    />
  );
}

export function WhoAmI(props: GameProps) {
  return (
    <TermGame
      {...props}
      config={{
        terms: whoAmITerms,
        verb: 'rät – die anderen antworten nur mit Ja oder Nein',
        secretFrom: 'others',
        color: 'from-violet-500 to-blue-500',
        emoji: '🤔',
        tip: 'Nur Ja/Nein-Antworten!',
        seconds: 120,
      }}
    />
  );
}

export function Drawing(props: GameProps) {
  return (
    <TermGame
      {...props}
      config={{ terms: drawingPrompts, verb: 'zeichnet auf Papier', secretFrom: 'actor', color: 'from-pink-400 to-yellow-400', emoji: '✏️', tip: 'Keine Buchstaben, keine Zahlen!' }}
    />
  );
}

export function Sounds(props: GameProps) {
  return (
    <TermGame
      {...props}
      config={{ terms: soundTerms, verb: 'macht ein Geräusch', secretFrom: 'actor', color: 'from-teal-400 to-sky-500', emoji: '🔊', tip: 'Nur Geräusche – keine Wörter!', seconds: 45 }}
    />
  );
}
