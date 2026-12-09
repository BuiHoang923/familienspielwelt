import { useRef, useState } from 'react';
import { Dices, Flag, RefreshCw } from 'lucide-react';
import type { GameProps } from '../types/app';
import { storyElements } from '../data/stories';
import { Deck, pick } from '../utils/random';
import { Avatar, Button, Card, TurnBanner } from '../components/ui';
import { EndButton } from '../components/game-ui';
import { sound } from '../utils/sound';

type Kind = 'figures' | 'places' | 'problems' | 'twists' | 'endings';
const KINDS: { id: Kind; label: string; emoji: string }[] = [
  { id: 'figures', label: 'Hauptfigur', emoji: '🧙' },
  { id: 'places', label: 'Ort', emoji: '🏰' },
  { id: 'problems', label: 'Problem', emoji: '⚠️' },
  { id: 'twists', label: 'Überraschung', emoji: '🎁' },
  { id: 'endings', label: 'Ende', emoji: '🏁' },
];

export function Stories({ players, onFinish }: GameProps) {
  const startDeck = useRef(new Deck(storyElements.starts));
  const decks = useRef<Record<Kind, Deck<string>>>({
    figures: new Deck(storyElements.figures),
    places: new Deck(storyElements.places),
    problems: new Deck(storyElements.problems),
    twists: new Deck(storyElements.twists),
    endings: new Deck(storyElements.endings),
  });
  const [start, setStart] = useState(() => startDeck.current.draw()!);
  const [turn, setTurn] = useState(0);
  const [sentences, setSentences] = useState(0);
  const [extra, setExtra] = useState<{ kind: Kind; text: string } | null>(null);
  const [ending, setEnding] = useState(false);
  const player = players[turn % players.length];
  const minSentences = players.length * 2;

  const sentenceDone = () => {
    sound.success();
    setSentences((s) => s + 1);
    setTurn((t) => t + 1);
    setExtra(null);
  };

  const finish = () => {
    onFinish({
      points: {},
      teamPoints: Math.min(10, 2 + sentences),
      summary: `Geschichte mit ${sentences} Sätzen erfunden`,
    });
  };

  const roll = (kind: Kind) => setExtra({ kind, text: decks.current[kind].draw()! });
  const surprise = () => roll(pick(KINDS.filter((k) => k.id !== 'endings')).id);

  return (
    <div className="flex flex-col gap-5">
      <Card className="p-5">
        <p className="mb-1 text-sm font-bold text-muted">Der Anfang</p>
        <p className="text-2xl font-extrabold leading-snug">{start}</p>
        <Button variant="ghost" icon={RefreshCw} className="mt-2 -ml-3" onClick={() => { if (sentences === 0) setStart(startDeck.current.draw()!); }} disabled={sentences > 0}>
          Anderer Anfang
        </Button>
      </Card>

      <TurnBanner
        player={player}
        text={sentences === 0 ? <>{player.name} setzt den Satz fort</> : <>{player.name} erzählt weiter</>}
        right={<span className="text-sm font-bold text-muted tabular-nums">{sentences} Sätze</span>}
      />

      <div>
        <p className="mb-2 text-sm font-extrabold uppercase tracking-wide text-muted">Zufälliges Element einbauen</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {KINDS.filter((k) => k.id !== 'endings' || ending || sentences >= minSentences).map((k) => (
            <Button key={k.id} variant="secondary" onClick={() => roll(k.id)}>
              <span aria-hidden>{k.emoji}</span> {k.label}
            </Button>
          ))}
          <Button variant="teal" icon={Dices} onClick={surprise}>Überrasch uns</Button>
        </div>
      </div>

      {extra && (
        <div key={extra.text} className="anim-pop rounded-3xl bg-gradient-to-br from-violet-500 to-pink-500 p-5 text-center text-white shadow-lg">
          <p className="text-sm font-bold opacity-90">{KINDS.find((k) => k.id === extra.kind)?.label}</p>
          <p className="text-2xl font-black">{extra.text}</p>
        </div>
      )}

      <p className="rounded-2xl bg-soft p-3 text-center text-sm font-semibold text-muted">
        Erzähle einen Satz (oder zwei), dann geht es reihum weiter. Ideen von allen sind willkommen!
      </p>

      <Button size="xl" block onClick={sentenceDone}>
        Satz erzählt – nächste Person
      </Button>

      <div className="flex justify-center gap-2">
        {players.map((p) => <Avatar key={p.id} player={p} size="sm" ring={p.id === player.id} />)}
      </div>

      {sentences >= minSentences && (
        <Button size="lg" variant="warm" icon={Flag} block onClick={() => { setEnding(true); roll('endings'); }}>
          Zum Ende kommen
        </Button>
      )}
      {sentences >= minSentences && <Button size="lg" variant="success" block onClick={finish}>Geschichte ist fertig! 📖</Button>}
      <EndButton onClick={finish} />
    </div>
  );
}
