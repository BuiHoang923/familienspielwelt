import { useMemo, useState } from 'react';
import { ArrowRight, Eye, Plus, Trash2, Volume2 } from 'lucide-react';
import type { GameProps } from '../types/app';
import type { TreasureClue } from '../types/content';
import { treasureClues } from '../data/treasure';
import { shuffle } from '../utils/random';
import { Button, Card, Chip, ProgressBar } from '../components/ui';
import { EndButton, SetupBlock } from '../components/game-ui';
import { useStore } from '../store/store';
import { useLevels } from './useLevels';
import { canSpeak, speak, stopSpeaking } from '../utils/speech';
import { sound } from '../utils/sound';

type Phase = 'setup' | 'prepare' | 'hunt' | 'found';
type Source = 'app' | 'eigene';

/** Für jeden Ort höchstens einen Hinweis, damit die Spur durchs ganze Haus führt. */
export function buildHunt(pool: TreasureClue[], levels: number[], length: number): TreasureClue[] {
  const byPlace = new Map<string, TreasureClue[]>();
  for (const c of shuffle(pool)) {
    const place = c.place.split('(')[0].trim();
    byPlace.set(place, [...(byPlace.get(place) ?? []), c]);
  }
  const chosen: TreasureClue[] = [];
  for (const [, list] of shuffle([...byPlace.entries()])) {
    const fit = list.find((c) => levels.includes(c.level)) ?? list[0];
    chosen.push(fit);
    if (chosen.length >= length) break;
  }
  return chosen;
}

