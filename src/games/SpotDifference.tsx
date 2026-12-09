import { useMemo, useRef, useState } from 'react';
import { Lightbulb, SkipForward } from 'lucide-react';
import type { GameProps } from '../types/app';
import type { SceneItem, SpotDiff, SpotPuzzle } from '../types/content';
import { spotPuzzles } from '../data/spotTheDifference';
import { Deck } from '../utils/random';
import { Button, ProgressBar } from '../components/ui';
import { EndButton } from '../components/game-ui';
import { useLevels } from './useLevels';
import { sound } from '../utils/sound';

const HIT_RADIUS = 38;
const ROUNDS = 3;

interface Spot { x: number; y: number }

function applyDiffs(items: SceneItem[], diffs: SpotDiff[]): SceneItem[] {
  const out = items.map((i) => ({ ...i }));
  const removed = new Set<number>();
  for (const d of diffs) {
    if (d.kind === 'remove') removed.add(d.i);
    else if (d.kind === 'swap') out[d.i].e = d.e;
    else if (d.kind === 'size') out[d.i].s = d.s;
    else if (d.kind === 'move') { out[d.i].x = d.x; out[d.i].y = d.y; }
  }
  const res = out.filter((_, i) => !removed.has(i));
  for (const d of diffs) if (d.kind === 'add') res.push({ e: d.e, x: d.x, y: d.y, s: d.s });
  return res;
}

/** Position(en), an denen ein Unterschied getippt werden kann. */
function diffSpots(p: SpotPuzzle, d: SpotDiff): Spot[] {
  if (d.kind === 'add') return [{ x: d.x, y: d.y }];
  const it = p.items[d.i];
  if (d.kind === 'move') return [{ x: it.x, y: it.y }, { x: d.x, y: d.y }];
  return [{ x: it.x, y: it.y }];
}

