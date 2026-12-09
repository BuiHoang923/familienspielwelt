import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { sound, vibrate } from '../utils/sound';
import { formatSeconds } from '../utils/date';

export function useCountdown(initial: number, onEnd?: () => void) {
  const [total, setTotal] = useState(initial);
  const [remaining, setRemaining] = useState(initial);
  const [running, setRunning] = useState(false);
  const endAt = useRef<number | null>(null);
  const lastTick = useRef<number>(Math.ceil(initial));
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, ((endAt.current ?? Date.now()) - Date.now()) / 1000);
      setRemaining(left);
      const whole = Math.ceil(left);
      if (whole !== lastTick.current) {
        lastTick.current = whole;
        if (whole > 0 && whole <= 5) sound.tick();
      }
      if (left <= 0) {
        setRunning(false);
        endAt.current = null;
        sound.alarm();
        vibrate([200, 100, 200]);
        onEndRef.current?.();
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [running]);

  const start = useCallback(() => {
    setRemaining((r) => {
      const from = r <= 0 ? total : r;
      endAt.current = Date.now() + from * 1000;
      lastTick.current = Math.ceil(from);
      return from;
    });
    setRunning(true);
  }, [total]);

  const pause = useCallback(() => {
    setRunning(false);
    endAt.current = null;
  }, []);

  const reset = useCallback((seconds?: number) => {
    const s = seconds ?? total;
    setRunning(false);
    endAt.current = null;
    setTotal(s);
    setRemaining(s);
    lastTick.current = Math.ceil(s);
  }, [total]);

  return { total, remaining, running, start, pause, reset, finished: remaining <= 0 };
}

export function TimerRing({ remaining, total, size = 160 }: { remaining: number; total: number; size?: number }) {
  const r = 44;
  const c = 2 * Math.PI * r;
  const frac = total > 0 ? remaining / total : 0;
  const color = frac > 0.5 ? '#14b8a6' : frac > 0.2 ? '#facc15' : '#f43f5e';
  return (
    <div className="relative" style={{ width: size, height: size }} role="timer" aria-live="off" aria-label={`${Math.ceil(remaining)} Sekunden`}>
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="var(--c-soft)" strokeWidth="9" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - frac)}
          style={{ transition: 'stroke-dashoffset 0.1s linear, stroke 0.3s' }}
        />
      </svg>
      <span className={`absolute inset-0 flex items-center justify-center font-black tabular-nums ${size >= 140 ? 'text-5xl' : 'text-2xl'} ${remaining <= 5 && remaining > 0 ? 'text-rose-500' : ''}`}>
        {formatSeconds(remaining)}
      </span>
    </div>
  );
}

const CHOICES = [30, 60, 90, 120];

/** Optionaler Timer mit Start/Pause/Neustart und Zeitwahl. */
export function Timer({ seconds, onEnd, compact, autoStart }: { seconds: number; onEnd?: () => void; compact?: boolean; autoStart?: boolean }) {
  const t = useCountdown(seconds, onEnd);
  const { start, reset } = t;

  useEffect(() => {
    reset(seconds);
    if (autoStart) {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
  }, [seconds, autoStart]);

  return (
    <div className={`flex items-center gap-4 ${compact ? 'flex-row' : 'flex-col'}`}>
      <TimerRing remaining={t.remaining} total={t.total} size={compact ? 84 : 160} />
      <div className="flex flex-col items-center gap-2">
        <div className="flex gap-2">
          {t.running ? (
            <button type="button" onClick={t.pause} className="flex min-h-12 items-center gap-2 rounded-2xl bg-sun px-5 font-bold text-slate-900 active:scale-95">
              <Pause className="size-5" /> Pause
            </button>
          ) : (
            <button type="button" onClick={t.start} className="flex min-h-12 items-center gap-2 rounded-2xl bg-teal px-5 font-bold text-white active:scale-95">
              <Play className="size-5" /> {t.remaining < t.total && t.remaining > 0 ? 'Weiter' : 'Timer starten'}
            </button>
          )}
          <button type="button" aria-label="Timer zurücksetzen" onClick={() => t.reset()} className="flex size-12 items-center justify-center rounded-2xl bg-soft active:scale-95">
            <RotateCcw className="size-5" />
          </button>
        </div>
        {!compact && !t.running && (
          <div className="flex gap-1.5">
            {CHOICES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => t.reset(c)}
                className={`min-h-10 rounded-full px-3 text-sm font-bold ${t.total === c ? 'bg-brand text-white' : 'bg-soft'}`}
              >
                {c} s
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
