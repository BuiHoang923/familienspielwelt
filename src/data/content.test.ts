import { describe, expect, it } from 'vitest';
import { quizQuestions } from './quiz';
import { pantomimeTerms } from './pantomime';
import { whoAmITerms } from './whoami';
import { drawingPrompts } from './drawing';
import { soundTerms } from './sounds';
import { wouldYouRatherQuestions } from './wouldYouRather';
import { challenges } from './challenges';
import { storyElements } from './stories';
import { bingoTasks } from './bingo';
import { treasureClues } from './treasure';
import { missions } from './missions';
import { awards, familyMissionsOfDay, weeklyChallenges } from './extras';
import { spotPuzzles } from './spotTheDifference';
import { gameCategoryMap, games } from '../games/registry';

describe('Inhalte – Mindestmengen', () => {
  it('hat genug Material für jedes Spiel', () => {
    expect(pantomimeTerms.length).toBeGreaterThanOrEqual(80);
    expect(whoAmITerms.length).toBeGreaterThanOrEqual(60);
    expect(quizQuestions.length).toBeGreaterThanOrEqual(100);
    expect(wouldYouRatherQuestions.length).toBeGreaterThanOrEqual(100);
    expect(drawingPrompts.length).toBeGreaterThanOrEqual(80);
    expect(challenges.length).toBeGreaterThanOrEqual(60);
    expect(storyElements.starts.length).toBeGreaterThanOrEqual(50);
    expect(spotPuzzles.length).toBeGreaterThanOrEqual(20);
    expect(soundTerms.length).toBeGreaterThanOrEqual(40);
    expect(missions.length).toBeGreaterThanOrEqual(10);
    expect(treasureClues.length).toBeGreaterThanOrEqual(40);
    expect(bingoTasks.length).toBeGreaterThanOrEqual(16);
    expect(awards.length).toBeGreaterThanOrEqual(6);
    expect(familyMissionsOfDay.length).toBeGreaterThanOrEqual(30);
    expect(weeklyChallenges.length).toBeGreaterThanOrEqual(7);
  });
  it('registriert 15 Spiele mit Kategorie', () => {
    expect(games).toHaveLength(15);
    expect(new Set(games.map((g) => g.id)).size).toBe(15);
    for (const g of games) expect(gameCategoryMap[g.id].length).toBeGreaterThan(0);
  });
});

describe('Quiz', () => {
  it('hat gültige Antworten, 3–4 Optionen und keine doppelten Fragen', () => {
    const seen = new Set<string>();
    for (const q of quizQuestions) {
      expect(q.options.length, q.q).toBeGreaterThanOrEqual(3);
      expect(q.options.length, q.q).toBeLessThanOrEqual(4);
      expect(q.answer, q.q).toBeGreaterThanOrEqual(0);
      expect(q.answer, q.q).toBeLessThan(q.options.length);
      expect(new Set(q.options).size, q.q).toBe(q.options.length);
      expect(q.explain.length, q.q).toBeGreaterThan(5);
      expect(seen.has(q.q), `doppelt: ${q.q}`).toBe(false);
      seen.add(q.q);
    }
  });
  it('deckt alle Kategorien und Stufen ab', () => {
    expect(new Set(quizQuestions.map((q) => q.cat)).size).toBe(10);
    for (const l of [1, 2, 3]) expect(quizQuestions.filter((q) => q.level === l).length).toBeGreaterThan(20);
  });
});

describe('Begriffe', () => {
  it('haben für jede Stufe genug Karten', () => {
    for (const list of [pantomimeTerms, whoAmITerms, drawingPrompts]) {
      for (const l of [1, 2, 3]) expect(list.filter((t) => t.level === l).length).toBeGreaterThan(5);
      expect(new Set(list.map((t) => t.text)).size).toBe(list.length);
    }
  });
  it('Entscheidungsfragen haben zwei verschiedene Möglichkeiten', () => {
    for (const w of wouldYouRatherQuestions) {
      expect(w.a).not.toBe(w.b);
      expect(w.a.length).toBeGreaterThan(3);
    }
  });
});

describe('Missionen und Schatzsuche', () => {
  const decode = (cipher: string) => {
    if (/^[\d-]+$/.test(cipher)) return cipher.split('-').map((n) => String.fromCharCode(64 + Number(n))).join('');
    return [...cipher].map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 + 25) % 26) + 65)).join('');
  };
  it('Geheimcodes entschlüsseln zur Lösung', () => {
    for (const m of missions)
      for (const s of m.steps)
        if (s.kind === 'code') expect(decode(s.cipher), `${m.title}: ${s.cipher}`).toBe(s.answer);
  });
  it('Schatzsuche enthält keine gefährlichen Verstecke', () => {
    const bad = /(herd|backofen|\bofen\b|mikrowelle|steckdose|kabel|fensterbank|balkon|treppe|waschmaschine|trockner|medikament|putzmittel|messer)/i;
    for (const c of treasureClues) {
      const place = c.place.toLowerCase();
      // Hinweise wie „nicht auf der Fensterbank“ sind erlaubt – geprüft wird, wo versteckt wird.
      expect(bad.test(place.replace(/nicht [^)]*/g, '')), c.place).toBe(false);
    }
  });
  it('Schatzsuche hat genug verschiedene Orte', () => {
    expect(new Set(treasureClues.map((c) => c.place.split('(')[0].trim())).size).toBeGreaterThanOrEqual(15);
  });
});

describe('Fehler finden', () => {
  it('Unterschiede sind gültig und eindeutig', () => {
    for (const p of spotPuzzles) {
      const idx = p.diffs.flatMap((d) => (d.kind === 'add' ? [] : [d.i]));
      expect(new Set(idx).size, p.title).toBe(idx.length);
      for (const d of p.diffs) if (d.kind !== 'add') expect(p.items[d.i], p.title).toBeDefined();
      expect(p.diffs.length, p.title).toBeGreaterThanOrEqual(3);
    }
  });
});
