import { useMemo, useRef, useState } from 'react';
import { ArrowRight, Volume2, Wand2 } from 'lucide-react';
import type { QuizQuestion } from '../types/content';
import type { GameProps, PlayerId } from '../types/app';
import { quizQuestions } from '../data/quiz';
import { Deck, shuffle } from '../utils/random';
import { Button, Chip, TurnBanner, ProgressBar } from '../components/ui';
import { EndButton, LiveScore, SetupBlock, addPoints, winnersOf } from '../components/game-ui';
import { useCountdown, TimerRing } from '../components/Timer';
import { useLevels, levelColor, levelLabel } from './useLevels';
import { sound } from '../utils/sound';
import { canSpeak, speak, stopSpeaking } from '../utils/speech';

const CATEGORIES = [...new Set(quizQuestions.map((q) => q.cat))];

/** Antwortreihenfolge mischen, damit dieselbe Frage nicht immer gleich aussieht. */
function shuffled(q: QuizQuestion): QuizQuestion {
  const order = shuffle(q.options.map((_, i) => i));
  return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
}

export function Quiz({ mode, players, onFinish }: GameProps) {
  const { forPlayer, forGroup } = useLevels(mode);
  const [cat, setCat] = useState<string>('Alle');
  const [perPlayer, setPerPlayer] = useState(4);
  const [started, setStarted] = useState(false);
  const [turn, setTurn] = useState(0);
  const [q, setQ] = useState<QuizQuestion | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [hidden, setHidden] = useState<number[]>([]);
  const [jokers, setJokers] = useState<PlayerId[]>([]);
  const [points, setPoints] = useState<Partial<Record<PlayerId, number>>>({});
  const [team, setTeam] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [roundOk, setRoundOk] = useState(0);
  const [bonus, setBonus] = useState(false);
  const deck = useRef(new Deck(quizQuestions));
  const timed = mode === 'zeit';
  const total = timed ? Infinity : perPlayer * players.length;
  const result = useRef({ points, team, correct, asked: 0 });
  result.current = { points, team, correct, asked: turn + (chosen !== null ? 1 : 0) };

  const clock = useCountdown(90, () => {
    const r = result.current;
    onFinish({ points: r.points, teamPoints: r.team, summary: `${r.correct} richtige Antworten in 90 Sekunden` });
  });

  const player = players[turn % players.length];
  const groupLevels = useMemo(() => forGroup(players), [forGroup, players]);

  const draw = (idx: number) => {
    const p = players[idx % players.length];
    // Im Zeitmodus wechseln sich leichte und schwere Fragen ab, damit alle mitraten können.
    const levels = timed ? (idx % 2 === 0 ? groupLevels : forPlayer(p)) : forPlayer(p);
    const inCat = (x: QuizQuestion) => cat === 'Alle' || x.cat === cat;
    const next = deck.current.draw((x) => inCat(x) && levels.includes(x.level)) ?? deck.current.draw(inCat) ?? deck.current.draw();
    setQ(next ? shuffled(next) : null);
    setChosen(null);
    setHidden([]);
  };

  const start = () => {
    setStarted(true);
    draw(0);
    if (timed) clock.start();
  };

  const answer = (i: number) => {
    if (!q || chosen !== null) return;
    setChosen(i);
    stopSpeaking();
    const ok = i === q.answer;
    if (ok) {
      sound.success();
      setCorrect((c) => c + 1);
      if (mode === 'koop' || timed) setTeam((t) => t + (timed ? 1 : 2));
      else {
        setPoints((p) => addPoints(p, player.id));
        setTeam((t) => t + 1);
      }
    } else sound.fail();

    // Team-Bonus: alle in einer Runde richtig
    const ok2 = ok ? roundOk + 1 : roundOk;
    if (!timed && (turn + 1) % players.length === 0) {
      if (ok2 === players.length && players.length > 1) {
        setTeam((t) => t + 2);
        setBonus(true);
      }
      setRoundOk(0);
    } else setRoundOk(ok2);
  };

  const next = () => {
    setBonus(false);
    const n = turn + 1;
    if (n >= total) {
      onFinish({ points, teamPoints: team, won: winnersOf(points), summary: `${correct} von ${total} Fragen richtig` });
      return;
    }
    setTurn(n);
    draw(n);
  };

  const joker = () => {
    if (!q) return;
    const wrong = q.options.map((_, i) => i).filter((i) => i !== q.answer);
    setHidden(shuffle(wrong).slice(0, q.options.length > 3 ? 2 : 1));
    setJokers((j) => [...j, player.id]);
  };

  if (!started) {
    return (
      <div className="flex flex-col gap-6">
        <SetupBlock title="Thema">
          {['Alle', ...CATEGORIES].map((c) => (
            <Chip key={c} active={cat === c} onClick={() => setCat(c)}>
              {c}
            </Chip>
          ))}
        </SetupBlock>
        {!timed && (
          <SetupBlock title="Fragen pro Person">
            {[3, 4, 6, 8].map((n) => (
              <Chip key={n} active={perPlayer === n} onClick={() => setPerPlayer(n)}>
                {n}
              </Chip>
            ))}
          </SetupBlock>
        )}
        <p className="rounded-2xl bg-soft p-4 text-sm font-semibold text-muted">
          {timed
            ? 'Alle zusammen: So viele richtige Antworten wie möglich in 90 Sekunden. Leichte und knifflige Fragen wechseln sich ab.'
            : 'Jede Person bekommt Fragen passend zum Alter. Schafft die ganze Runde alles richtig, gibt es einen Team-Bonus.'}
        </p>
        <Button size="xl" block onClick={start}>
          Quiz starten 🧠
        </Button>
      </div>
    );
  }

  if (!q) return <p>Keine Fragen gefunden.</p>;
  const usedJoker = jokers.includes(player.id);

  return (
    <div className="flex flex-col gap-5">
      {timed ? (
        <div className="flex items-center justify-between gap-4">
          <TimerRing remaining={clock.remaining} total={clock.total} size={84} />
          <div className="text-right">
            <p className="text-sm font-bold text-muted">Richtig</p>
            <p className="text-4xl font-black text-teal tabular-nums">{correct}</p>
          </div>
        </div>
      ) : (
        <>
          <TurnBanner player={player} text={<>{player.name} ist dran</>} right={<span className="text-sm font-bold text-muted tabular-nums">{turn + 1}/{total}</span>} />
          <ProgressBar value={turn} max={total} label="Fortschritt" />
        </>
      )}

      <div key={turn} className="anim-up rounded-[2rem] border border-line bg-card p-6 shadow-sm">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${levelColor[q.level]}`}>
            {q.cat} · {levelLabel[q.level]}
          </span>
          {canSpeak() && (
            <button type="button" aria-label="Frage vorlesen" onClick={() => speak(`${q.q} ${q.options.join(', oder ')}?`)} className="flex size-11 items-center justify-center rounded-xl bg-soft">
              <Volume2 className="size-5" />
            </button>
          )}
        </div>
        <p className="text-2xl font-extrabold leading-snug">{q.q}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {q.options.map((o, i) => {
          const isHidden = hidden.includes(i);
          const state = chosen === null ? 'idle' : i === q.answer ? 'right' : i === chosen ? 'wrong' : 'dim';
          const cls = {
            idle: 'border-line bg-card hover:border-brand',
            right: 'border-green-500 bg-green-500 text-white anim-pop',
            wrong: 'border-rose-500 bg-rose-500 text-white anim-shake',
            dim: 'border-line bg-card opacity-50',
          }[state];
          return (
            <button
              key={i}
              type="button"
              disabled={chosen !== null || isHidden}
              onClick={() => answer(i)}
              className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 text-left text-lg font-bold transition active:scale-[0.98] ${cls} ${isHidden ? 'invisible' : ''}`}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-soft text-base text-ink">{'ABCD'[i]}</span>
              {o}
            </button>
          );
        })}
      </div>

      {chosen === null && !timed && (
        <Button variant="secondary" icon={Wand2} disabled={usedJoker} onClick={joker} className="mx-auto">
          {usedJoker ? 'Joker verbraucht' : 'Joker: Antworten wegnehmen'}
        </Button>
      )}

      {chosen !== null && (
        <div className="anim-up flex flex-col gap-3">
          <div className={`rounded-2xl p-4 ${chosen === q.answer ? 'bg-green-100 dark:bg-green-900/40' : 'bg-amber-100 dark:bg-amber-900/40'}`}>
            <p className="font-extrabold">{chosen === q.answer ? '🎉 Richtig!' : `Fast! Richtig ist: ${q.options[q.answer]}`}</p>
            <p className="mt-1 text-sm font-semibold">{q.explain}</p>
          </div>
          {bonus && <p className="anim-pop text-center text-lg font-black text-teal">🤝 Alle richtig – Team-Bonus +2!</p>}
          <Button size="lg" block icon={ArrowRight} onClick={next}>
            {turn + 1 >= total ? 'Auswertung' : 'Nächste Frage'}
          </Button>
        </div>
      )}

      <LiveScore players={players} points={points} team={team} />
      <EndButton
        onClick={() => onFinish({ points, teamPoints: team, won: winnersOf(points), summary: `${correct} richtige Antworten` })}
      />
    </div>
  );
}
