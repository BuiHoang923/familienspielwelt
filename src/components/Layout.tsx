import type { ReactNode } from 'react';
import { ArrowLeft, Gamepad2, Home, Settings, Trophy } from 'lucide-react';
import { back, go } from '../router';
import { sound } from '../utils/sound';

const NAV = [
  { path: '/', label: 'Start', icon: Home },
  { path: '/spiele', label: 'Spiele', icon: Gamepad2 },
  { path: '/familie', label: 'Familie', icon: Trophy },
  { path: '/einstellungen', label: 'Mehr', icon: Settings },
];

export function Layout({ path, title, children, backTo, wide }: { path: string; title?: string; children: ReactNode; backTo?: string; wide?: boolean }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col">
      <header className="sticky top-0 z-30 flex items-center gap-2 bg-page/90 px-4 py-3 backdrop-blur">
        {backTo !== undefined ? (
          <button type="button" aria-label="Zurück" onClick={() => { sound.tap(); back(backTo || '/'); }} className="flex size-12 items-center justify-center rounded-2xl bg-card border-2 border-line active:scale-95">
            <ArrowLeft className="size-6" />
          </button>
        ) : (
          <span className="flex size-12 items-center justify-center text-3xl" aria-hidden>🎲</span>
        )}
        <h1 className="min-w-0 flex-1 truncate text-xl font-black">{title ?? 'FamilienSpielwelt'}</h1>
      </header>
      <main className={`flex-1 px-4 pb-28 ${wide ? '' : ''}`}>{children}</main>
      <nav aria-label="Hauptnavigation" className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur">
        <ul className="mx-auto flex max-w-3xl justify-around px-2 pt-2">
          {NAV.map((n) => {
            const active = n.path === '/' ? path === '/' : path.startsWith(n.path);
            const Icon = n.icon;
            return (
              <li key={n.path} className="flex-1">
                <button
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => { sound.tap(); go(n.path); }}
                  className={`flex min-h-14 w-full flex-col items-center justify-center gap-0.5 rounded-2xl text-xs font-bold transition active:scale-95 ${active ? 'bg-brand/10 text-brand' : 'text-muted'}`}
                >
                  <Icon className="size-6" strokeWidth={active ? 2.6 : 2.1} aria-hidden />
                  {n.label}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
