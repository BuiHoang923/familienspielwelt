import { useEffect, useMemo, useState } from 'react';

const COLORS = ['#3b82f6', '#14b8a6', '#facc15', '#fb923c', '#22c55e', '#f472b6'];

export function Confetti({ count = 70, duration = 3200 }: { count?: number; duration?: number }) {
  const [show, setShow] = useState(true);
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        dx: `${(Math.random() - 0.5) * 30}vw`,
        delay: Math.random() * 0.6,
        dur: 2 + Math.random() * 1.4,
        color: COLORS[i % COLORS.length],
        w: 6 + Math.random() * 8,
        round: Math.random() > 0.6,
      })),
    [count],
  );
  useEffect(() => {
    const id = window.setTimeout(() => setShow(false), duration);
    return () => window.clearTimeout(id);
  }, [duration]);
  if (!show || document.documentElement.classList.contains('no-anim')) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {pieces.map((p) => (
        <span
          key={p.id}
          className="absolute top-0 block"
          style={{
            left: `${p.left}%`,
            width: p.w,
            height: p.round ? p.w : p.w * 1.6,
            background: p.color,
            borderRadius: p.round ? '50%' : 2,
            ['--dx' as string]: p.dx,
            animation: `confetti-fall ${p.dur}s ${p.delay}s ease-in forwards`,
          }}
        />
      ))}
    </div>
  );
}
