import { useState, type ReactNode } from 'react';
import { Eye, Users, X } from 'lucide-react';
import type { Player, PlayerId } from '../types/app';
import { Avatar, Button } from './ui';
import { sound } from '../utils/sound';

/** Verdeckte Karte: Nur die genannte Person soll hinschauen, dann aufdecken. */
export function HiddenCard({ who, onReveal, hint }: { who: ReactNode; onReveal: () => void; hint?: string }) {
  return (
    <button
      type="button"
      onClick={() => {
        sound.tap();
        onReveal();
      }}
      className="anim-pop flex min-h-64 w-full flex-col items-center justify-center gap-4 rounded-[2rem] bg-gradient-to-br from-indigo-500 via-blue-500 to-teal-400 p-6 text-white shadow-xl active:scale-[0.99]"
    >
      <Eye className="size-14 anim-float" strokeWidth={2} />
      <span className="text-2xl font-black">{who}</span>
      <span className="rounded-full bg-white/20 px-5 py-2 text-lg font-bold">Tippen zum Aufdecken</span>
      {hint && <span className="text-sm font-semibold text-white/85">{hint}</span>}
    </button>
  );
}

/** „Wer hat's erraten?“ – Auswahl einer Person, des Teams oder niemand. */
export function WhoGotIt({
  players,
  exclude,
  onPick,
  question = 'Wer hat es erraten?',
  allowTeam = true,
}: {
  players: Player[];
  exclude?: PlayerId;
  onPick: (id: PlayerId | 'team' | null) => void;
  question?: string;
  allowTeam?: boolean;
}) {
  const candidates = players.filter((p) => p.id !== exclude);
  return (
    <div className="anim-up flex flex-col gap-3">
      <p className="text-center text-lg font-extrabold">{question}</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {candidates.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => {
              sound.success();
              onPick(p.id);
            }}
            className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-line bg-card px-4 font-bold active:scale-95 hover:border-brand"
          >
            <Avatar player={p} size="sm" />
            <span className="truncate">{p.name}</span>
          </button>
        ))}
        {allowTeam && candidates.length > 1 && (
          <button
            type="button"
            onClick={() => {
              sound.success();
              onPick('team');
            }}
            className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-teal/40 bg-teal/10 px-4 font-bold text-teal-700 dark:text-teal-300 active:scale-95"
          >
            <Users className="size-6" /> Zusammen
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            sound.fail();
            onPick(null);
          }}
          className="flex min-h-16 items-center gap-3 rounded-2xl border-2 border-line bg-soft px-4 font-bold text-muted active:scale-95"
        >
          <X className="size-6" /> Niemand
        </button>
      </div>
    </div>
  );
}

/** Kleine Punkteübersicht während eines Spiels */
export function LiveScore({ players, points, team }: { players: Player[]; points: Partial<Record<PlayerId, number>>; team: number }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2" aria-label="Punktestand">
      {players.map((p) => (
        <span key={p.id} className="flex items-center gap-1.5 rounded-full bg-soft py-1 pl-1 pr-3 text-sm font-bold">
          <span className="text-lg">{p.avatar}</span>
          <span className="tabular-nums">{points[p.id] ?? 0}</span>
        </span>
      ))}
      <span className="flex items-center gap-1.5 rounded-full bg-teal/15 px-3 py-1.5 text-sm font-bold text-teal-700 dark:text-teal-300">
        <Users className="size-4" /> <span className="tabular-nums">{team}</span>
      </span>
    </div>
  );
}

/** Setup-Abschnitt in einem Spiel */
export function SetupBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="text-sm font-extrabold uppercase tracking-wide text-muted">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

export function EndButton({ onClick, label = 'Spiel beenden' }: { onClick: () => void; label?: string }) {
  return (
    <Button variant="ghost" onClick={onClick} className="mx-auto text-muted">
      {label}
    </Button>
  );
}

/** Punktezähler für eine Runde: Hilfsfunktion zum Addieren. */
export function addPoints(prev: Partial<Record<PlayerId, number>>, id: PlayerId, n = 1) {
  return { ...prev, [id]: (prev[id] ?? 0) + n };
}

export function useRotation(players: Player[]) {
  const [turn, setTurn] = useState(0);
  return {
    turn,
    current: players[turn % players.length],
    next: () => setTurn((t) => t + 1),
    round: Math.floor(turn / players.length) + 1,
  };
}

/** Wer hat die meisten Punkte? (Leer, wenn niemand gepunktet hat.) */
export function winnersOf(p: Partial<Record<PlayerId, number>>): PlayerId[] {
  const best = Math.max(0, ...Object.values(p).map((v) => v ?? 0));
  return best > 0 ? (Object.keys(p) as PlayerId[]).filter((id) => p[id] === best) : [];
}
