import { useState } from 'react';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { GameProps, PlayerId } from '../types/app';
import { Avatar, Button, ProgressBar, TurnBanner } from '../components/ui';
import { EndButton, HiddenCard, WhoGotIt } from '../components/game-ui';
import { pick } from '../utils/random';
import { whoAmITerms } from '../data/whoami';
import { sound } from '../utils/sound';

const MAX = 20;
type Phase = 'pick' | 'think' | 'play' | 'solve' | 'done';

export function TwentyQuestions({ mode, players, onFinish }: GameProps) {
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<Phase>('pick');
  const [count, setCount] = useState(0);
  const [idea, setIdea] = useState<string | null>(null);
  const [points, setPoints] = useState<Partial<Record<PlayerId, number>>>({});
  const [team, setTeam] = useState(0);
  const [rounds, setRounds] = useState(0);
  const [solved, setSolved] = useState(0);
  const [hint, setHint] = useState(false);
  const thinker = players[turn % players.length];
  const total = players.length;

  const roundResult = (who: PlayerId | 'team' | null) => {
    let p = points;
    let t = team;
    let s = solved;
    if (who !== null) {
      s += 1;
      // Je weniger Fragen, desto mehr Punkte – für Rätselnde und Denkende.
      const bonus = count <= 10 ? 3 : count <= 15 ? 2 : 1;
      if (mode === 'koop' || who === 'team') t += bonus + 1;
      else {
        p = { ...p, [who]: (p[who] ?? 0) + bonus };
        t += 1;
      }
      p = { ...p, [thinker.id]: (p[thinker.id] ?? 0) + 1 };
    } else {
      // Nicht erraten: Der Denkende hat gewonnen und bekommt zwei Punkte.
      p = { ...p, [thinker.id]: (p[thinker.id] ?? 0) + 2 };
    }
    setPoints(p);
    setTeam(t);
    setSolved(s);
    setRounds((r) => r + 1);
    if (turn + 1 >= total) {
      onFinish({ points: p, teamPoints: t, won: [], summary: `${s} von ${total} Dingen erraten` });
      return;
    }
    setTurn(turn + 1);
    setCount(0);
    setIdea(null);
    setHint(false);
    setPhase('pick');
  };

  return (
    <div className="flex flex-col gap-5">
      <TurnBanner player={thinker} text={<>{thinker.name} denkt sich etwas aus</>} right={<span className="text-sm font-bold text-muted tabular-nums">{turn + 1}/{total}</span>} />

      {phase === 'pick' && (
        <div className="flex flex-col gap-3">
          <p className="rounded-2xl bg-soft p-4 text-center text-lg font-bold">
            {thinker.name} denkt sich einen Gegenstand, ein Tier oder eine Person aus. Die anderen dürfen höchstens {MAX} Ja-/Nein-Fragen stellen.
          </p>
          <Button size="lg" block onClick={() => setPhase('play')}>
            Ich habe etwas im Kopf!
          </Button>
          <Button size="lg" variant="secondary" block onClick={() => { setIdea(pick(whoAmITerms).text); setPhase('think'); }}>
            Idee vorschlagen lassen 💡
          </Button>
        </div>
      )}

      {phase === 'think' && idea && (
        <HiddenCard who={`Nur ${thinker.name} schaut!`} onReveal={() => setPhase('play')} hint="Danach Gerät umdrehen" />
      )}

      {phase === 'play' && (
        <div className="flex flex-col gap-5">
          <div className="rounded-[2rem] border border-line bg-card p-6 text-center shadow-sm">
            <p className="text-sm font-bold text-muted">Gestellte Fragen</p>
            <p className={`text-7xl font-black tabular-nums ${count >= MAX ? 'text-rose-500' : count >= 15 ? 'text-tangerine' : 'text-brand'}`}>
              {count}<span className="text-3xl text-muted"> / {MAX}</span>
            </p>
            <div className="mt-3"><ProgressBar value={count} max={MAX} color={count >= 15 ? 'bg-tangerine' : 'bg-brand'} label="Fragen" /></div>
          </div>
          <div className="grid grid-cols-[1fr_2fr_1fr] items-center gap-3">
            <Button variant="secondary" size="xl" aria-label="Eine Frage zurück" onClick={() => setCount(Math.max(0, count - 1))}><Minus className="size-8" /></Button>
            <Button size="xl" onClick={() => { sound.tap(); if (count + 1 >= MAX) { setCount(MAX); setPhase('solve'); } else setCount(count + 1); }}>
              <Plus className="size-8" /> Frage
            </Button>
            <Button variant="secondary" size="xl" aria-label="Zurücksetzen" onClick={() => setCount(0)}><RotateCcw className="size-7" /></Button>
          </div>
          {count >= 8 && !hint && (
            <Button variant="ghost" onClick={() => setHint(true)} className="mx-auto">Tipp von {thinker.name}?</Button>
          )}
          {hint && <p className="anim-pop rounded-2xl bg-sun/30 p-3 text-center font-bold">{thinker.name} darf einen kleinen Tipp geben (kein Ja/Nein nötig).</p>}
          <Button size="lg" variant="success" block onClick={() => setPhase('solve')}>Aufgelöst!</Button>
        </div>
      )}

      {phase === 'solve' && (
        <>
          {idea && <p className="rounded-2xl bg-soft p-3 text-center font-bold">Vorschlag war: <strong>{idea}</strong></p>}
          <WhoGotIt players={players} exclude={thinker.id} question={`Wer hat es nach ${count} Fragen erraten?`} onPick={roundResult} />
        </>
      )}

      {rounds > 0 && (
        <div className="flex flex-wrap justify-center gap-2 text-sm font-bold">
          {players.map((p) => (
            <span key={p.id} className="flex items-center gap-1 rounded-full bg-soft px-3 py-1"><Avatar player={p} size="sm" /> {points[p.id] ?? 0}</span>
          ))}
        </div>
      )}
      <EndButton onClick={() => onFinish({ points, teamPoints: team, won: [], summary: `${solved} von ${rounds} Dingen erraten` })} />
    </div>
  );
}
