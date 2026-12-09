import { useMemo, useRef, useState } from 'react';
import { Check, SkipForward, Trophy } from 'lucide-react';
import type { Challenge } from '../types/content';
import type { GameProps, PlayerId } from '../types/app';
import { challenges } from '../data/challenges';
import { Deck } from '../utils/random';
import { Button, Chip, BigCard, Stepper, TurnBanner } from '../components/ui';
import { EndButton, LiveScore, SetupBlock, addPoints, winnersOf } from '../components/game-ui';
import { TimerRing, useCountdown } from '../components/Timer';
import { useStore } from '../store/store';
import { useLevels, levelColor, levelLabel } from './useLevels';
import { sound } from '../utils/sound';

type Phase = 'setup' | 'ready' | 'run' | 'result';

export function Challenge60({ mode, players, onFinish }: GameProps) {
  const { state, dispatch } = useStore();
  const { forGroup, forPlayer } = useLevels(mode);
  const [count, setCount] = useState(3);
  const [kind, setKind] = useState<'beide' | 'team' | 'einzeln'>(mode === 'koop' || mode === 'zeit' ? 'team' : 'beide');
  const [phase, setPhase] = useState<Phase>('setup');
  const [turn, setTurn] = useState(0);
  const [ch, setCh] = useState<Challenge | null>(null);
  const [value, setValue] = useState(0);
  const [points, setPoints] = useState<Partial<Record<PlayerId, number>>>({});
  const [team, setTeam] = useState(0);
  const [done, setDone] = useState(0);
  const [notes, setNotes] = useState<string[]>([]);
  const deck = useRef(new Deck(challenges));
  const clock = useCountdown(60, () => setPhase('result'));
  const groupLevels = useMemo(() => forGroup(players), [forGroup, players]);

  const solo = ch ? !ch.team : false;
  const actor = players[turn % players.length];

  const draw = (idx: number) => {
    const p = players[idx % players.length];
    const wantTeam = kind === 'team' ? true : kind === 'einzeln' ? false : null;
    const okType = (c: Challenge) => wantTeam === null || c.team === wantTeam;
    const levelsOk = (c: Challenge) => (c.team ? groupLevels : forPlayer(p)).includes(c.level);
    const c = deck.current.draw((x) => okType(x) && levelsOk(x)) ?? deck.current.draw(okType) ?? deck.current.draw();
    setCh(c ?? null);
    setValue(0);
    if (c) clock.reset(c.measure === 'sekunden' ? c.seconds : Math.min(c.seconds, 90));
    setPhase('ready');
  };

  const key = ch ? `challenge:${ch.text}` : '';
  const record = ch ? state.records[key] : undefined;
  const isSeconds = ch?.measure === 'sekunden';

  const finishRound = (success: boolean) => {
    if (!ch) return;
    let hl: string | undefined;
    let p = points;
    let t = team;
    const num = ch.measure === 'geschafft' ? (success ? 1 : 0) : value;
    if (ch.measure !== 'geschafft' && num > (record ?? 0)) {
      dispatch({ type: 'record', key, value: num });
      hl = `Rekord: ${num}${isSeconds ? ' s' : ''}`;
    }
    const earned = ch.measure === 'geschafft' ? (success ? 3 : 1) : Math.max(1, Math.min(5, Math.ceil(num / (isSeconds ? 12 : 4))));
    if (ch.team || mode === 'koop') t += earned;
    else {
      p = addPoints(p, actor.id, earned);
      t += 1;
    }
    setPoints(p);
    setTeam(t);
    const d = done + 1;
    setDone(d);
    setNotes((n) => (hl ? [...n, hl] : n));
    if (turn + 1 >= count) {
      onFinish({
        points: p,
        teamPoints: t,
        won: ch.team ? [] : winnersOf(p),
        summary: `${d} Challenges gemeistert`,
        highlight: [...notes, ...(hl ? [hl] : [])].join(' · ') || undefined,
      });
      return;
    }
    setTurn(turn + 1);
    draw(turn + 1);
  };

  if (phase === 'setup') {
    return (
      <div className="flex flex-col gap-6">
        <SetupBlock title="Wie viele Challenges?">
          {[2, 3, 5].map((n) => (
            <Chip key={n} active={count === n} onClick={() => setCount(n)}>
              {n}
            </Chip>
          ))}
        </SetupBlock>
        <SetupBlock title="Art">
          <Chip active={kind === 'beide'} onClick={() => setKind('beide')}>Gemischt</Chip>
          <Chip active={kind === 'team'} onClick={() => setKind('team')}>Alle zusammen</Chip>
          <Chip active={kind === 'einzeln'} onClick={() => setKind('einzeln')}>Einzeln nacheinander</Chip>
        </SetupBlock>
        <Button size="xl" block onClick={() => draw(0)}>
          Challenge starten ⏱️
        </Button>
      </div>
    );
  }

  if (!ch) return <p>Keine Challenges gefunden.</p>;

  return (
    <div className="flex flex-col gap-5">
      <TurnBanner
        player={solo ? actor : undefined}
        text={solo ? <>{actor.name} ist dran</> : <>Alle zusammen! 🤝</>}
        right={<span className="text-sm font-bold text-muted tabular-nums">{turn + 1}/{count}</span>}
      />

      <BigCard color="from-yellow-400 to-orange-500">
        <span className="text-4xl" aria-hidden>⏱️</span>
        <span className="text-2xl font-black leading-snug sm:text-3xl">{ch.text}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${levelColor[ch.level]}`}>{levelLabel[ch.level]}</span>
        {ch.material && <span className="text-sm font-semibold text-muted">Ihr braucht: {ch.material}</span>}
        {record !== undefined && (
          <span className="flex items-center gap-1 text-sm font-bold text-tangerine"><Trophy className="size-4" /> Rekord: {record}{isSeconds ? ' s' : ''}</span>
        )}
      </BigCard>

      {phase === 'ready' && (
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" variant="secondary" icon={SkipForward} onClick={() => draw(turn)}>Andere</Button>
          <Button size="lg" variant="warm" onClick={() => { clock.start(); setPhase('run'); }}>
            Start! ▶
          </Button>
        </div>
      )}

      {phase === 'run' && (
        <div className="flex flex-col items-center gap-4">
          <TimerRing remaining={clock.remaining} total={clock.total} size={180} />
          {ch.measure === 'anzahl' && (
            <button
              type="button"
              onClick={() => { sound.tap(); setValue((v) => v + 1); }}
              className="flex min-h-28 w-full flex-col items-center justify-center rounded-3xl bg-brand text-white shadow-lg active:scale-[0.98]"
              aria-label="Zählen"
            >
              <span className="text-6xl font-black tabular-nums">{value}</span>
              <span className="text-sm font-bold opacity-90">Tippen = +1</span>
            </button>
          )}
          <Button size="lg" variant="success" icon={Check} onClick={() => { clock.pause(); setValue((v) => (isSeconds ? Math.round(clock.total - clock.remaining) : v)); setPhase('result'); }}>
            {isSeconds ? 'Stopp – geschafft' : 'Fertig'}
          </Button>
        </div>
      )}

      {phase === 'result' && (
        <div className="anim-up flex flex-col items-center gap-4">
          <p className="text-xl font-extrabold">Zeit! Wie ist es gelaufen?</p>
          {ch.measure !== 'geschafft' && (
            <div className="flex flex-col items-center gap-1">
              <p className="text-sm font-bold text-muted">{isSeconds ? 'Sekunden gehalten' : 'Anzahl'}</p>
              <Stepper value={value} onChange={setValue} />
            </div>
          )}
          {ch.measure === 'geschafft' ? (
            <div className="grid w-full grid-cols-2 gap-3">
              <Button size="lg" variant="secondary" onClick={() => finishRound(false)}>Fast!</Button>
              <Button size="lg" variant="success" onClick={() => finishRound(true)}>Geschafft! 🎉</Button>
            </div>
          ) : (
            <Button size="lg" block onClick={() => finishRound(true)}>
              {turn + 1 >= count ? 'Auswertung' : 'Weiter'}
            </Button>
          )}
        </div>
      )}

      <LiveScore players={players} points={points} team={team} />
      <EndButton onClick={() => onFinish({ points, teamPoints: team, won: [], summary: `${done} Challenges gemeistert` })} />
    </div>
  );
}
