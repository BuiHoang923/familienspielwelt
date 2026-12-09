/** Für Antwortvergleiche: Großbuchstaben, Umlaute ausgeschrieben, nur A–Z. */
export function normalizeAnswer(s: string): string {
  return s
    .trim()
    .toUpperCase()
    .replace(/Ä/g, 'AE')
    .replace(/Ö/g, 'OE')
    .replace(/Ü/g, 'UE')
    .replace(/ß/g, 'SS')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^A-Z]/g, '');
}

/** Anfangsbuchstabe für die Wortkette (Umlaute zählen als Grundbuchstabe). */
export function firstLetter(word: string): string {
  return baseLetter(word.trim().charAt(0));
}

/** Endbuchstabe für die Wortkette. */
export function lastLetter(word: string): string {
  const letters = word.trim().replace(/[^A-Za-zÄÖÜäöüß]/g, '');
  return baseLetter(letters.charAt(letters.length - 1));
}

function baseLetter(ch: string): string {
  const u = ch.toUpperCase();
  if (u === 'Ä') return 'A';
  if (u === 'Ö') return 'O';
  if (u === 'Ü') return 'U';
  if (ch === 'ß') return 'S';
  return u;
}
