import { useMemo, useRef, useState } from 'react';
import { Check, Clock, Heart, Package, Play, Shuffle, Volume2 } from 'lucide-react';
import type { GameResult, PlayMode, PlayerId } from '../types/app';
import { awards } from '../data/extras';
import { categories, gameById, games } from '../games/registry';
import { applyFinishInput } from '../store/helpers';
import { useStore } from '../store/store';
import { go } from '../router';
import { Avatar, Button, Card } from '../components/ui';
import { Confetti } from '../components/Confetti';
import { canSpeak, speak, stopSpeaking } from '../utils/speech';
import { sound } from '../utils/sound';
import { pick } from '../utils/random';

const MODES: { id: PlayMode; title: string; desc: string; emoji: string }[] = [
  { id: 'alle', title: 'Alle gemeinsam', desc: 'Jede Person bekommt Aufgaben, die zu ihrem Alter passen.', emoji: '👨‍👧‍👦' },
  { id: 'klein', title: 'Jüngeres Kind', desc: 'Einfache Aufgaben für den kleinen Spieler.', emoji: '🐰' },
  { id: 'gross', title: 'Älteres Kind', desc: 'Knifflige Aufgaben für Fortgeschrittene.', emoji: '🦊' },
  { id: 'zeit', title: 'Team gegen die Zeit', desc: 'Alle zusammen, es geht schnell zu.', emoji: '⏱️' },
  { id: 'koop', title: 'Kooperativ', desc: 'Alle Punkte gehen ans Team – niemand verliert.', emoji: '🤝' },
];

