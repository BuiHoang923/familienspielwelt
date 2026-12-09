# FamilienSpielwelt

Eine Familien-Spiele-App für Papa und zwei Kinder (6 und 12 Jahre): 15 Spiele, Punktesystem,
Auszeichnungen, Spielverlauf – ohne Anmeldung, ohne Server, ohne Werbung. Alle Daten bleiben
auf dem Gerät (`localStorage`), und nach dem ersten Laden läuft die App auch **offline**.

Technik: React 19 · TypeScript · Vite · Tailwind CSS 4 · Lucide Icons · PWA (Manifest + Service Worker).

## Starten

Voraussetzung: [Node.js](https://nodejs.org) ab Version 20.

```powershell
npm install
npm run dev
```

Dann <http://localhost:5173> öffnen. Im selben WLAN erreichst du die App vom Handy oder Tablet über
`npm run dev -- --host` (die Adresse zeigt Vite an, z. B. `http://192.168.1.20:5173`).

## Fertige Version bauen und aufs Handy bringen

```powershell
npm run build      # prüft die Typen und erzeugt den Ordner dist/
npm run preview    # testet die gebaute Version auf http://localhost:4173
```

Der Ordner `dist/` ist eine rein statische Seite. Er kann auf jeden Webspace gelegt werden
(z. B. GitHub Pages, Netlify, ein Nextcloud-Webspace oder der Raspberry Pi im Wohnzimmer). Die App
nutzt relative Pfade, funktioniert also auch in einem Unterordner.

**Installieren wie eine App:** Seite einmal im Browser öffnen (Service Worker lädt alle Dateien),
dann am Handy „Zum Startbildschirm hinzufügen“ (iOS: Teilen → *Zum Home-Bildschirm*, Android/Chrome:
Menü → *App installieren*). Danach läuft sie ohne Internet.
Hinweis: Service Worker funktionieren nur über `https://` oder `localhost`. Im Heimnetz über
`http://192.168…` funktioniert die App, nur die Offline-Installation nicht.

## Tests

```powershell
npm test           # Punkte-Logik, Altersstufen, Bingo, Speicher, Inhalts-Prüfungen (Quiz, Geheimcodes, Rätsel …)
npm run typecheck  # TypeScript
```

## Die 15 Spiele

| Spiel | Kurz |
| --- | --- |
| Pantomime | über 100 Begriffe in 7 Themen, Timer optional |
| Wer bin ich? | Stirnraten mit Ja/Nein-Fragen, über 90 Begriffe |
| Familienquiz | 125 Fragen in 10 Kategorien, 3 Stufen, Joker, Team-Bonus |
| Was wäre dir lieber? | 115 Entscheidungsfragen, jede Erklärung bringt Team-Punkte |
| Zeichnen & Raten | über 100 Zeichenideen inkl. verrückter Kombinationen |
| Familien-Bingo | 3×3 oder 4×4, Team- oder Einzel-Bingo, Gewinn-Konfetti |
| Schatzsuche | 5/10/15 Hinweise, Vorbereitungsplan für Papa, **eigene Hinweise** eingeben |
| 60-Sekunden-Challenge | 78 Aufgaben, Countdown, Zähler, Rekorde werden gespeichert |
| Geschichten-Maschine | 57 Anfänge, zufällige Figuren, Orte, Probleme, Überraschungen, Enden |
| Geräusche-Raten | 78 Geräusche |
| Wortkette | Themen, Timer, Rekord, Einzel- oder Team-Modus |
| 20 Fragen | Fragenzähler, Ideenvorschlag, Punkte je nach Fragenzahl |
| Fehler finden | 22 selbst gezeichnete Bildpaare (Emoji-Szenen, lokal), Tipp-Funktion |
| Familien-Duell | Quiz, Pantomime, Zeichnen, Schätzen, Wortspiel und Geschicklichkeit im Wechsel |
| Geheimagenten-Mission | 12 Missionen mit Aufgaben, Rätseln und Geheimcodes |

## Altersgerechtes Spielen

Vor jedem Spiel wählst du, wer mitspielt, und die **Spielweise**: *Alle gemeinsam* (jede Person
bekommt Aufgaben passend zu ihrem Alter), *Jüngeres Kind*, *Älteres Kind*, *Team gegen die Zeit*
oder *Kooperativ* (alle Punkte gehen ans Team). Das Alter pro Person stellst du unter
**Mehr → Einstellungen** ein; zusätzlich gibt es dort die Schwierigkeit *Leichter / Normal / Schwerer*.

Jede Karte hat eine Stufe: 1 = leicht (6 Jahre), 2 = mittel, 3 = knifflig (12 Jahre und Papa).

## Punkte

- **Persönliche Punkte** pro Person, **Team-Punkte** pro Runde, daraus die **Familienpunkte**.
- Team-Boni: z. B. im Quiz, wenn alle in einer Runde richtig liegen; Anfeuern im Duell; Erklären bei „Was wäre dir lieber?“.
- **Auszeichnungen** (+3) nach jedem Spiel: Kreativste Idee, Bester Teamgeist, Größter Mut …
- **Familienmission des Tages** (+5) und **Wochen-Challenge** (+15).
- Zurücksetzen unter **Familie** bzw. **Einstellungen**.

## Zusatzfunktionen

- **Überraschungsmodus:** Startseite → Zeit wählen (10/20/30 Min.) → „Zufälliges Spiel starten“ wählt ein passendes Spiel, das nicht gerade erst dran war.
- **Papa-Modus:** Die App erklärt die Regeln selbst – mit „Vorlesen“ (Sprachausgabe des Geräts) bei den Spielregeln, bei Quizfragen und Schatzsuche-Hinweisen.
- **Familienmission des Tages:** täglich eine kleine gemeinsame Aufgabe.

## Projektstruktur

```
src/
  components/   Layout, GameCard, Timer, Konfetti, UI-Bausteine
  pages/        Home, Games, GamePage, Family, SettingsPage
  games/        ein Modul pro Spiel + registry.ts (Spielliste, Kategorien)
  data/         alle Inhalte (Quiz, Begriffe, Challenges, Rätsel …)
  store/        Zustand + Speicherung (logic.ts = reine Funktionen, getestet)
  utils/        Zufall, Datum, Text, Ton (WebAudio), Sprachausgabe
  types/        Typen für Inhalte und App
public/         Manifest, Icons    scripts/make-icons.mjs  erzeugt die PNG-Icons
```

Neues Spiel hinzufügen: Komponente in `src/games/` anlegen (Props `GameProps`), in
`src/games/registry.ts` eintragen – Startseite, Kategorien, Verlauf und Punkte funktionieren sofort.
Neue Inhalte: einfach Einträge in die Dateien unter `src/data/` ergänzen.

## Datenschutz

Keine Konten, kein Tracking, keine externen Dienste, keine Schriftarten oder Bilder aus dem Netz.
Gespeichert werden Namen, Punkte und Verlauf nur im Browser dieses Geräts
(Einstellungen → *Alle Daten löschen* entfernt alles).
