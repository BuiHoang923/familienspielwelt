import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import type { GameProps, PlayerId } from '../types/app';
import { bingoTasks } from '../data/bingo';
import { shuffle } from '../utils/random';
import { bingoLines } from '../store/logic';
import { Avatar, Button, Chip } from '../components/ui';
import { EndButton, SetupBlock } from '../components/game-ui';
import { Confetti } from '../components/Confetti';
import { sound, vibrate } from '../utils/sound';

type Mode = 'team' | 'einzeln';

function makeCard(size: number) {
  return shuffle(bingoTasks).slice(0, size * size);
}

export function Bingo({ mode, players, onFinish }: GameProps) {
  const [size, setSize] = useState(3);
  const [kind, setKind] = useState<Mode>(mode === 'koop' || mode === 'zeit' ? 'team' : 'team');
  const [started, setStarted] = useState(false);
  const [card, setCard] = useState(() => makeCard(3));
  const [by, setBy] = useState<(PlayerId | 'team' | null)[]>([]);
  const [who, setWho] = useState<PlayerId>(players[0].id);
  const [celebrated, setCelebrated] = useState(0);

  const checked = useMemo(() => by.map((b) => b !== null), [by]);
  const lines = useMemo(() => bingoLines(checked, size), [checked, size]);
  const full = checked.length > 0 && checked.every(Boolean);
  const won = lines.length > 0;

  const begin = () => {
    const c = makeCard(size);
    setCard(c);
    setBy(c.map(() => null));
    setCelebrated(0);
    setStarted(true);
  };

  const toggle = (i: number) => {
    sound.tap();
    setBy((prev) => {
      const next = [...prev];
      next[i] = prev[i] === null ? (kind === 'team' ? 'team' : who) : null;
      if (prev[i] === null) {
        const l = bingoLines(next.map((b) => b !== null), size).length;
        if (l > celebrated) {
          setCelebrated(l);
          sound.fanfare();
          vibrate([100, 60, 100]);
        }
      }
      return next;
    });
  };

  const finish = () => {
    const pts: Partial<Record<PlayerId, number>> = {};
    let team = 0;
    for (const b of by) {
      if (b === 'team') team += 1;
      else if (b) pts[b] = (pts[b] ?? 0) + 1;
    }
    team += lines.length * 3 + (full ? 5 : 0);
    const best = Math.max(0, ...Object.values(pts).map((v) => v ?? 0));
    onFinish({
      points: pts,
      teamPoints: team,
      won: kind === 'einzeln' && best > 0 ? (Object.keys(pts) as PlayerId[]).filter((k) => pts[k] === best) : [],
      summary: `${by.filter(Boolean).length} Felder, ${lines.length} Bingo-${lines.length === 1 ? 'Reihe' : 'Reihen'}`,
    });
  };

  if (!started) {
    return (
      <div className="flex flex-col gap-6">
        <SetupBlock title="Spielfeld">
          <Chip active={size === 3} onClick={() => setSize(3)}>3 × 3 (schnell)</Chip>
          <Chip active={size === 4} onClick={() => setSize(4)}>4 × 4 (länger)</Chip>
        </SetupBlock>
        <SetupBlock title="Spielart">
          <Chip active={kind === 'team'} onClick={() => setKind('team')}>Team-Bingo</Chip>
          <Chip active={kind === 'einzeln'} onClick={() => setKind('einzeln')}>Einzel-Bingo</Chip>
        </SetupBlock>
        <p className="rounded-2xl bg-soft p-4 text-sm font-semibold text-muted">
          Erfüllt die Aufgaben im Laufe des Abends (oder jetzt gleich!) und tippt sie an. {kind === 'team' ? 'Alle zusammen füllen ein Feld.' : 'Jede Aufgabe zählt für die Person, die sie erledigt hat.'} Drei in einer Reihe, Spalte oder Diagonale = Bingo!
        </p>
        <Button size="xl" block onClick={begin}>Bingo-Karte mischen 🎯</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {won && celebrated > 0 && <Confetti key={celebrated} />}
      {kind === 'einzeln' && (
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-muted">Wer hat’s gemacht?</span>
          {players.map((p) => (
            <button key={p.id} type="button" aria-label={p.name} aria-pressed={who === p.id} onClick={() => setWho(p.id)} className="active:scale-95">
              <Avatar player={p} size="md" ring={who === p.id} />
            </button>
          ))}
        </div>
      )}

      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}>
        {card.map((t, i) => {
          const b = by[i];
          const owner = b && b !== 'team' ? players.find((p) => p.id === b) : null;
          const inLine = lines.some((l) => l.includes(i));
          return (
            <button
              key={t.text}
              type="button"
              aria-pressed={b !== null}
              onClick={() => toggle(i)}
              className={`relative flex aspect-square flex-col items-center justify-center gap-1 rounded-2xl border-2 p-1.5 text-center font-bold leading-tight transition active:scale-95 ${size === 4 ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'} ${
                b !== null ? (inLine ? 'border-sun bg-sun/30' : 'border-leaf bg-leaf/15') : 'border-line bg-card hover:border-brand'
              }`}
            >
              <span className={size === 4 ? 'text-2xl' : 'text-3xl'} aria-hidden>{t.emoji}</span>
              <span>{t.text}</span>
              {b !== null && (
                <span className="anim-pop absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-leaf text-sm text-white">
                  {owner ? owner.avatar : '✓'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-center text-lg font-extrabold" aria-live="polite">
        {full ? '🎉 Volle Karte!' : won ? `🎉 Bingo! (${lines.length}×)` : `${by.filter(Boolean).length} von ${card.length} Feldern`}
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" icon={RefreshCw} onClick={begin}>Neue Karte</Button>
        <Button variant="success" onClick={finish}>Fertig ✔</Button>
      </div>
      <EndButton onClick={finish} label="Abbrechen und speichern" />
    </div>
  );
}
