import { useState } from 'react';
import { Search } from 'lucide-react';
import { categories, games } from '../games/registry';
import { GameCard } from '../components/GameCard';
import { Chip } from '../components/ui';
import { useStore } from '../store/store';

export function GamesPage({ initialCategory }: { initialCategory?: string }) {
  const { state } = useStore();
  const [cat, setCat] = useState<string>(initialCategory ?? 'alle');
  const [onlyFav, setOnlyFav] = useState(false);
  const [q, setQ] = useState('');
  const list = games.filter(
    (g) =>
      (cat === 'alle' || g.categories.includes(cat as never)) &&
      (!onlyFav || state.favorites.includes(g.id)) &&
      (q.trim() === '' || g.title.toLowerCase().includes(q.trim().toLowerCase())),
  );
  const current = categories.find((c) => c.id === cat);
  return (
    <div className="flex flex-col gap-4">
      <label className="relative block">
        <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Spiel suchen …" aria-label="Spiel suchen" className="min-h-12 w-full rounded-2xl border-2 border-line bg-card pl-12 pr-4 font-semibold outline-none focus:border-brand" />
      </label>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1" role="group" aria-label="Kategorien">
        <Chip active={cat === 'alle'} onClick={() => setCat('alle')}>Alle</Chip>
        {categories.map((c) => (
          <Chip key={c.id} active={cat === c.id} onClick={() => setCat(c.id)} className="whitespace-nowrap">
            {c.emoji} {c.title}
          </Chip>
        ))}
        <Chip active={onlyFav} onClick={() => setOnlyFav(!onlyFav)} className="whitespace-nowrap">❤️ Favoriten</Chip>
      </div>
      {current && <p className="text-sm font-semibold text-muted">{current.desc}</p>}
      <div className="flex flex-col gap-3">
        {list.map((g) => <GameCard key={g.id} game={g} />)}
        {list.length === 0 && <p className="py-10 text-center font-bold text-muted">Hier ist noch nichts. {onlyFav ? 'Tippe bei einem Spiel auf das Herz!' : ''}</p>}
      </div>
    </div>
  );
}
