import { useState, type ReactNode } from 'react';
import { Trash2 } from 'lucide-react';
import { useStore } from '../store/store';
import { Avatar, Button, Card, Chip, SectionTitle } from '../components/ui';
import type { Difficulty, PlayerId, Theme } from '../types/app';
import { sound } from '../utils/sound';

const AVATARS = ['🦁', '🐰', '🦊', '🐼', '🐸', '🦄', '🐙', '🦖', '🐧', '🐯', '🐻', '🦉', '🐬', '🚀', '⚽', '🌟', '🤖', '👑'];

export function SettingsPage() {
  const { state, dispatch } = useStore();
  const s = state.settings;
  const [editing, setEditing] = useState<PlayerId | null>(null);
  const [confirm, setConfirm] = useState<'punkte' | 'alles' | null>(null);

  return (
    <div className="flex flex-col">
      <SectionTitle>Spielerprofile</SectionTitle>
      <div className="flex flex-col gap-3">
        {state.players.map((p) => (
          <Card key={p.id} className="p-4">
            <div className="flex items-center gap-3">
              <button type="button" aria-label={`Avatar von ${p.name} ändern`} onClick={() => setEditing(editing === p.id ? null : p.id)} className="active:scale-95">
                <Avatar player={p} size="lg" ring={editing === p.id} />
              </button>
              <div className="min-w-0 flex-1">
                <label className="text-xs font-bold text-muted" htmlFor={`name-${p.id}`}>Name</label>
                <input
                  id={`name-${p.id}`}
                  value={p.name}
                  maxLength={20}
                  onChange={(e) => dispatch({ type: 'updatePlayer', id: p.id, patch: { name: e.target.value } })}
                  onBlur={(e) => { if (e.target.value.trim() === '') dispatch({ type: 'updatePlayer', id: p.id, patch: { name: p.id === 'papa' ? 'Papa' : p.id === 'kind1' ? 'Kind 1' : 'Kind 2' } }); }}
                  className="min-h-12 w-full rounded-xl border-2 border-line bg-card px-3 text-lg font-bold outline-none focus:border-brand"
                />
              </div>
              <div className="w-20">
                <label className="text-xs font-bold text-muted" htmlFor={`age-${p.id}`}>Alter</label>
                <select
                  id={`age-${p.id}`}
                  value={p.age ?? 'x'}
                  onChange={(e) => dispatch({ type: 'updatePlayer', id: p.id, patch: { age: e.target.value === 'x' ? null : Number(e.target.value) } })}
                  className="min-h-12 w-full rounded-xl border-2 border-line bg-card px-2 font-bold outline-none focus:border-brand"
                >
                  <option value="x">Erw.</option>
                  {Array.from({ length: 13 }, (_, i) => i + 4).map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
            {editing === p.id && (
              <div className="anim-up mt-3 grid grid-cols-6 gap-2">
                {AVATARS.map((a) => (
                  <button key={a} type="button" aria-label={`Avatar ${a}`} onClick={() => { dispatch({ type: 'updatePlayer', id: p.id, patch: { avatar: a } }); setEditing(null); }} className={`flex aspect-square items-center justify-center rounded-xl text-3xl active:scale-90 ${p.avatar === a ? 'bg-brand/20 ring-2 ring-brand' : 'bg-soft'}`}>
                    {a}
                  </button>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      <SectionTitle>Spiel</SectionTitle>
      <Card className="flex flex-col divide-y divide-line">
        <Row label="Ton" hint="Kleine Töne bei Antworten und Timer">
          <Toggle on={s.sound} onChange={(v) => dispatch({ type: 'settings', patch: { sound: v } })} label="Ton" />
        </Row>
        <Row label="Animationen" hint="Konfetti und kleine Bewegungen">
          <Toggle on={s.animations} onChange={(v) => dispatch({ type: 'settings', patch: { animations: v } })} label="Animationen" />
        </Row>
        <Row label="Schwierigkeit" hint="Verschiebt die Aufgaben für alle">
          <div className="flex flex-wrap justify-end gap-1.5">
            {([['leichter', 'Leichter'], ['normal', 'Normal'], ['schwerer', 'Schwerer']] as [Difficulty, string][]).map(([v, l]) => (
              <Chip key={v} active={s.difficulty === v} onClick={() => dispatch({ type: 'settings', patch: { difficulty: v } })}>{l}</Chip>
            ))}
          </div>
        </Row>
        <Row label="Standard-Spielzeit" hint="Für Timer bei Pantomime, Zeichnen & Co.">
          <div className="flex flex-wrap justify-end gap-1.5">
            {[30, 60, 90, 120].map((v) => <Chip key={v} active={s.defaultSeconds === v} onClick={() => dispatch({ type: 'settings', patch: { defaultSeconds: v } })}>{v} s</Chip>)}
          </div>
        </Row>
        <Row label="Design" hint="Hell, dunkel oder wie das Gerät">
          <div className="flex flex-wrap justify-end gap-1.5">
            {([['hell', '☀️ Hell'], ['dunkel', '🌙 Dunkel'], ['system', 'Auto']] as [Theme, string][]).map(([v, l]) => (
              <Chip key={v} active={s.theme === v} onClick={() => dispatch({ type: 'settings', patch: { theme: v } })}>{l}</Chip>
            ))}
          </div>
        </Row>
      </Card>

      <SectionTitle>Daten</SectionTitle>
      <p className="mb-3 rounded-2xl bg-soft p-4 text-sm font-semibold text-muted">
        Alles bleibt auf diesem Gerät. Es gibt keine Anmeldung und keine Server – nichts wird übertragen.
      </p>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={() => setConfirm('punkte')}>Punkte zurücksetzen</Button>
        <Button variant="danger" icon={Trash2} onClick={() => setConfirm('alles')}>Alle Daten löschen</Button>
      </div>
      {confirm && (
        <Card className="anim-pop mt-3 flex flex-col gap-3 border-rose-300 p-4">
          <p className="font-bold">{confirm === 'punkte' ? 'Alle Punkte, Auszeichnungen und Rekorde zurücksetzen?' : 'Wirklich ALLES löschen – Namen, Punkte, Verlauf und Einstellungen?'}</p>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => setConfirm(null)}>Abbrechen</Button>
            <Button variant="danger" onClick={() => { dispatch({ type: confirm === 'punkte' ? 'resetPoints' : 'resetAll' }); setConfirm(null); }}>Ja, sicher</Button>
          </div>
        </Card>
      )}
      <p className="mt-8 text-center text-xs font-semibold text-muted">FamilienSpielwelt · Version 1.0 · funktioniert auch ohne Internet</p>
    </div>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <p className="font-extrabold">{label}</p>
        {hint && <p className="text-xs font-semibold text-muted">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => { sound.tap(); onChange(!on); }}
      className={`relative h-9 w-16 shrink-0 rounded-full transition ${on ? 'bg-leaf' : 'bg-line'}`}
    >
      <span className={`absolute top-1 size-7 rounded-full bg-white shadow transition-all ${on ? 'left-8' : 'left-1'}`} />
    </button>
  );
}
