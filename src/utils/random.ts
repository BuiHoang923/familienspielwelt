export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function pick<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/** Deterministische Auswahl aus einer Liste anhand eines Textes (z. B. Datum). */
export function pickBySeed<T>(items: readonly T[], seed: string): T {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return items[Math.abs(h) % items.length];
}

/**
 * Zieht Elemente ohne Wiederholung. Ist der Stapel leer, wird neu gemischt
 * (die zuletzt gezogenen Elemente kommen dabei nicht sofort wieder).
 */
export class Deck<T> {
  private pile: T[] = [];
  constructor(private readonly source: readonly T[]) {}

  draw(filter?: (item: T) => boolean): T | undefined {
    const ok = filter ?? (() => true);
    let idx = this.pile.findIndex(ok);
    if (idx < 0) {
      this.pile = shuffle(this.source);
      idx = this.pile.findIndex(ok);
      if (idx < 0) return undefined;
    }
    const [item] = this.pile.splice(idx, 1);
    return item;
  }
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
