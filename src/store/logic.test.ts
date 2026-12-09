import { describe, expect, it } from 'vitest';
import { applyAward, applyFinish, bingoLines, defaultState, levelsFor, levelsForGroup, migrateState, roundFamilyPoints } from './logic';
import { weekKey } from '../utils/date';
import { firstLetter, lastLetter, normalizeAnswer } from '../utils/text';

const base = { id: 'x1', date: '2026-12-09T18:00:00.000Z', gameId: 'quiz', mode: 'alle' as const };

describe('Punkte', () => {
  it('addiert persönliche, Team- und Familienpunkte', () => {
    const s = applyFinish(defaultState(), { ...base, playerIds: ['papa', 'kind1'], awards: [], result: { points: { papa: 3, kind1: 2 }, teamPoints: 4, won: ['papa'] } });
    expect(s.players.find((p) => p.id === 'papa')).toMatchObject({ points: 3, gamesPlayed: 1, challengesWon: 1 });
    expect(s.players.find((p) => p.id === 'kind1')).toMatchObject({ points: 2, gamesPlayed: 1, challengesWon: 0 });
    expect(s.players.find((p) => p.id === 'kind2')).toMatchObject({ points: 0, gamesPlayed: 0 });
    expect(s.familyPoints).toBe(9);
    expect(s.history).toHaveLength(1);
  });

  it('zählt nur mitspielende Personen', () => {
    const s = applyFinish(defaultState(), { ...base, playerIds: ['kind2'], awards: [], result: { points: { kind2: 1 }, teamPoints: 0 } });
    expect(s.players.map((p) => p.gamesPlayed)).toEqual([0, 0, 1]);
  });

  it('Auszeichnungen bringen 3 Punkte und werden nicht doppelt vergeben', () => {
    let s = applyFinish(defaultState(), { ...base, playerIds: ['papa', 'kind1'], awards: [], result: { points: {}, teamPoints: 2 } });
    s = applyAward(s, 'x1', 'kind1', 'bester-teamgeist');
    s = applyAward(s, 'x1', 'kind1', 'bester-teamgeist');
    expect(s.players.find((p) => p.id === 'kind1')!.points).toBe(3);
    expect(s.players.find((p) => p.id === 'kind1')!.awards['bester-teamgeist']).toBe(1);
    expect(s.familyPoints).toBe(5);
    expect(s.history[0].awards).toHaveLength(1);
  });

  it('Rundenpunkte für die Familie', () => {
    expect(roundFamilyPoints({ points: { papa: 1, kind1: 2 }, teamPoints: 3 }, 1)).toBe(9);
  });

  it('begrenzt den Verlauf auf 500 Einträge', () => {
    let s = defaultState();
    for (let i = 0; i < 510; i++) s = applyFinish(s, { ...base, id: `e${i}`, playerIds: ['papa'], awards: [], result: { points: {}, teamPoints: 0 } });
    expect(s.history).toHaveLength(500);
    expect(s.history[0].id).toBe('e509');
  });
});

describe('Altersgerechte Schwierigkeit', () => {
  it('6-Jährige bekommen leichte, 12-Jährige mittlere und knifflige Aufgaben', () => {
    expect(levelsFor(6, 'alle', 'normal')).toEqual([1]);
    expect(levelsFor(12, 'alle', 'normal')).toEqual([2, 3]);
    expect(levelsFor(null, 'alle', 'normal')).toEqual([2, 3]);
  });
  it('Modus „Jüngeres Kind“ und „Älteres Kind“ überschreibt das Alter', () => {
    expect(levelsFor(12, 'klein', 'normal')).toEqual([1]);
    expect(levelsFor(6, 'gross', 'normal')).toEqual([2, 3]);
  });
  it('Schwierigkeit verschiebt die Stufen', () => {
    expect(levelsFor(12, 'alle', 'leichter')).toEqual([1, 2]);
    expect(levelsFor(6, 'alle', 'schwerer')).toEqual([1, 2]);
    expect(levelsFor(12, 'alle', 'schwerer')).toEqual([3]);
  });
  it('gemeinsame Aufgaben richten sich nach dem jüngsten Kind', () => {
    const p = defaultState().players;
    expect(levelsForGroup(p, 'alle', 'normal')).toEqual([1, 2]);
    expect(levelsForGroup([p[0], p[2]], 'alle', 'normal')).toEqual([2, 3]);
  });
});

describe('Bingo', () => {
  it('erkennt Reihe, Spalte und Diagonale', () => {
    const f = Array(9).fill(false);
    expect(bingoLines(f, 3)).toHaveLength(0);
    [0, 1, 2].forEach((i) => (f[i] = true));
    expect(bingoLines(f, 3)).toEqual([[0, 1, 2]]);
    [4, 8].forEach((i) => (f[i] = true));
    expect(bingoLines(f, 3)).toHaveLength(2);
    const g = Array(16).fill(false);
    [3, 6, 9, 12].forEach((i) => (g[i] = true));
    expect(bingoLines(g, 4)).toEqual([[3, 6, 9, 12]]);
  });
});

describe('Speicher', () => {
  it('lädt leere und kaputte Daten ohne Absturz', () => {
    expect(migrateState(null).players).toHaveLength(3);
    expect(migrateState('quatsch').familyPoints).toBe(0);
    expect(migrateState({ players: 5, history: 'x' }).history).toEqual([]);
  });
  it('behält gespeicherte Namen und ergänzt neue Einstellungen', () => {
    const saved = { ...defaultState(), settings: { sound: false } };
    saved.players[1] = { ...saved.players[1], name: 'Mia', points: 7 };
    const loaded = migrateState(JSON.parse(JSON.stringify(saved)));
    expect(loaded.players[1]).toMatchObject({ name: 'Mia', points: 7 });
    expect(loaded.settings.sound).toBe(false);
    expect(loaded.settings.defaultSeconds).toBe(60);
  });
});

describe('Hilfsfunktionen', () => {
  it('Kalenderwoche nach ISO', () => {
    expect(weekKey(new Date(2026, 0, 1))).toBe('2026-W01');
    expect(weekKey(new Date(2026, 11, 28))).toBe('2026-W53');
    expect(weekKey(new Date(2027, 0, 3))).toBe('2026-W53');
  });
  it('Wortkette: Umlaute zählen als Grundbuchstabe', () => {
    expect(lastLetter('Haus')).toBe('S');
    expect(lastLetter('Käse ')).toBe('E');
    expect(lastLetter('Bär')).toBe('R');
    expect(lastLetter('Ärä')).toBe('A');
    expect(firstLetter('Önologe')).toBe('O');
    expect(lastLetter('Fuß')).toBe('S');
  });
  it('Antworten vergleichen ohne Groß-/Kleinschreibung und Umlaute', () => {
    expect(normalizeAnswer(' Sonne ')).toBe('SONNE');
    expect(normalizeAnswer('Büro')).toBe('BUERO');
  });
});
