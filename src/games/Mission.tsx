import { useMemo, useState } from 'react';
import { Check, Lightbulb } from 'lucide-react';
import type { GameProps } from '../types/app';
import type { Mission as MissionDef } from '../types/content';
import { missions } from '../data/missions';
import { Button, Card, ProgressBar } from '../components/ui';
import { EndButton } from '../components/game-ui';
import { Confetti } from '../components/Confetti';
import { normalizeAnswer } from '../utils/text';
import { useLevels, levelColor, levelLabel } from './useLevels';
import { sound } from '../utils/sound';

export function Mission({ mode, players, onFinish }: GameProps) {
  const { forGroup } = useLevels(mode);
  const levels = useMemo(() => forGroup(players), [forGroup, players]);
  const available = useMemo(() => {
    const ok = missions.filter((m) => levels.includes(m.level));
    return ok.length ? ok : missions;
  }, [levels]);
  const [mission, setMission] = useState<MissionDef | null>(null);
  const [step, setStep] = useState(0);
  const [answer, setAnswer] = useState('');
  const [wrong, setWrong] = useState(false);
  const [hint, setHint] = useState(false);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [done, setDone] = useState(false);

  if (!mission) {
    return (
      <div className="flex flex-col gap-4">
        <p className="text-center text-lg font-bold">Agenten, wählt eure Mission!</p>
        {available.map((m) => (
          <button key={m.title} type="button" onClick={() => { sound.tap(); setMission(m); }} className="flex min-h-20 items-center gap-4 rounded-3xl border-2 border-line bg-card p-4 text-left active:scale-[0.98] hover:border-brand">
            <span className="text-4xl" aria-hidden>{m.emoji}</span>
            <span className="flex-1">
              <span className="block text-lg font-extrabold">{m.title}</span>
              <span className="text-sm font-semibold text-muted">{m.steps.length} Aufgaben</span>
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${levelColor[m.level]}`}>{levelLabel[m.level]}</span>
          </button>
        ))}
      </div>
    );
  }

  const s = mission.steps[step];
  const last = step === mission.steps.length - 1;

  const next = () => {
    setAnswer('');
    setWrong(false);
    setHint(false);
    if (last) {
      sound.fanfare();
      setDone(true);
    } else setStep(step + 1);
  };

  const check = () => {
    if (s.kind === 'aufgabe') return;
    if (normalizeAnswer(answer) === normalizeAnswer(s.answer)) {
      sound.success();
      next();
    } else {
      sound.fail();
      setWrong(true);
    }
  };

  const finish = (completed: boolean) =>
    onFinish({
      points: {},
      teamPoints: completed ? Math.max(4, mission.steps.length * 2 + 2 - hintsUsed) : Math.min(step, 3),
      summary: completed ? `Mission „${mission.title}“ erfüllt` : `Mission „${mission.title}“ abgebrochen`,
    });

  if (done) {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <Confetti />
        <span className="anim-float text-8xl">{mission.emoji}</span>
        <h2 className="text-3xl font-black">Mission erfüllt!</h2>
        <p className="text-lg font-bold text-muted">Gute Arbeit, Agenten. {hintsUsed === 0 ? 'Ganz ohne Hilfe – Spitzenklasse!' : `${hintsUsed} Tipp${hintsUsed === 1 ? '' : 's'} gebraucht.`}</p>
        <Button size="xl" block onClick={() => finish(true)}>Weiter</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ProgressBar value={step} max={mission.steps.length} color="bg-tangerine" label="Missionsfortschritt" />
      {step === 0 && (
        <Card className="p-5">
          <p className="text-3xl">{mission.emoji}</p>
          <p className="mt-1 text-xl font-extrabold">{mission.title}</p>
          <p className="mt-2 font-semibold text-muted">{mission.briefing}</p>
        </Card>
      )}
      <div key={step} className="anim-pop rounded-[2rem] bg-gradient-to-br from-slate-700 to-indigo-800 p-6 text-white shadow-xl">
        <p className="mb-2 text-sm font-bold uppercase tracking-wide text-sky-200">
          Aufgabe {step + 1} von {mission.steps.length} · {s.kind === 'aufgabe' ? 'Tat' : s.kind === 'raetsel' ? 'Rätsel' : 'Geheimcode'}
        </p>
        <p className="text-xl font-bold leading-snug">{s.text}</p>
        {s.kind === 'code' && (
          <p className="mt-4 rounded-2xl bg-black/30 p-4 text-center font-mono text-3xl font-black tracking-widest">{s.cipher}</p>
        )}
      </div>

      {s.kind === 'aufgabe' ? (
        <Button size="xl" variant="success" block icon={Check} onClick={next}>Erledigt!</Button>
      ) : (
        <>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); check(); }}>
            <input
              value={answer}
              onChange={(e) => { setAnswer(e.target.value); setWrong(false); }}
              autoComplete="off"
              autoCapitalize="characters"
              aria-label="Lösung eingeben"
              placeholder="Lösung …"
              className={`min-h-14 min-w-0 flex-1 rounded-2xl border-2 bg-card px-4 text-xl font-bold uppercase outline-none focus:border-brand ${wrong ? 'anim-shake border-rose-500' : 'border-line'}`}
            />
            <Button type="submit" size="lg" disabled={answer.trim().length === 0}>Prüfen</Button>
          </form>
          {wrong && <p role="alert" className="text-center font-bold text-rose-500">Das stimmt noch nicht – versucht es noch einmal!</p>}
          {hint ? (
            <p className="anim-pop rounded-2xl bg-sun/30 p-3 text-center font-bold">💡 {s.hint}</p>
          ) : (
            <Button variant="secondary" icon={Lightbulb} onClick={() => { setHint(true); setHintsUsed((h) => h + 1); }}>Tipp</Button>
          )}
          {wrong && (
            <Button variant="ghost" onClick={next} className="mx-auto text-muted">Überspringen (Lösung: {s.answer})</Button>
          )}
        </>
      )}
      <EndButton onClick={() => finish(false)} label="Mission abbrechen" />
    </div>
  );
}
