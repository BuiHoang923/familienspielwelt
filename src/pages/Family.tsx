import { useState } from 'react';
import { Heart, History, Medal, Trash2 } from 'lucide-react';
import { awards } from '../data/extras';
import { gameById } from '../games/registry';
import { useStore } from '../store/store';
import { Avatar, Button, Card, Chip, SectionTitle } from '../components/ui';
import { GameCard } from '../components/GameCard';
import { formatDate, formatTime } from '../utils/date';

export function FamilyPage() {
  const { state, dispatch } = useStore();
  const [confirm, setConfirm] = useState<'punkte' | 'verlauf' | null>(null);
  const sorted = [...state.players].sort((a, b) => b.points - a.points);
  const favs = state.favorites.map((id) => gameById(id)).filter((g): g is NonNullable<typeof g> => !!g);
  const records = Object.entries(state.records).filter(([k]) => k !== 'wortkette');

  return (
    <div className="flex flex-col">
      <div className="rounded-[2rem] bg-gradient-to-br from-amber-400 to-orange-500 p-6 text-center text-white shadow-lg">
        <p className="text-sm font-bold opacity-90">Gemeinsame Familienpunkte</p>
        <p className="text-6xl font-black tabular-nums">{state.familyPoints}</p>
        <p className="text-sm font-semibold opacity-95">Alle Punkte zählen – auch Teamarbeit und Mitfiebern!</p>
      </div>

      <SectionTitle icon={Medal}>Spielerinnen und Spieler</SectionTitle>
      <div className="flex flex-col gap-3">
        {sorted.map((p) => (
          <Card key={p.id} className="p-4">
            <div className="flex items-center gap-4">
              <Avatar player={p} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xl font-extrabold">{p.name}</p>
                <p className="text-sm font-semibold text-muted">Spiele: {p.gamesPlayed} · Challenges gewonnen: {p.challengesWon}</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-black tabular-nums">{p.points}</p>
                <p className="text-xs font-bold text-muted">Punkte</p>
              </div>
            </div>
            {Object.keys(p.awards).length > 0 && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {Object.entries(p.awards).map(([id, n]) => {
                  const a = awards.find((x) => x.id === id);
                  return a ? <span key={id} className="rounded-full bg-sun/30 px-3 py-1 text-xs font-bold">{a.emoji} {a.title}{n > 1 ? ` ×${n}` : ''}</span> : null;
                })}
              </div>
            )}
          </Card>
        ))}
      </div>

      {records.length > 0 && (
        <>
          <SectionTitle>🏅 Rekorde</SectionTitle>
          <Card className="flex flex-col divide-y divide-line">
            {records.slice(0, 8).map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-3 p-3 text-sm font-semibold">
                <span className="min-w-0 flex-1">{k.replace(/^challenge:/, '')}</span>
                <span className="text-lg font-black tabular-nums">{v}</span>
              </div>
            ))}
          </Card>
        </>
      )}

      <SectionTitle icon={Heart}>Favoriten</SectionTitle>
      {favs.length ? <div className="flex flex-col gap-3">{favs.map((g) => <GameCard key={g.id} game={g} compact />)}</div> : <p className="rounded-2xl bg-soft p-4 text-center text-sm font-semibold text-muted">Noch keine Favoriten.</p>}

      <SectionTitle icon={History}>Spielverlauf</SectionTitle>
      {state.history.length === 0 ? (
        <p className="rounded-2xl bg-soft p-4 text-center text-sm font-semibold text-muted">Noch nichts gespielt – los geht’s!</p>
      ) : (
        <div className="flex flex-col gap-2">
          {state.history.slice(0, 30).map((h) => {
            const g = gameById(h.gameId);
            return (
              <Card key={h.id} className="flex items-center gap-3 p-3">
                <span className="text-3xl" aria-hidden>{g?.emoji ?? '🎲'}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-extrabold">{g?.title ?? h.gameId}</p>
                  <p className="truncate text-sm font-semibold text-muted">{h.summary ?? '—'}</p>
                  <p className="text-xs font-semibold text-muted">{formatDate(h.date)}, {formatTime(h.date)} Uhr · {h.players.map((id) => state.players.find((p) => p.id === id)?.avatar).join(' ')}</p>
                </div>
                <span className="text-sm font-black text-brand tabular-nums">+{Object.values(h.points).reduce((a, b) => a + (b ?? 0), 0) + h.teamPoints}</span>
              </Card>
            );
          })}
        </div>
      )}

      <SectionTitle>Zurücksetzen</SectionTitle>
      <div className="flex flex-wrap gap-2">
        <Chip active={false} onClick={() => setConfirm('verlauf')}>Spielverlauf löschen</Chip>
        <Chip active={false} onClick={() => setConfirm('punkte')}>Punkte zurücksetzen</Chip>
      </div>
      {confirm && (
        <Card className="anim-pop mt-3 flex flex-col gap-3 border-rose-300 p-4">
          <p className="font-bold">{confirm === 'punkte' ? 'Alle Punkte, Auszeichnungen und Rekorde wirklich auf null setzen?' : 'Den gesamten Spielverlauf wirklich löschen?'}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => setConfirm(null)}>Abbrechen</Button>
            <Button variant="danger" icon={Trash2} onClick={() => { dispatch({ type: confirm === 'punkte' ? 'resetPoints' : 'resetHistory' }); setConfirm(null); }}>Ja, löschen</Button>
          </div>
        </Card>
      )}
    </div>
  );
}
