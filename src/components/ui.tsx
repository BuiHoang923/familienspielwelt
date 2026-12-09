import type { ButtonHTMLAttributes, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import type { Player } from '../types/app';
import { sound } from '../utils/sound';

type Variant = 'primary' | 'secondary' | 'ghost' | 'success' | 'danger' | 'warm' | 'teal';

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white shadow-md shadow-blue-500/25 hover:bg-brand-dark active:bg-brand-dark',
  secondary: 'bg-card text-ink border-2 border-line hover:border-brand/50',
  ghost: 'bg-transparent text-ink hover:bg-soft',
  success: 'bg-leaf text-white shadow-md shadow-green-500/25 hover:bg-green-600',
  danger: 'bg-rose-500 text-white hover:bg-rose-600',
  warm: 'bg-tangerine text-white shadow-md shadow-orange-500/25 hover:bg-orange-500',
  teal: 'bg-teal text-white shadow-md shadow-teal-500/25 hover:bg-teal-600',
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'md' | 'lg' | 'xl';
  icon?: LucideIcon;
  block?: boolean;
  silent?: boolean;
}

export function Button({ variant = 'primary', size = 'md', icon: Icon, block, silent, className = '', children, onClick, ...rest }: BtnProps) {
  const sizes = {
    md: 'min-h-12 px-5 text-base gap-2 rounded-2xl',
    lg: 'min-h-14 px-6 text-lg gap-2.5 rounded-2xl',
    xl: 'min-h-20 px-7 text-xl gap-3 rounded-3xl',
  };
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center font-bold transition active:scale-[0.97] disabled:opacity-40 disabled:active:scale-100 select-none ${sizes[size]} ${variants[variant]} ${block ? 'w-full' : ''} ${className}`}
      onClick={(e) => {
        if (!silent) sound.tap();
        onClick?.(e);
      }}
      {...rest}
    >
      {Icon && <Icon className={size === 'xl' ? 'size-7' : size === 'lg' ? 'size-6' : 'size-5'} strokeWidth={2.4} aria-hidden />}
      {children}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className = '', onClick, active }: { icon: LucideIcon; label: string; className?: string; onClick?: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        sound.tap();
        onClick?.();
      }}
      className={`inline-flex size-12 items-center justify-center rounded-2xl transition active:scale-95 ${active ? 'bg-brand text-white' : 'bg-card text-ink border-2 border-line hover:border-brand/50'} ${className}`}
    >
      <Icon className="size-6" strokeWidth={2.3} aria-hidden />
    </button>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-card bg-card border border-line shadow-sm ${className}`}>{children}</div>;
}

export function SectionTitle({ children, icon: Icon, action }: { children: ReactNode; icon?: LucideIcon; action?: ReactNode }) {
  return (
    <div className="mb-3 mt-7 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-lg font-extrabold">
        {Icon && <Icon className="size-5 text-brand" strokeWidth={2.5} aria-hidden />}
        {children}
      </h2>
      {action}
    </div>
  );
}

export function Chip({ active, onClick, children, className = '' }: { active: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => {
        sound.tap();
        onClick();
      }}
      className={`min-h-11 rounded-full px-4 text-sm font-bold transition active:scale-95 ${active ? 'bg-brand text-white shadow' : 'bg-soft text-ink hover:bg-line'} ${className}`}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ value, max, color = 'bg-brand', label }: { value: number; max: number; color?: string; label?: string }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label} className="h-3 w-full overflow-hidden rounded-full bg-soft">
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Avatar({ player, size = 'md', ring }: { player: Pick<Player, 'avatar' | 'name'>; size?: 'sm' | 'md' | 'lg' | 'xl'; ring?: boolean }) {
  const sizes = { sm: 'size-9 text-xl', md: 'size-12 text-2xl', lg: 'size-16 text-4xl', xl: 'size-24 text-6xl' };
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full bg-soft ${sizes[size]} ${ring ? 'ring-4 ring-brand' : ''}`}
      role="img"
      aria-label={player.name}
    >
      {player.avatar}
    </span>
  );
}

export function Stepper({ value, onChange, min = 0, max = 999, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; label?: string }) {
  return (
    <div className="flex items-center gap-3" aria-label={label}>
      <IconButtonText onClick={() => onChange(Math.max(min, value - 1))} label="weniger">−</IconButtonText>
      <span className="min-w-16 text-center text-4xl font-black tabular-nums">{value}</span>
      <IconButtonText onClick={() => onChange(Math.min(max, value + 1))} label="mehr">+</IconButtonText>
    </div>
  );
}

function IconButtonText({ onClick, label, children }: { onClick: () => void; label: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={() => {
        sound.tap();
        onClick();
      }}
      className="size-14 rounded-2xl bg-soft text-3xl font-black text-ink transition active:scale-95 hover:bg-line"
    >
      {children}
    </button>
  );
}

/** Große Spielkarte für Begriffe und Aufgaben */
export function BigCard({ children, color = 'from-blue-500 to-teal-400', className = '' }: { children: ReactNode; color?: string; className?: string }) {
  return (
    <div className={`anim-pop rounded-[2rem] bg-gradient-to-br ${color} p-1 shadow-xl ${className}`}>
      <div className="flex min-h-56 flex-col items-center justify-center gap-3 rounded-[1.8rem] bg-card/95 p-6 text-center">{children}</div>
    </div>
  );
}

/** Kopfzeile innerhalb eines Spiels: wer ist dran, Fortschritt */
export function TurnBanner({ player, text, right }: { player?: Player; text: ReactNode; right?: ReactNode }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-soft px-4 py-3">
      {player && <Avatar player={player} size="md" />}
      <div className="min-w-0 flex-1 text-lg font-bold leading-tight">{text}</div>
      {right}
    </div>
  );
}
