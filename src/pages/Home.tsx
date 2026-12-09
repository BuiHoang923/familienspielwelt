import { useMemo, useState } from 'react';
import { CalendarCheck, Clock, Flame, Heart, Sparkles, Star, Trophy } from 'lucide-react';
import { categories, gameById, gameCategoryMap, games } from '../games/registry';
import { familyMissionsOfDay, weeklyChallenges } from '../data/extras';
import { useStore } from '../store/store';
import { weeklyProgress, WEEKLY_POINTS, DAILY_POINTS } from '../store/logic';
import { GameCard } from '../components/GameCard';
import { Button, Card, Chip, ProgressBar, SectionTitle } from '../components/ui';
import { go } from '../router';
import { pick, pickBySeed } from '../utils/random';
import { dayKey, formatDate, weekKey } from '../utils/date';
import { sound } from '../utils/sound';

const sessionStart = Date.now();

function useSessionMinutes() {
  // Wird bei jedem Rendern neu berechnet – genau genug für die Anzeige.
  return Math.floor((Date.now() - sessionStart) / 60000);
}

export function HomePage() {
  const { state, dispatch } = useStore();
  const [minutes, setMinutes] = useState(20);
  const today = dayKey();
  const week = weekKey();
  const gameOfDay = pickBySeed(games, today);
  const mission = pickBySeed(familyMissionsOfDay, today);
  const weekly = pickBySeed(weeklyChallenges, week);
  const progress = weeklyProgress(state.history, weekly, gameCategoryMap, week);
  const weeklyDone = (state.weeklyDone[week] ?? []).includes(weekly.id);
  const recent = useMemo(() => {
    const seen: string[] = [];
    for (const h of state.history) if (!seen.includes(h.gameId)) seen.push(h.gameId);
    return seen.slice(0, 4).map((id) => gameById(id)!).filter(Boolean);
  }, [state.history]);
  const favs = state.favorites.map((id) => gameById(id)).filter((g): g is NonNullable<typeof g> => !!g);
  const sessionMin = useSessionMinutes();
  const last = state.history[0];

  // Überraschungsmodus: passt zur Zeit, wurde nicht gerade erst gespielt.
  const surprise = () => {
    const lastIds = state.history.slice(0, 3).map((h) => h.gameId);
    const fits = games.filter((g) => g.minutes <= minutes && !lastIds.includes(g.id));
    go(`/spiel/${pick(fits.length ? fits : games).id}`);
  };

  return (
    <div className="flex flex-col">
      <div className="anim-up rounded-[2rem] bg-gradient-to-br from-brand via-sky-400 to-teal p-6 text-white shadow-lg">
        <h2 className="text-3xl font-black leading-tight">Willkommen in eurer FamilienSpielwelt!</h2>
        <p className="mt-1 text-lg font-semibold opacity-95">Heute spielen wir zusammen.</p>
        <Button size="xl" variant="warm" block className="mt-5" onClick={surprise}>
          🎲 Zufälliges Spiel starten
        </Button>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-sm font-bold">Wir haben</span>
          {[10, 20, 30].map((m) => (
            <button key={m} type="button" aria-pressed={minutes === m} onClick={() => { sound.tap(); setMinutes(m); }} className={`min-h-11 rounded-full px-4 text-sm font-bold active:scale-95 ${minutes === m ? 'bg-white text-brand' : 'bg-white/25'}`}>
              {m} Min.
            </button>
          ))}
          <span className="text-sm font-bold">Zeit.</span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat icon={<Trophy className="size-5 text-tangerine" />} value={state.familyPoints} label="Familienpunkte" />
        <Stat icon={<Flame className="size-5 text-rose-500" />} value={state.history.length} label="Spiele gesamt" />
        <Stat icon={<Clock className="size-5 text-teal" />} value={`${sessionMin} Min.`} label="Diese Sitzung" />
      </div>

      <SectionTitle icon={Sparkles}>Spiel des Tages</SectionTitle>
      <GameCard game={gameOfDay} />

      <SectionTitle icon={CalendarCheck}>Familienmission des Tages</SectionTitle>
      <Card className="flex items-center gap-4 p-4">
        <span className="text-4xl" aria-hidden>{mission.emoji}</span>
        <p className="flex-1 text-lg font-bold leading-snug">{mission.text}</p>
        <Button variant={state.dailyDone[today] ? 'success' : 'secondary'} onClick={() => dispatch({ type: 'toggleDaily', day: today })} aria-pressed={!!state.dailyDone[today]}>
          {state.dailyDone[today] ? '✓ Erledigt' : `+${DAILY_POINTS}`}
        </Button>
      </Card>

      <SectionTitle icon={Star}>Wochen-Challenge</SectionTitle>
      <Card className="flex flex-col gap-3 p-4">
        <div>
          <p className="text-lg font-extrabold">{weekly.title}</p>
          <p className="text-sm font-semibold text-muted">{weekly.description}</p>
        </div>
        <ProgressBar value={progress} max={weekly.target} color={weeklyDone ? 'bg-leaf' : 'bg-tangerine'} label={weekly.title} />
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold text-muted tabular-nums">{Math.min(progress, weekly.target)} / {weekly.target}</span>
          {weeklyDone ? (
            <span className="font-bold text-leaf">✓ Geschafft! +{WEEKLY_POINTS} Punkte</span>
          ) : (
            <Button variant="warm" disabled={progress < weekly.target} onClick={() => { dispatch({ type: 'claimWeekly', week, id: weekly.id }); sound.fanfare(); }}>
              Belohnung holen (+{WEEKLY_POINTS})
            </Button>
          )}
        </div>
      </Card>

      <SectionTitle>Kategorien</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        {categories.map((c) => (
          <button key={c.id} type="button" onClick={() => { sound.tap(); go(`/spiele/${c.id}`); }} className={`flex min-h-32 flex-col items-start justify-between rounded-card bg-gradient-to-br ${c.color} p-4 text-left text-white shadow-md transition active:scale-[0.97]`}>
            <span className="text-4xl" aria-hidden>{c.emoji}</span>
            <span>
              <span className="block text-lg font-black leading-tight">{c.title}</span>
              <span className="text-xs font-semibold opacity-90">{games.filter((g) => g.categories.includes(c.id)).length} Spiele</span>
            </span>
          </button>
        ))}
      </div>

      {recent.length > 0 && (
        <>
          <SectionTitle>Zuletzt gespielt {last && <span className="text-sm font-semibold text-muted">· {formatDate(last.date)}</span>}</SectionTitle>
          <div className="flex flex-col gap-3">{recent.map((g) => <GameCard key={g.id} game={g} compact />)}</div>
        </>
      )}

      <SectionTitle icon={Heart}>Meine Favoriten</SectionTitle>
      {favs.length > 0 ? (
        <div className="flex flex-col gap-3">{favs.map((g) => <GameCard key={g.id} game={g} compact />)}</div>
      ) : (
        <p className="rounded-2xl bg-soft p-4 text-center text-sm font-semibold text-muted">Tippe bei einem Spiel auf das ❤️ – dann erscheint es hier.</p>
      )}
      <div className="mt-6 flex justify-center"><Chip active={false} onClick={() => go('/spiele')}>Alle Spiele ansehen</Chip></div>
    </div>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number | string; label: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5 rounded-2xl border border-line bg-card p-3 shadow-sm">
      {icon}
      <span className="text-xl font-black tabular-nums">{value}</span>
      <span className="text-[11px] font-bold leading-tight text-muted">{label}</span>
    </div>
  );
}
