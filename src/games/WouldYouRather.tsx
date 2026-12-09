import { useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { GameProps, PlayerId } from '../types/app';
import { wouldYouRatherQuestions } from '../data/wouldYouRather';
import { Deck } from '../utils/random';
import { Avatar, Button, ProgressBar } from '../components/ui';
import { EndButton } from '../components/game-ui';
import { sound } from '../utils/sound';

const ROUNDS = 8;

export function WouldYouRather({ players, onFinish }: GameProps) {
  const deck = useRef(new Deck(wouldYouRatherQuestions));
  const [q, setQ] = useState(() => deck.current.draw()!);
  const [round, setRound] = useState(0);
  const [votes, setVotes] = useState<Partial<Record<PlayerId, 'a' | 'b'>>>({});
  const [revealed, setRevealed] = useState(false);
  const [matches, setMatches] = useState(0);
  const [explained, setExplained] = useState(0);

  const allVoted = players.every((p) => votes[p.id]);
  const aVoters = players.filter((p) => votes[p.id] === 'a');
  const bVoters = players.filter((p) => votes[p.id] === 'b');
  const same = revealed && (aVoters.length === players.length || bVoters.length === players.length);

  const reveal = () => {
    setRevealed(true);
    sound.success();
    if (aVoters.length === players.length || bVoters.length === players.length) setMatches((m) => m + 1);
  };

  const next = () => {
    if (round + 1 >= ROUNDS) {
      finish(true);
      return;
    }
    setRound(round + 1);
    setQ(deck.current.draw()!);
    setVotes({});
    setRevealed(false);
  };

  // Jede erklärte Entscheidung bringt einen Teampunkt – es gibt kein Richtig oder Falsch.
  const finish = (full: boolean) => {
    const played = round + (revealed || full ? 1 : 0);
    onFinish({
      points: {},
      teamPoints: explained + matches,
      summary: `${played} Entscheidungen, ${matches}× derselben Meinung`,
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <ProgressBar value={round} max={ROUNDS} label="Fortschritt" />
      <p className="text-center text-xl font-extrabold">Was wäre dir lieber?</p>

      <div className="grid gap-4 sm:grid-cols-2">
        {(['a', 'b'] as const).map((k) => {
          const voters = k === 'a' ? aVoters : bVoters;
          return (
            <div
              key={`${round}-${k}`}
              className={`anim-pop flex min-h-44 flex-col items-center justify-center gap-3 rounded-[2rem] p-5 text-center text-white shadow-lg ${k === 'a' ? 'bg-gradient-to-br from-blue-500 to-cyan-400' : 'bg-gradient-to-br from-orange-400 to-pink-500'}`}
            >
              <p className="text-2xl font-black">{q[k]}</p>
              {revealed && (
                <div className="flex min-h-10 flex-wrap justify-center gap-1.5">
                  {voters.length === 0 ? <span className="text-sm font-bold text-white/80">niemand</span> : voters.map((p) => <Avatar key={p.id} player={p} size="md" />)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {!revealed && (
        <>
          <div className="flex flex-col gap-2">
            {players.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-2xl bg-soft p-2 pl-3">
                <Avatar player={p} size="sm" />
                <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
                {(['a', 'b'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={votes[p.id] === k}
                    onClick={() => {
                      sound.tap();
                      setVotes((v) => ({ ...v, [p.id]: k }));
                    }}
                    className={`min-h-12 w-20 rounded-xl text-lg font-black active:scale-95 ${votes[p.id] === k ? (k === 'a' ? 'bg-blue-500 text-white' : 'bg-orange-400 text-white') : 'bg-card border-2 border-line'}`}
                  >
                    {k === 'a' ? 'Links' : 'Rechts'}
                  </button>
                ))}
              </div>
            ))}
          </div>
          <p className="text-center text-sm font-semibold text-muted">Alle wählen heimlich nacheinander – oder gleichzeitig mit dem Finger.</p>
          <Button size="lg" block disabled={!allVoted} onClick={reveal}>
            Alle Antworten zeigen
          </Button>
        </>
      )}

      {revealed && (
        <div className="anim-up flex flex-col gap-3">
          <p className="text-center text-lg font-extrabold">{same ? '🤝 Ihr denkt gleich!' : '🗣️ Verschiedene Meinungen!'}</p>
          <p className="text-center text-sm font-semibold text-muted">Jede Person erklärt in einem Satz, warum.</p>
          <div className="flex flex-col gap-2">
            {players.map((p) => (
              <Button
                key={p.id}
                variant="secondary"
                size="md"
                onClick={() => setExplained((n) => n + 1)}
                className="justify-between"
              >
                <span className="flex items-center gap-2"><Avatar player={p} size="sm" /> {p.name} hat erklärt</span>
                <span className="text-sm text-muted">+1 Team</span>
              </Button>
            ))}
          </div>
          <Button size="lg" block icon={ArrowRight} onClick={next}>
            {round + 1 >= ROUNDS ? 'Auswertung' : 'Nächste Frage'}
          </Button>
        </div>
      )}
      <EndButton onClick={() => finish(false)} />
    </div>
  );
}
