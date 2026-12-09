import { useMemo, useRef, useState } from 'react';
import { Check, Flag, SkipForward } from 'lucide-react';
import type { Term } from '../types/content';
import type { GameProps, PlayerId } from '../types/app';
import { Deck } from '../utils/random';
import { Button, Chip, BigCard, TurnBanner } from '../components/ui';
import { HiddenCard, LiveScore, SetupBlock, WhoGotIt, addPoints, EndButton, winnersOf } from '../components/game-ui';
import { Timer } from '../components/Timer';
import { useLevels, levelColor, levelLabel } from './useLevels';

export interface TermGameConfig {
  terms: Term[];
  /** Was die aktive Person tut, z. B. „stellt dar“ */
  verb: string;
  /** 'actor' = nur die aktive Person sieht den Begriff (Pantomime, Zeichnen); 'others' = alle außer der aktiven Person (Wer bin ich?) */
  secretFrom: 'others' | 'actor';
  color: string;
  emoji: string;
  /** Kurzer Tipp unter dem Begriff */
  tip?: string;
  /** Zeit pro Karte als Vorschlag */
  seconds?: number;
}

type Phase = 'setup' | 'hidden' | 'shown' | 'score';

export function TermGame({ mode, players, onFinish, config }: GameProps & { config: TermGameConfig }) {
  const { forPlayer, defaultSeconds } = useLevels(mode);
  const categories = useMemo(() => [...new Set(config.terms.map((t) => t.cat))], [config.terms]);
  const [cats, setCats] = useState<string[]>(categories);
  const [rounds, setRounds] = useState(players.length * 3);
  const [phase, setPhase] = useState<Phase>('setup');
  const [turn, setTurn] = useState(0);
  const [term, setTerm] = useState<Term | null>(null);
  const [points, setPoints] = useState<Partial<Record<PlayerId, number>>>({});
  const [team, setTeam] = useState(0);
  const [guessed, setGuessed] = useState(0);
  const deck = useRef(new Deck(config.terms));

  const actor = players[turn % players.length];
  const seconds = mode === 'zeit' ? 45 : (config.seconds ?? defaultSeconds);

  const drawFor = (idx: number) => {
    const p = players[idx % players.length];
    const levels = forPlayer(p);
    const inCats = (t: Term) => cats.includes(t.cat);
    const t = deck.current.draw((x) => inCats(x) && levels.includes(x.level)) ?? deck.current.draw(inCats) ?? deck.current.draw();
    setTerm(t ?? null);
  };

  const begin = () => {
    drawFor(0);
    setPhase('hidden');
  };

  const nextTurn = () => {
    const n = turn + 1;
    if (n >= rounds) {
      finish();
      return;
    }
    setTurn(n);
    drawFor(n);
    setPhase('hidden');
  };

  const finish = () => {
    const played = turn + (phase === 'score' ? 1 : 0);
    onFinish({ points, teamPoints: team, won: winnersOf(points), summary: `${guessed} von ${Math.max(played, 1)} Begriffen erraten` });
  };

  const scored = (who: PlayerId | 'team' | null) => {
    let p = points;
    let t = team;
    let g = guessed;
    if (who !== null) {
      g += 1;
      // Darsteller/Zeichner und Ratende bekommen Punkte; im Koop-Modus zählt alles fürs Team.
      if (mode === 'koop' || who === 'team') {
        t += 2;
      } else {
        p = addPoints(p, who, 1);
        if (config.secretFrom === 'actor') p = addPoints(p, actor.id, 1);
        t += 1;
      }
    }
    setPoints(p);
    setTeam(t);
    setGuessed(g);
    const n = turn + 1;
    if (n >= rounds) {
      onFinish({
        points: p,
        teamPoints: t,
        won: winnersOf(p),
        summary: `${g} von ${rounds} Begriffen erraten`,
      });
      return;
    }
    setTurn(n);
    drawFor(n);
    setPhase('hidden');
  };

  if (phase === 'setup') {
    return (
      <div className="flex flex-col gap-6">
        <SetupBlock title="Themen">
          <Chip active={cats.length === categories.length} onClick={() => setCats(cats.length === categories.length ? [categories[0]] : categories)}>
            Alle
          </Chip>
          {categories.map((c) => (
            <Chip
              key={c}
              active={cats.includes(c)}
              onClick={() => setCats(cats.includes(c) ? (cats.length > 1 ? cats.filter((x) => x !== c) : cats) : [...cats, c])}
            >
              {c}
            </Chip>
          ))}
        </SetupBlock>
        <SetupBlock title="Wie viele Karten?">
          {[players.length * 2, players.length * 3, players.length * 5].map((n) => (
            <Chip key={n} active={rounds === n} onClick={() => setRounds(n)}>
              {n} Karten
            </Chip>
          ))}
        </SetupBlock>
        <Button size="xl" block onClick={begin}>
          Los geht’s! {config.emoji}
        </Button>
      </div>
    );
  }

  const secretWho =
    config.secretFrom === 'actor' ? `Nur ${actor.name} schaut!` : `${actor.name} schaut weg – die anderen schauen!`;

  return (
    <div className="flex flex-col gap-5">
      <TurnBanner
        player={actor}
        text={
          <>
            {actor.name} {config.verb}
          </>
        }
        right={<span className="text-sm font-bold text-muted tabular-nums">{turn + 1}/{rounds}</span>}
      />

      {phase === 'hidden' && term && (
        <HiddenCard who={secretWho} onReveal={() => setPhase('shown')} hint={config.secretFrom === 'others' ? `${actor.name}: Gerät an die Stirn halten oder Augen zu!` : undefined} />
      )}

      {phase === 'shown' && term && (
        <>
          <BigCard color={config.color}>
            <span className="text-5xl" aria-hidden>{config.emoji}</span>
            <span className="text-3xl font-black leading-tight sm:text-4xl">{term.text}</span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${levelColor[term.level]}`}>
              {term.cat} · {levelLabel[term.level]}
            </span>
            {config.tip && <span className="text-sm text-muted">{config.tip}</span>}
          </BigCard>
          <Timer seconds={seconds} compact autoStart={mode === 'zeit'} />
          <div className="grid grid-cols-2 gap-3">
            <Button size="lg" variant="secondary" icon={SkipForward} onClick={() => drawFor(turn)}>
              Andere Karte
            </Button>
            <Button size="lg" variant="success" icon={Check} onClick={() => setPhase('score')}>
              Fertig
            </Button>
          </div>
        </>
      )}

      {phase === 'score' && term && (
        <>
          <div className="rounded-2xl bg-soft p-4 text-center">
            <span className="text-sm font-bold text-muted">Lösung</span>
            <p className="text-2xl font-black">{term.text}</p>
          </div>
          <WhoGotIt
            players={players}
            exclude={config.secretFrom === 'actor' ? actor.id : undefined}
            question={config.secretFrom === 'others' ? `Hat ${actor.name} es erraten?` : 'Wer hat es erraten?'}
            onPick={scored}
            allowTeam={config.secretFrom === 'actor'}
          />
        </>
      )}

      <LiveScore players={players} points={points} team={team} />
      <div className="flex justify-center gap-2">
        {phase !== 'score' && (
          <Button variant="ghost" icon={Flag} onClick={nextTurn} className="text-muted">
            Nächste Person
          </Button>
        )}
        <EndButton onClick={() => finish()} />
      </div>
    </div>
  );
}
