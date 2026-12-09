import { useMemo, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import type { GameProps, PlayerId } from '../types/app';
import type { Challenge, QuizQuestion, Term } from '../types/content';
import { quizQuestions } from '../data/quiz';
import { pantomimeTerms } from '../data/pantomime';
import { drawingPrompts } from '../data/drawing';
import { challenges } from '../data/challenges';
import { Deck, pick, shuffle } from '../utils/random';
import { Button, ProgressBar, TurnBanner } from '../components/ui';
import { EndButton, HiddenCard, LiveScore, addPoints, winnersOf } from '../components/game-ui';
import { Timer } from '../components/Timer';
import { useLevels } from './useLevels';
import { sound } from '../utils/sound';

type Kind = 'quiz' | 'pantomime' | 'zeichnen' | 'schaetzen' | 'wort' | 'geschick';

const KIND_INFO: Record<Kind, { label: string; emoji: string; color: string }> = {
  quiz: { label: 'Quizfrage', emoji: '🧠', color: 'from-blue-500 to-indigo-500' },
  pantomime: { label: 'Pantomime', emoji: '🎭', color: 'from-orange-400 to-pink-500' },
  zeichnen: { label: 'Zeichen-Challenge', emoji: '✏️', color: 'from-pink-400 to-yellow-400' },
  schaetzen: { label: 'Schätzfrage', emoji: '🎯', color: 'from-teal-400 to-green-500' },
  wort: { label: 'Wortspiel', emoji: '🔤', color: 'from-violet-500 to-blue-500' },
  geschick: { label: 'Geschicklichkeit', emoji: '🤹', color: 'from-yellow-400 to-orange-500' },
};

const LETTERS = 'ABDEFGHKLMNPRSTW'.split('');
const WORD_TOPICS = ['Tiere', 'Essen', 'Orte', 'Dinge im Haus', 'Berufe', 'Farben und Dinge in dieser Farbe', 'Dinge, die man anziehen kann'];

type Round =
  | { kind: 'quiz' | 'schaetzen'; q: QuizQuestion }
  | { kind: 'pantomime' | 'zeichnen'; term: Term }
  | { kind: 'wort'; letter: string; topic: string }
  | { kind: 'geschick'; ch: Challenge };

const ORDER: Kind[] = ['quiz', 'pantomime', 'wort', 'zeichnen', 'schaetzen', 'geschick'];
const ROUNDS = 6;

const TITLES = ['das Duell-Genie 🏆', 'ein Meisterstück 🌟', 'die Ideen-Kanone 💡'];

export function FamilyDuel({ mode, players, onFinish }: GameProps) {
  const { forPlayer } = useLevels(mode);
  const decks = useRef({
    quiz: new Deck(quizQuestions.filter((q) => q.cat !== 'Schätzfragen')),
    schaetzen: new Deck(quizQuestions.filter((q) => q.cat === 'Schätzfragen')),
    pantomime: new Deck(pantomimeTerms),
    zeichnen: new Deck(drawingPrompts),
    geschick: new Deck(challenges.filter((c) => !c.team && c.measure !== 'anzahl')),
  });
  const total = ROUNDS * Math.max(1, Math.ceil(players.length / 3));
  const kinds = useMemo(() => Array.from({ length: total }, (_, i) => ORDER[i % ORDER.length]), [total]);
  const [turn, setTurn] = useState(0);
  const [round, setRound] = useState<Round | null>(null);
  const [phase, setPhase] = useState<'start' | 'show' | 'judge' | 'quizdone'>('start');
  const [chosen, setChosen] = useState<number | null>(null);
  const [points, setPoints] = useState<Partial<Record<PlayerId, number>>>({});
  const [team, setTeam] = useState(0);
  const [cheered, setCheered] = useState<Record<PlayerId, number>>({ papa: 0, kind1: 0, kind2: 0 });

  const actor = players[turn % players.length];

  const prepare = (t: number) => {
    const p = players[t % players.length];
    const levels = forPlayer(p);
    const k = kinds[t];
    const lv = <T extends { level: number }>(x: T) => levels.includes(x.level as 1 | 2 | 3);
    let r: Round;
    if (k === 'quiz' || k === 'schaetzen') {
      const q = decks.current[k].draw(lv) ?? decks.current[k].draw()!;
      const order = shuffle(q.options.map((_, i) => i));
      r = { kind: k, q: { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) } };
    } else if (k === 'pantomime' || k === 'zeichnen') {
      r = { kind: k, term: decks.current[k].draw(lv) ?? decks.current[k].draw()! };
    } else if (k === 'wort') {
      r = { kind: 'wort', letter: pick(LETTERS), topic: pick(WORD_TOPICS) };
    } else {
      r = { kind: 'geschick', ch: decks.current.geschick.draw(lv) ?? decks.current.geschick.draw()! };
    }
    setRound(r);
    setChosen(null);
    setPhase(k === 'pantomime' || k === 'zeichnen' ? 'start' : 'show');
  };

  const begin = () => prepare(0);
  const started = round !== null;

  const award = (ok: boolean) => {
    if (ok) {
      sound.success();
      setPoints((p) => addPoints(p, actor.id, 2));
    } else sound.fail();
    // Jeder gelöste Auftrag hilft auch dem Team – und Mitfiebern zählt.
    setTeam((t) => t + (ok ? 1 : 0));
    advance();
  };

  const advance = () => {
    const n = turn + 1;
    if (n >= total) {
      done();
      return;
    }
    setTurn(n);
    prepare(n);
  };

  const done = () => {
    const best = winnersOf(points);
    onFinish({
      points,
      teamPoints: team + total,
      won: best,
      summary: `${total} Mini-Spiele · ${best.length ? 'Meiste Punkte: ' + best.map((id) => players.find((p) => p.id === id)?.name).join(' & ') : 'Alle gleichauf'}`,
      highlight: best.length === 1 ? `${players.find((p) => p.id === best[0])!.name} ist ${TITLES[total % TITLES.length]}` : undefined,
    });
  };

  const cheer = (id: PlayerId) => {
    sound.tap();
    setCheered((c) => ({ ...c, [id]: c[id] + 1 }));
    setTeam((t) => t + 1);
  };

  if (!started) {
    return (
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {ORDER.map((k) => (
            <div key={k} className={`flex min-h-20 flex-col items-center justify-center rounded-2xl bg-gradient-to-br ${KIND_INFO[k].color} p-3 text-center text-sm font-bold text-white`}>
              <span className="text-2xl" aria-hidden>{KIND_INFO[k].emoji}</span>
              {KIND_INFO[k].label}
            </div>
          ))}
        </div>
        <p className="rounded-2xl bg-soft p-4 text-sm font-semibold text-muted">
          {total} Mini-Spiele reihum – alles bunt gemischt. Jede Aufgabe passt zum Alter der Person, die dran ist. Gelöste Aufgaben bringen Punkte, und fürs Anfeuern gibt es Team-Punkte.
        </p>
        <Button size="xl" block onClick={begin}>Duell starten ⚔️</Button>
      </div>
    );
  }
  if (!round) return null;
  const info = KIND_INFO[round.kind];

  return (
    <div className="flex flex-col gap-5">
      <ProgressBar value={turn} max={total} label="Fortschritt" />
      <TurnBanner player={actor} text={<>{actor.name} · {info.label}</>} right={<span className="text-sm font-bold text-muted tabular-nums">{turn + 1}/{total}</span>} />

      {(round.kind === 'pantomime' || round.kind === 'zeichnen') && (
        <>
          {phase === 'start' && <HiddenCard who={`Nur ${actor.name} schaut!`} onReveal={() => setPhase('show')} />}
          {phase !== 'start' && (
            <div className={`anim-pop rounded-[2rem] bg-gradient-to-br ${info.color} p-6 text-center text-white shadow-xl`}>
              <p className="text-5xl" aria-hidden>{info.emoji}</p>
              <p className="mt-2 text-sm font-bold opacity-90">{round.kind === 'pantomime' ? 'Stelle ohne Worte dar:' : 'Zeichne auf Papier:'}</p>
              <p className="text-3xl font-black">{round.term.text}</p>
            </div>
          )}
          {phase !== 'start' && (
            <>
              <Timer seconds={60} compact />
              <Judge actor={actor.name} onYes={() => award(true)} onNo={() => award(false)} />
            </>
          )}
        </>
      )}

      {(round.kind === 'quiz' || round.kind === 'schaetzen') && (
        <>
          <div className={`anim-pop rounded-[2rem] bg-gradient-to-br ${info.color} p-6 text-white shadow-xl`}>
            <p className="text-sm font-bold opacity-90">{info.emoji} {info.label}</p>
            <p className="mt-1 text-2xl font-extrabold leading-snug">{round.q.q}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {round.q.options.map((o, i) => {
              const st = chosen === null ? 'idle' : i === round.q.answer ? 'right' : i === chosen ? 'wrong' : 'dim';
              const cls = { idle: 'border-line bg-card hover:border-brand', right: 'border-green-500 bg-green-500 text-white', wrong: 'border-rose-500 bg-rose-500 text-white', dim: 'border-line bg-card opacity-50' }[st];
              return (
                <button key={i} type="button" disabled={chosen !== null} onClick={() => { setChosen(i); setPhase('quizdone'); if (i === round.q.answer) sound.success(); else sound.fail(); }} className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 px-4 text-left text-lg font-bold active:scale-[0.98] ${cls}`}>
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-soft text-base text-ink">{'ABCD'[i]}</span>
                  {o}
                </button>
              );
            })}
          </div>
          {chosen !== null && (
            <div className="anim-up flex flex-col gap-3">
              <p className="rounded-2xl bg-soft p-4 text-sm font-semibold"><strong>{chosen === round.q.answer ? '🎉 Richtig! ' : `Richtig ist: ${round.q.options[round.q.answer]}. `}</strong>{round.q.explain}</p>
              <Button size="lg" block onClick={() => { if (chosen === round.q.answer) { setPoints((p) => addPoints(p, actor.id, 2)); setTeam((t) => t + 1); } advance(); }}>Weiter</Button>
            </div>
          )}
        </>
      )}

      {round.kind === 'wort' && (
        <>
          <div className={`anim-pop rounded-[2rem] bg-gradient-to-br ${info.color} p-6 text-center text-white shadow-xl`}>
            <p className="text-sm font-bold opacity-90">{info.emoji} Wortspiel</p>
            <p className="mt-1 text-xl font-bold">Nenne drei Wörter aus der Gruppe</p>
            <p className="text-2xl font-black">„{round.topic}“</p>
            <p className="mt-1 text-xl font-bold">die mit</p>
            <p className="text-7xl font-black">{round.letter}</p>
            <p className="text-xl font-bold">anfangen</p>
          </div>
          <Timer seconds={30} compact />
          <Judge actor={actor.name} onYes={() => award(true)} onNo={() => award(false)} yes="Geschafft!" no="Fast" />
        </>
      )}

      {round.kind === 'geschick' && (
        <>
          <div className={`anim-pop rounded-[2rem] bg-gradient-to-br ${info.color} p-6 text-center text-white shadow-xl`}>
            <p className="text-5xl" aria-hidden>{info.emoji}</p>
            <p className="mt-2 text-2xl font-black leading-snug">{round.ch.text}</p>
            {round.ch.material && <p className="mt-2 text-sm font-semibold opacity-90">Ihr braucht: {round.ch.material}</p>}
          </div>
          <Timer seconds={Math.min(round.ch.seconds, 60)} compact />
          <Judge actor={actor.name} onYes={() => award(true)} onNo={() => award(false)} yes="Geschafft!" no="Fast" />
        </>
      )}

      <div>
        <p className="mb-2 text-center text-sm font-bold text-muted">Anfeuern bringt Team-Punkte 📣</p>
        <div className="flex justify-center gap-2">
          {players.filter((p) => p.id !== actor.id).map((p) => (
            <Button key={p.id} variant="secondary" onClick={() => cheer(p.id)}>{p.avatar} {p.name} jubelt ({cheered[p.id]})</Button>
          ))}
        </div>
      </div>

      <LiveScore players={players} points={points} team={team} />
      <EndButton onClick={done} />
    </div>
  );
}

function Judge({ actor, onYes, onNo, yes = 'Geschafft!', no = 'Nicht erraten' }: { actor: string; onYes: () => void; onNo: () => void; yes?: string; no?: string }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center text-sm font-bold text-muted">{actor} – hat es geklappt?</p>
      <div className="grid grid-cols-2 gap-3">
        <Button size="lg" variant="secondary" icon={X} onClick={onNo}>{no}</Button>
        <Button size="lg" variant="success" icon={Check} onClick={onYes}>{yes}</Button>
      </div>
    </div>
  );
}