export function GamePage({ id }: { id: string }) {
  const { state, dispatch } = useStore();
  const game = gameById(id);
  const [mode, setMode] = useState<PlayMode>('alle');
  const [selected, setSelected] = useState<PlayerId[]>(state.players.map((p) => p.id));
  const [stage, setStage] = useState<'intro' | 'play' | 'result'>('intro');
  const [result, setResult] = useState<GameResult | null>(null);
  const [entryId, setEntryId] = useState<string | null>(null);
  const [run, setRun] = useState(0);
  const saved = useRef(false);

  const players = useMemo(() => state.players.filter((p) => selected.includes(p.id)), [state.players, selected]);
  if (!game) return <p className="py-10 text-center font-bold">Dieses Spiel gibt es nicht.</p>;
  const fav = state.favorites.includes(game.id);
  const cat = categories.find((c) => c.id === game.categories[0])!;
  const Comp = game.component;

  const finish = (r: GameResult) => {
    stopSpeaking();
    if (saved.current) return;
    saved.current = true;
    const eid = applyFinishInput(dispatch, game.id, mode, selected, r);
    setEntryId(eid);
    setResult(r);
    setStage('result');
    sound.fanfare();
  };

  const start = () => {
    stopSpeaking();
    saved.current = false;
    setResult(null);
    setEntryId(null);
    setRun((n) => n + 1);
    setStage('play');
  };

  if (stage === 'play') {
    return <Comp key={run} mode={mode} players={players} onFinish={finish} />;
  }

  if (stage === 'result' && result) {
    const gotAwards = entryId ? state.history.find((h) => h.id === entryId)?.awards ?? [] : [];
    const total = Object.values(result.points).reduce((a, b) => a + (b ?? 0), 0) + result.teamPoints;
    return (
      <div className="flex flex-col gap-5">
        <Confetti />
        <div className="anim-pop rounded-[2rem] bg-gradient-to-br from-brand to-teal p-6 text-center text-white shadow-xl">
          <p className="text-6xl" aria-hidden>🎉</p>
          <h2 className="mt-2 text-3xl font-black">Geschafft!</h2>
          {result.summary && <p className="mt-1 text-lg font-bold opacity-95">{result.summary}</p>}
          {result.highlight && <p className="mt-2 rounded-full bg-white/20 px-4 py-1.5 text-sm font-bold">⭐ {result.highlight}</p>}
        </div>

        <Card className="flex flex-col gap-3 p-4">
          <h3 className="font-extrabold">Punkte dieser Runde</h3>
          <div className="grid grid-cols-2 gap-2">
            {players.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-soft p-3">
                <Avatar player={p} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{p.name}</p>
                  <p className="text-2xl font-black tabular-nums">+{result.points[p.id] ?? 0}</p>
                </div>
              </div>
            ))}
            <div className="col-span-2 flex items-center gap-3 rounded-2xl bg-teal/15 p-3 text-teal-800 dark:text-teal-200">
              <span className="text-3xl" aria-hidden>🤝</span>
              <div>
                <p className="text-sm font-bold">Team-Punkte</p>
                <p className="text-2xl font-black tabular-nums">+{result.teamPoints}</p>
              </div>
              <p className="ml-auto text-right text-xs font-bold">Familie gesamt<br /><span className="text-lg">+{total + gotAwards.length * 3}</span></p>
            </div>
          </div>
        </Card>

        <Card className="flex flex-col gap-3 p-4">
          <h3 className="font-extrabold">🏅 Auszeichnung vergeben (+3 Punkte)</h3>
          <p className="text-sm font-semibold text-muted">Nicht nur der Sieg zählt – wer war heute besonders? Tippe eine Auszeichnung an und dann die Person.</p>
          <AwardPicker
            players={players}
            given={gotAwards}
            onGive={(playerId, awardId) => {
              if (entryId) dispatch({ type: 'award', entryId, playerId, awardId });
              sound.success();
            }}
          />
        </Card>

        <Button size="xl" block icon={Play} onClick={start}>Nochmal spielen</Button>
        <div className="grid grid-cols-2 gap-3">
          <Button size="lg" variant="secondary" icon={Shuffle} onClick={() => go(`/spiel/${pick(games.filter((g) => g.id !== game.id)).id}`)}>Anderes Spiel</Button>
          <Button size="lg" variant="secondary" onClick={() => go('/')}>Zur Startseite</Button>
        </div>
      </div>
    );
  }

  const toggle = (pid: PlayerId) =>
    setSelected((s) => (s.includes(pid) ? (s.length > 1 ? s.filter((x) => x !== pid) : s) : [...s, pid]));

  return (
    <div className="flex flex-col gap-5">
      <div className={`rounded-[2rem] bg-gradient-to-br ${cat.color} p-6 text-white shadow-lg`}>
        <div className="flex items-start justify-between gap-2">
          <span className="text-6xl" aria-hidden>{game.emoji}</span>
          <button
            type="button"
            aria-label={fav ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
            aria-pressed={fav}
            onClick={() => dispatch({ type: 'toggleFavorite', gameId: game.id })}
            className="flex size-12 items-center justify-center rounded-full bg-white/25 active:scale-90"
          >
            <Heart className={`size-6 ${fav ? 'fill-white' : ''}`} />
          </button>
        </div>
        <h2 className="mt-2 text-3xl font-black">{game.title}</h2>
        <p className="mt-1 font-semibold opacity-95">{game.short}</p>
        <p className="mt-3 flex flex-wrap gap-3 text-sm font-bold">
          <span className="flex items-center gap-1"><Clock className="size-4" /> ca. {game.minutes} Min.</span>
          {game.material && <span className="flex items-center gap-1"><Package className="size-4" /> {game.material}</span>}
        </p>
      </div>

      <Card className="p-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-extrabold">So wird gespielt</h3>
          {canSpeak() && (
            <Button variant="ghost" icon={Volume2} onClick={() => speak(`${game.title}. ${game.rules.join(' ')}`)}>Vorlesen</Button>
          )}
        </div>
        <ol className="mt-2 flex flex-col gap-2">
          {game.rules.map((r, i) => (
            <li key={i} className="flex gap-3 text-base font-semibold">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-sm font-black text-white">{i + 1}</span>
              {r}
            </li>
          ))}
        </ol>
      </Card>

      <div>
        <h3 className="mb-2 font-extrabold">Wer spielt mit?</h3>
        <div className="grid grid-cols-3 gap-2">
          {state.players.map((p) => {
            const on = selected.includes(p.id);
            return (
              <button key={p.id} type="button" aria-pressed={on} onClick={() => toggle(p.id)} className={`flex min-h-24 flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 font-bold transition active:scale-95 ${on ? 'border-brand bg-brand/10' : 'border-line bg-card opacity-60'}`}>
                <Avatar player={p} size="lg" />
                <span className="max-w-full truncate text-sm">{p.name}</span>
                <span className="text-xs text-muted">{p.age === null ? 'Erwachsen' : `${p.age} Jahre`}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="mb-2 font-extrabold">Spielweise</h3>
        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Spielweise">
          {MODES.map((m) => (
            <button key={m.id} type="button" role="radio" aria-checked={mode === m.id} onClick={() => { sound.tap(); setMode(m.id); }} className={`flex min-h-16 items-center gap-3 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${mode === m.id ? 'border-brand bg-brand/10' : 'border-line bg-card'}`}>
              <span className="text-3xl" aria-hidden>{m.emoji}</span>
              <span className="flex-1">
                <span className="block font-extrabold">{m.title}</span>
                <span className="block text-sm font-medium text-muted">{m.desc}</span>
              </span>
              {mode === m.id && <Check className="size-6 text-brand" />}
            </button>
          ))}
        </div>
      </div>

      <Button size="xl" block icon={Play} onClick={start}>Spiel starten</Button>
    </div>
  );
}

function AwardPicker({ players, given, onGive }: { players: { id: PlayerId; name: string; avatar: string }[]; given: { playerId: PlayerId; awardId: string }[]; onGive: (p: PlayerId, a: string) => void }) {
  const [awardId, setAwardId] = useState<string | null>(null);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {awards.map((a) => (
          <button key={a.id} type="button" aria-pressed={awardId === a.id} onClick={() => setAwardId(awardId === a.id ? null : a.id)} className={`min-h-11 rounded-full px-3 text-sm font-bold active:scale-95 ${awardId === a.id ? 'bg-sun text-slate-900' : 'bg-soft'}`}>
            {a.emoji} {a.title}
          </button>
        ))}
      </div>
      {awardId && (
        <div className="anim-up flex flex-wrap gap-2">
          {players.map((p) => (
            <Button key={p.id} variant="secondary" onClick={() => { onGive(p.id, awardId); setAwardId(null); }}>
              {p.avatar} {p.name}
            </Button>
          ))}
        </div>
      )}
      {given.length > 0 && (
        <ul className="flex flex-col gap-1">
          {given.map((g, i) => {
            const a = awards.find((x) => x.id === g.awardId);
            const p = players.find((x) => x.id === g.playerId);
            return <li key={i} className="rounded-xl bg-sun/25 px-3 py-2 text-sm font-bold">{a?.emoji} {a?.title} → {p?.avatar} {p?.name}</li>;
          })}
        </ul>
      )}
    </div>
  );
}
