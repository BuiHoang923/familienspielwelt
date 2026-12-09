import { Clock, Heart } from 'lucide-react';
import type { GameDef } from '../types/app';
import { categories } from '../games/registry';
import { go } from '../router';
import { useStore } from '../store/store';
import { sound } from '../utils/sound';

export function GameCard({ game, compact }: { game: GameDef; compact?: boolean }) {
  const { state, dispatch } = useStore();
  const fav = state.favorites.includes(game.id);
  const cat = categories.find((c) => c.id === game.categories[0])!;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          sound.tap();
          go(`/spiel/${game.id}`);
        }}
        className={`group flex w-full items-center gap-4 rounded-card border border-line bg-card p-4 pr-16 text-left shadow-sm transition active:scale-[0.98] hover:border-brand/50 hover:shadow-md ${compact ? 'min-h-20' : 'min-h-24'}`}
      >
        <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.color} text-3xl shadow-sm`} aria-hidden>
          {game.emoji}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg font-extrabold leading-tight">{game.title}</span>
          {!compact && <span className="mt-0.5 block text-sm font-medium text-muted line-clamp-2">{game.short}</span>}
          <span className="mt-1 flex items-center gap-1 text-xs font-bold text-muted">
            <Clock className="size-3.5" aria-hidden /> ca. {game.minutes} Min.
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-label={fav ? `${game.title} aus Favoriten entfernen` : `${game.title} zu Favoriten hinzufügen`}
        aria-pressed={fav}
        onClick={() => {
          sound.tap();
          dispatch({ type: 'toggleFavorite', gameId: game.id });
        }}
        className="absolute right-2 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full active:scale-90"
      >
        <Heart className={`size-6 ${fav ? 'fill-rose-500 text-rose-500' : 'text-muted'}`} />
      </button>
    </div>
  );
}