function Scene({ puzzle, items, onTap, found, wrongTap, hintSpot }: { puzzle: SpotPuzzle; items: SceneItem[]; onTap?: (p: Spot) => void; found?: Spot[]; wrongTap?: Spot | null; hintSpot?: Spot | null }) {
  const ref = useRef<SVGSVGElement>(null);
  return (
    <svg
      ref={ref}
      viewBox="0 0 400 300"
      className="w-full touch-manipulation rounded-2xl border-2 border-line shadow-sm"
      role={onTap ? 'button' : 'img'}
      aria-label={onTap ? 'Bild mit Unterschieden – tippe auf einen Unterschied' : 'Originalbild'}
      onPointerDown={(e) => {
        if (!onTap || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        onTap({ x: ((e.clientX - r.left) / r.width) * 400, y: ((e.clientY - r.top) / r.height) * 300 });
      }}
    >
      <rect width="400" height="300" fill={puzzle.sky} />
      {puzzle.ground && <rect y={puzzle.ground.y} width="400" height={300 - puzzle.ground.y} fill={puzzle.ground.color} />}
      {items.map((it, i) => (
        <text key={i} x={it.x} y={it.y} fontSize={it.s} textAnchor="middle" dominantBaseline="central" style={{ userSelect: 'none' }}>
          {it.e}
        </text>
      ))}
      {found?.map((f, i) => (
        <circle key={i} cx={f.x} cy={f.y} r={HIT_RADIUS - 8} fill="none" stroke="#22c55e" strokeWidth="5" />
      ))}
      {wrongTap && <text x={wrongTap.x} y={wrongTap.y} fontSize="30" textAnchor="middle" dominantBaseline="central">❌</text>}
      {hintSpot && <circle cx={hintSpot.x} cy={hintSpot.y} r={HIT_RADIUS} fill="none" stroke="#facc15" strokeWidth="4" strokeDasharray="8 6" />}
    </svg>
  );
}

export function SpotDifference({ mode, players, onFinish }: GameProps) {
  const { forGroup } = useLevels(mode);
  const levels = useMemo(() => forGroup(players), [forGroup, players]);
  const deck = useRef(new Deck(spotPuzzles));
  const [round, setRound] = useState(0);
  const [puzzle, setPuzzle] = useState<SpotPuzzle>(() => deck.current.draw((p) => levels.includes(p.level)) ?? deck.current.draw()!);
  const [foundIdx, setFoundIdx] = useState<number[]>([]);
  const [wrong, setWrong] = useState<Spot | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [hints, setHints] = useState(0);
  const [hintSpot, setHintSpot] = useState<Spot | null>(null);
  const [team, setTeam] = useState(0);
  const [totalFound, setTotalFound] = useState(0);

  const right = useMemo(() => applyDiffs(puzzle.items, puzzle.diffs), [puzzle]);
  const spots = useMemo(() => puzzle.diffs.map((d) => diffSpots(puzzle, d)), [puzzle]);
  const foundSpots = foundIdx.flatMap((i) => spots[i]);
  const done = foundIdx.length === puzzle.diffs.length;

  const tap = (p: Spot) => {
    if (done) return;
    setHintSpot(null);
    const hit = spots.findIndex((ss, i) => !foundIdx.includes(i) && ss.some((s) => Math.hypot(s.x - p.x, s.y - p.y) <= HIT_RADIUS));
    if (hit >= 0) {
      sound.success();
      setFoundIdx((f) => [...f, hit]);
      setWrong(null);
    } else {
      sound.fail();
      setWrong(p);
      setMistakes((m) => m + 1);
      window.setTimeout(() => setWrong(null), 700);
    }
  };

  const hint = () => {
    const i = puzzle.diffs.findIndex((_, k) => !foundIdx.includes(k));
    if (i >= 0) {
      setHintSpot(spots[i][spots[i].length - 1]);
      setHints((h) => h + 1);
    }
  };

  const completeRound = () => {
    const bonus = Math.max(1, puzzle.diffs.length - Math.min(mistakes, 3) - hints);
    const t = team + bonus;
    const found = totalFound + puzzle.diffs.length;
    setTeam(t);
    setTotalFound(found);
    if (round + 1 >= ROUNDS) {
      onFinish({ points: {}, teamPoints: t, summary: `${found} Unterschiede gemeinsam gefunden` });
      return;
    }
    setRound(round + 1);
    setPuzzle(deck.current.draw((p) => levels.includes(p.level)) ?? deck.current.draw()!);
    setFoundIdx([]);
    setMistakes(0);
    setHints(0);
    setWrong(null);
    setHintSpot(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold">{puzzle.title}</h2>
        <span className="text-sm font-bold text-muted tabular-nums">Bild {round + 1}/{ROUNDS}</span>
      </div>
      <ProgressBar value={foundIdx.length} max={puzzle.diffs.length} color="bg-leaf" label="Gefundene Unterschiede" />
      <p className="text-center font-bold">
        Gefunden: <span className="text-2xl text-leaf tabular-nums">{foundIdx.length}</span> von {puzzle.diffs.length}
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        <Scene puzzle={puzzle} items={puzzle.items} />
        <Scene puzzle={puzzle} items={right} onTap={tap} found={foundSpots} wrongTap={wrong} hintSpot={hintSpot} />
      </div>
      <p className="text-center text-sm font-semibold text-muted">Tippt im unteren/rechten Bild auf jeden Unterschied. Zusammen suchen!</p>
      {!done && (
        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={Lightbulb} onClick={hint}>Tipp</Button>
          <Button variant="secondary" icon={SkipForward} onClick={completeRound}>Aufgeben</Button>
        </div>
      )}
      {done && (
        <Button size="xl" variant="success" block onClick={completeRound}>
          {round + 1 >= ROUNDS ? 'Auswertung 🎉' : 'Alle gefunden! Weiter ➜'}
        </Button>
      )}
      <EndButton onClick={() => onFinish({ points: {}, teamPoints: team, summary: `${totalFound + foundIdx.length} Unterschiede gefunden` })} />
    </div>
  );
}
