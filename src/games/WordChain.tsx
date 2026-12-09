import { useEffect, useRef, useState } from 'react';
import { CornerDownLeft, SkipForward } from 'lucide-react';
import type { GameProps, PlayerId } from '../types/app';
import { Button, Chip, TurnBanner } from '../components/ui';
import { EndButton, LiveScore, SetupBlock, addPoints, winnersOf } from '../components/game-ui';
import { TimerRing, useCountdown } from '../components/Timer';
import { firstLetter, lastLetter } from '../utils/text';
import { sound } from '../utils/sound';
import { useStore } from '../store/store';

const THEMES: Record<string, string> = {
  Alles: 'Jedes Wort ist erlaubt (Namenwörter, keine Eigennamen).',
  Tiere: 'Nur Tiere.',
  Essen: 'Nur Essen und Trinken.',
  Orte: 'Nur Städte, Länder oder Orte.',
  Dinge: 'Nur Gegenstände.',
};

export function WordChain({ mode, players, onFinish }: GameProps) {
  const { state, dispatch } = useStore();
  const [theme, setTheme] = useState('Alles');
  const [seconds, setSeconds] = useState(mode === 'zeit' ? 15 : 0);
  const [started, setStarted] = useState(false);
  const [words, setWords] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [turn, setTurn] = useState(0);
  const [out, setOut] = useState<PlayerId[]>([]);
  const [points, setPoints] = useState<Partial<Record<PlayerId, number>>>({});
  const input = useRef<HTMLInputElement>(null);
  const coop = mode === 'koop' || mode === 'zeit';

  const active = players.filter((p) => !out.includes(p.id));
  const player = active[turn % Math.max(1, active.length)] ?? players[0];
  const needed = words.length ? lastLetter(words[words.length - 1]) : '';
  const record = state.records['wortkette'] ?? 0;

  const clock = useCountdown(seconds || 15, () => {
    setError(`Zeit abgelaufen! ${player.name} scheidet aus.`);
    sound.fail();
    skip(true);
  });

  useEffect(() => {
    if (started) input.current?.focus();
  }, [started, turn]);

  const advance = () => {
    setTurn((t) => t + 1);
    setText('');
    if (seconds) {
      clock.reset(seconds);
      clock.start();
    }
  };

  const submit = () => {
    const w = text.trim();
    if (w.length < 2) return setError('Bitte ein Wort eingeben.');
    if (!/^[A-Za-zÄÖÜäöüß-]+$/.test(w)) return setError('Nur Buchstaben, bitte.');
    if (needed && firstLetter(w) !== needed) return setError(`Das Wort muss mit „${needed}“ anfangen.`);
    if (words.some((x) => x.toLowerCase() === w.toLowerCase())) return setError('Dieses Wort gab es schon!');
    setError('');
    setWords([...words, w]);
    sound.success();
    if (coop) setPoints((p) => p);
    else setPoints((p) => addPoints(p, player.id));
    advance();
  };

  const skip = (timeout = false) => {
    if (coop) {
      end();
      return;
    }
    if (!timeout) sound.fail();
    const remaining = active.filter((p) => p.id !== player.id);
    setOut((o) => [...o, player.id]);
    if (remaining.length <= 1) {
      end(remaining[0]?.id);
      return;
    }
    setTurn((t) => t);
    setText('');
    if (seconds) {
      clock.reset(seconds);
      clock.start();
    }
  };

  const end = (winnerId?: PlayerId) => {
    const len = words.length;
    const teamPts = coop ? len : Math.floor(len / 3);
    const pts = { ...points };
    if (winnerId) pts[winnerId] = (pts[winnerId] ?? 0) + 2;
    let highlight: string | undefined;
    if (len > record) {
      dispatch({ type: 'record', key: 'wortkette', value: len });
      highlight = `Neuer Rekord: ${len} Wörter in der Kette!`;
    }
    onFinish({ points: coop ? {} : pts, teamPoints: teamPts, won: coop ? [] : winnerId ? [winnerId] : winnersOf(pts), summary: `Kette mit ${len} Wörtern`, highlight });
  };

  const start = () => {
    setStarted(true);
    if (seconds) {
      clock.reset(seconds);
      clock.start();
    }
  };

  if (!started) {
    return (
      <div className="flex flex-col gap-6">
        <SetupBlock title="Thema">
          {Object.keys(THEMES).map((t) => (
            <Chip key={t} active={theme === t} onClick={() => setTheme(t)}>
              {t}
            </Chip>
          ))}
        </SetupBlock>
        <p className="rounded-2xl bg-soft p-3 text-sm font-semibold text-muted">{THEMES[theme]}</p>
        <SetupBlock title="Zeit pro Wort">
          {[0, 10, 15, 30].map((s) => (
            <Chip key={s} active={seconds === s} onClick={() => setSeconds(s)}>
              {s === 0 ? 'Ohne Timer' : `${s} s`}
            </Chip>
          ))}
        </SetupBlock>
        <p className="rounded-2xl bg-soft p-4 text-sm font-semibold text-muted">
          {coop
            ? 'Gemeinsam eine möglichst lange Kette bauen. Jedes Wort ergibt einen Teampunkt. Rekord: ' + record + ' Wörter.'
            : 'Wer kein Wort mehr weiß, scheidet aus. Bei Umlauten zählt der Grundbuchstabe (Ä = A). Jedes Wort bringt einen Punkt.'}
        </p>
        <Button size="xl" block onClick={start}>
          Los geht’s! 🔗
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <TurnBanner
        player={player}
        text={
          <>
            {player.name}: Wort mit <span className="rounded-lg bg-brand px-2 py-0.5 text-white">{needed || '…'}</span>
            {THEMES[theme] && theme !== 'Alles' && <span className="block text-sm font-semibold text-muted">Thema: {theme}</span>}
          </>
        }
        right={seconds ? <TimerRing remaining={clock.remaining} total={seconds} size={64} /> : undefined}
      />

      <div className="flex min-h-24 flex-wrap items-center gap-2 rounded-2xl bg-soft p-3" aria-live="polite">
        {words.length === 0 && <span className="text-muted">Das erste Wort darf alles sein …</span>}
        {words.slice(-8).map((w, i, arr) => (
          <span key={w + i} className="flex items-center gap-2">
            <span className="rounded-xl bg-card px-3 py-1.5 text-lg font-bold shadow-sm">{w}</span>
            {i < arr.length - 1 && <span aria-hidden>→</span>}
          </span>
        ))}
      </div>

      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <input
          ref={input}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setError('');
          }}
          autoCapitalize="words"
          autoComplete="off"
          aria-label="Wort eingeben"
          placeholder={needed ? `Wort mit ${needed} …` : 'Erstes Wort …'}
          className="min-h-14 min-w-0 flex-1 rounded-2xl border-2 border-line bg-card px-4 text-xl font-bold outline-none focus:border-brand"
        />
        <Button type="submit" size="lg" icon={CornerDownLeft} aria-label="Wort bestätigen">
          OK
        </Button>
      </form>
      {error && <p role="alert" className="anim-shake text-center font-bold text-rose-500">{error}</p>}

      <Button variant="secondary" icon={SkipForward} onClick={() => skip()}>
        {coop ? 'Uns fällt nichts mehr ein – Ende' : `${player.name} weiß keins mehr`}
      </Button>

      <p className="text-center text-sm font-bold text-muted">Kette: {words.length} Wörter · Rekord: {record}</p>
      {!coop && <LiveScore players={players} points={points} team={0} />}
      <EndButton onClick={() => end()} />
    </div>
  );
}