export function Treasure({ mode, players, onFinish }: GameProps) {
  const { state, dispatch } = useStore();
  const { forGroup } = useLevels(mode);
  const [length, setLength] = useState(5);
  const [source, setSource] = useState<Source>('app');
  const [hard, setHard] = useState(false);
  const [phase, setPhase] = useState<Phase>('setup');
  const [hunt, setHunt] = useState<TreasureClue[]>([]);
  const [idx, setIdx] = useState(0);
  const [prep, setPrep] = useState(0);
  const [peek, setPeek] = useState(false);
  const [newPlace, setNewPlace] = useState('');
  const [newClue, setNewClue] = useState('');
  const levels = useMemo(() => (hard ? [3] : forGroup(players)), [hard, forGroup, players]);

  const custom: TreasureClue[] = state.customClues.map((c) => ({ place: c.place, clue: c.clue, level: 2 }));
  const usable = source === 'eigene' ? custom : treasureClues;

  const begin = () => {
    const h = source === 'eigene' ? custom : buildHunt(usable, levels, length);
    if (!h.length) return;
    setHunt(h);
    setIdx(0);
    setPrep(0);
    setPhase('prepare');
  };

  const addClue = () => {
    if (newPlace.trim().length < 2 || newClue.trim().length < 5) return;
    dispatch({ type: 'addClue', clue: { place: newPlace.trim(), clue: newClue.trim() } });
    setNewPlace('');
    setNewClue('');
  };

  const finish = (found: number) => {
    stopSpeaking();
    onFinish({ points: {}, teamPoints: found * 2 + (found === hunt.length ? 5 : 0), summary: `Schatzsuche: ${found} von ${hunt.length} Hinweisen gefunden` });
  };

  if (phase === 'setup') {
    return (
      <div className="flex flex-col gap-6">
        <SetupBlock title="Woher kommen die Hinweise?">
          <Chip active={source === 'app'} onClick={() => setSource('app')}>Aus der App</Chip>
          <Chip active={source === 'eigene'} onClick={() => setSource('eigene')}>Eigene Hinweise ({state.customClues.length})</Chip>
        </SetupBlock>
        {source === 'app' && (
          <>
            <SetupBlock title="Wie viele Hinweise?">
              {[5, 10, 15].map((n) => <Chip key={n} active={length === n} onClick={() => setLength(n)}>{n}</Chip>)}
            </SetupBlock>
            <SetupBlock title="Schwierigkeit">
              <Chip active={!hard} onClick={() => setHard(false)}>Passend zum Alter</Chip>
              <Chip active={hard} onClick={() => setHard(true)}>Knifflig</Chip>
            </SetupBlock>
          </>
        )}
        {source === 'eigene' && (
          <Card className="flex flex-col gap-3 p-4">
            <p className="text-sm font-semibold text-muted">Papa schreibt eigene Rätsel – in der Reihenfolge, in der sie gefunden werden.</p>
            <input value={newPlace} onChange={(e) => setNewPlace(e.target.value)} placeholder="Versteck (z. B. Bücherregal, unten)" aria-label="Versteck" className="min-h-12 rounded-xl border-2 border-line bg-card px-3 font-semibold outline-none focus:border-brand" />
            <textarea value={newClue} onChange={(e) => setNewClue(e.target.value)} placeholder="Rätsel für die Kinder …" aria-label="Rätsel" rows={2} className="rounded-xl border-2 border-line bg-card px-3 py-2 font-semibold outline-none focus:border-brand" />
            <Button variant="secondary" icon={Plus} onClick={addClue} disabled={newPlace.trim().length < 2 || newClue.trim().length < 5}>Hinzufügen</Button>
            <ul className="flex flex-col gap-2">
              {state.customClues.map((c, i) => (
                <li key={i} className="flex items-start gap-2 rounded-xl bg-soft p-3 text-sm">
                  <span className="flex-1"><strong>{i + 1}. {c.place}:</strong> {c.clue}</span>
                  <button type="button" aria-label="Hinweis löschen" onClick={() => dispatch({ type: 'removeClue', index: i })} className="flex size-10 items-center justify-center rounded-lg text-rose-500"><Trash2 className="size-5" /></button>
                </li>
              ))}
            </ul>
          </Card>
        )}
        <p className="rounded-2xl bg-amber-100 p-4 text-sm font-semibold text-amber-900 dark:bg-amber-900/30 dark:text-amber-100">
          Sicherheit: Versteckt nichts am Herd, an Steckdosen, Fenstern, Treppen oder hoch oben.
        </p>
        <Button size="xl" block disabled={source === 'eigene' && custom.length === 0} onClick={begin}>Schatzsuche vorbereiten 🗺️</Button>
      </div>
    );
  }

  if (phase === 'prepare') {
    const place = hunt[prep];
    const nextClue = hunt[prep + 1];
    const last = prep === hunt.length - 1;
    return (
      <div className="flex flex-col gap-5">
        <div className="rounded-2xl bg-sun/30 p-4 text-center font-bold">🤫 Papa-Teil: Die Kinder dürfen nicht mitlesen!</div>
        <ProgressBar value={prep + 1} max={hunt.length} label="Vorbereitung" />
        <Card className="p-5 text-center">
          <p className="text-sm font-bold text-muted">Versteck {prep + 1} von {hunt.length}</p>
          <p className="mt-2 text-lg font-extrabold">Lege hier etwas hin:</p>
          <p className="mt-2 rounded-2xl bg-soft p-4 text-xl font-black">{place.place}</p>
          {last ? (
            <p className="mt-3 text-sm font-semibold text-muted">🏆 Hier kommt der Schatz hin – zum Beispiel eine Kleinigkeit zum Naschen oder ein Gutschein für einen Spieleabend.</p>
          ) : (
            <>
              <p className="mt-3 text-sm font-semibold text-muted">Schreibe diesen Hinweis auf einen Zettel (er führt zum nächsten Versteck):</p>
              <p className="mt-2 rounded-2xl border-2 border-dashed border-line p-3 text-base font-bold">{nextClue.clue}</p>
            </>
          )}
        </Card>
        <p className="text-center text-sm font-semibold text-muted">
          {prep === 0 ? 'Danach liest die App den ersten Hinweis vor. ' : ''}Wer das Versteck findet, tippt „Gefunden“ – die App zeigt dann den nächsten Hinweis.
        </p>
        <Button size="lg" block icon={ArrowRight} onClick={() => (last ? setPhase('hunt') : setPrep(prep + 1))}>
          {last ? 'Alles versteckt – Suche starten!' : 'Weiter'}
        </Button>
      </div>
    );
  }

  const c = hunt[idx];
  if (phase === 'found') {
    return (
      <div className="flex flex-col items-center gap-5 text-center">
        <span className="anim-float text-8xl">🏆</span>
        <h2 className="text-3xl font-black">Der Schatz ist gefunden!</h2>
        <p className="text-lg font-bold text-muted">{hunt.length} Hinweise – tolle Teamarbeit!</p>
        <Button size="xl" block onClick={() => finish(hunt.length)}>Weiter</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ProgressBar value={idx} max={hunt.length} color="bg-tangerine" label="Fortschritt der Schatzsuche" />
      <p className="text-center text-sm font-bold text-muted">Hinweis {idx + 1} von {hunt.length}</p>
      <div key={idx} className="anim-pop rounded-[2rem] bg-gradient-to-br from-amber-300 to-orange-400 p-1 shadow-xl">
        <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-[1.8rem] bg-card p-6 text-center">
          <span className="text-4xl" aria-hidden>🗝️</span>
          <p className="text-2xl font-extrabold leading-snug">{c.clue}</p>
          {canSpeak() && (
            <Button variant="ghost" icon={Volume2} onClick={() => speak(c.clue)}>Vorlesen</Button>
          )}
        </div>
      </div>
      {peek ? <p className="anim-pop rounded-2xl bg-soft p-3 text-center font-bold">Tipp für Papa: {c.place}</p> : (
        <Button variant="secondary" icon={Eye} onClick={() => setPeek(true)}>Tipp (nur für Papa)</Button>
      )}
      <Button size="xl" variant="success" block onClick={() => {
        sound.success();
        setPeek(false);
        if (idx + 1 >= hunt.length) { sound.fanfare(); setPhase('found'); } else setIdx(idx + 1);
      }}>
        Gefunden! ✅
      </Button>
      <EndButton onClick={() => finish(idx)} label="Suche beenden" />
    </div>
  );
}
