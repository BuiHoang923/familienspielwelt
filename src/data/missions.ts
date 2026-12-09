import type { Mission } from '../types/content';

const ZAHLENCODE =
  'Jede Zahl steht für einen Buchstaben: A = 1, B = 2, C = 3 … Z = 26. Schreibt zu jeder Zahl den Buchstaben auf.';
const VERSCHIEBECODE =
  'Jeder Buchstabe ist um eins verschoben. Nehmt immer den Buchstaben, der im ABC direkt davor kommt: B wird zu A, C wird zu B.';

/** Geheimagenten-Missionen: je 4 auf Level 1, 2 und 3. Codes ohne Umlaute (Ü = UE). */
export const missions: Mission[] = [
  // Level 1
  {
    title: 'Operation Kuscheltier',
    emoji: '🧸',
    level: 1,
    briefing: 'Agenten, aufgepasst! Im Kinderzimmer ist ein Kuscheltier-Treffen geplant. Eure Aufgabe: Bereitet alles vor, ohne dass jemand etwas merkt.',
    steps: [
      { kind: 'aufgabe', text: 'Holt drei Kuscheltiere und setzt sie nebeneinander aufs Sofa.' },
      { kind: 'raetsel', text: 'Ich bin gelb und hänge am Himmel. Am Tag bin ich da, in der Nacht nicht. Wer bin ich?', answer: 'SONNE', hint: 'Ich mache es hell und warm.' },
      { kind: 'code', text: `Die Kuscheltiere wollen etwas spielen. ${ZAHLENCODE}`, cipher: '2-1-12-12', answer: 'BALL', hint: 'Das Wort hat vier Buchstaben und fängt mit B an.' },
      { kind: 'aufgabe', text: 'Werft euch einen weichen Ball oder eine zusammengerollte Socke fünfmal zu, ohne dass er herunterfällt.' },
    ],
  },
  {
    title: 'Der Farbendieb',
    emoji: '🎨',
    level: 1,
    briefing: 'Alarm in der Zentrale! Ein frecher Farbendieb hat eine Farbe versteckt. Findet heraus, welche es ist, und bringt sie zurück.',
    steps: [
      { kind: 'code', text: `Der Dieb hat eine Nachricht hinterlassen. ${ZAHLENCODE}`, cipher: '18-15-20', answer: 'ROT', hint: 'Das ist die Farbe von Erdbeeren.' },
      { kind: 'aufgabe', text: 'Findet fünf Gegenstände, die rot sind, und legt sie auf den Tisch.' },
      { kind: 'raetsel', text: 'Ich quake im Teich und hüpfe von Blatt zu Blatt. Wer bin ich?', answer: 'FROSCH', hint: 'Ich bin grün und fange Fliegen.' },
      { kind: 'aufgabe', text: 'Malt zusammen einen Regenbogen – jede Farbe malt jemand anderes.' },
    ],
  },
  {
    title: 'Geheimsache Zoo',
    emoji: '🦁',
    level: 1,
    briefing: 'Agenten, im Zoo sind alle Tiere durcheinander! Nur echte Tier-Experten können die Ordnung wiederherstellen.',
    steps: [
      { kind: 'aufgabe', text: 'Macht nacheinander drei verschiedene Tiergeräusche. Die anderen raten, welches Tier es ist.' },
      { kind: 'code', text: `Welches Tier ist aus seinem Gehege entwischt? ${ZAHLENCODE}`, cipher: '8-21-14-4', answer: 'HUND', hint: 'Es bellt und wedelt mit dem Schwanz.' },
      { kind: 'raetsel', text: 'Ich habe einen langen Hals und fresse Blätter von hohen Bäumen. Wer bin ich?', answer: 'GIRAFFE', hint: 'Mein Fell ist gelb mit braunen Flecken.' },
      { kind: 'aufgabe', text: 'Bewegt euch eine halbe Minute lang langsam wie eine Giraffe durchs Zimmer.' },
    ],
  },
  {
    title: 'Mission Mondrakete',
    emoji: '🚀',
    level: 1,
    briefing: 'Die Weltraumzentrale ruft! Heute startet eure Rakete. Baut sie, findet das Ziel und zählt den Countdown.',
    steps: [
      { kind: 'aufgabe', text: 'Baut aus Kissen und Decken eine Rakete, in die alle hineinpassen.' },
      { kind: 'raetsel', text: 'Ich leuchte nachts am Himmel und bin manchmal rund und manchmal krumm wie eine Banane. Wer bin ich?', answer: 'MOND', hint: 'Dorthin fliegt eure Rakete.' },
      { kind: 'code', text: `Was funkelt um den Mond herum? ${ZAHLENCODE}`, cipher: '19-20-5-18-14', answer: 'STERN', hint: 'Er hat oft fünf Zacken.' },
      { kind: 'aufgabe', text: 'Setzt euch in eure Rakete und zählt gemeinsam laut von zehn rückwärts bis null. Bei null ruft ihr: „Abheben!“' },
    ],
  },

  // Level 2
  {
    title: 'Der verschwundene Schlüssel',
    emoji: '🔑',
    level: 2,
    briefing: 'Agenten, der goldene Schlüssel der Zentrale ist verschwunden. Folgt den Spuren und findet heraus, wo der Dieb sich versteckt.',
    steps: [
      { kind: 'aufgabe', text: 'Findet in der Wohnung fünf Dinge, die einen Griff haben, und zeigt sie euch gegenseitig.' },
      { kind: 'code', text: `Die erste Spur ist verschlüsselt. ${VERSCHIEBECODE}`, cipher: 'UJTDI', answer: 'TISCH', hint: 'Daran esst ihr jeden Tag.' },
      { kind: 'raetsel', text: 'Je mehr ich trockne, desto nasser werde ich. Was bin ich?', answer: 'HANDTUCH', hint: 'Du brauchst mich nach dem Händewaschen.' },
      { kind: 'aufgabe', text: 'Krabbelt alle unter den Tisch und flüstert dort dreimal das Agentenwort „Handtuch“. Mission erfüllt!' },
    ],
  },
  {
    title: 'Agentenschule',
    emoji: '🕶️',
    level: 2,
    briefing: 'Willkommen in der Agentenschule! Wer heute alle Prüfungen besteht, bekommt den Titel „Geheimagent erster Klasse“.',
    steps: [
      { kind: 'aufgabe', text: 'Schleicht so leise wie möglich einmal um den Tisch. Wer ein Geräusch hört, ruft „Erwischt!“' },
      { kind: 'raetsel', text: 'Ich folge dir überallhin, aber im Dunkeln bin ich verschwunden. Wer bin ich?', answer: 'SCHATTEN', hint: 'Ich bin dunkel und habe deine Form.' },
      { kind: 'code', text: `Was sind gute Agenten immer? ${ZAHLENCODE}`, cipher: '7-5-8-5-9-13', answer: 'GEHEIM', hint: 'Niemand darf davon wissen.' },
      { kind: 'aufgabe', text: 'Erfindet zusammen ein geheimes Handzeichen, an dem sich eure Agenten-Familie erkennt.' },
    ],
  },
  {
    title: 'Mission Wettermacher',
    emoji: '🌦️',
    level: 2,
    briefing: 'Die Wetterzentrale ist durcheinander! Nur ihr könnt herausfinden, welches Wetter morgen kommt.',
    steps: [
      { kind: 'raetsel', text: 'Ich falle vom Himmel, ich bin nass, und nach mir gibt es Pfützen. Was bin ich?', answer: 'REGEN', hint: 'Dann braucht man einen Schirm.' },
      { kind: 'code', text: `Woraus kommt der Regen? ${VERSCHIEBECODE}`, cipher: 'XPMLF', answer: 'WOLKE', hint: 'Sie ist weiß oder grau und schwebt am Himmel.' },
      { kind: 'aufgabe', text: 'Macht zusammen ein Gewitter: Erst trommeln alle mit den Fingern auf den Tisch, dann klatscht ihr als Donner auf die Oberschenkel.' },
      { kind: 'raetsel', text: 'Ich habe viele Farben und erscheine, wenn Sonne und Regen sich treffen. Was bin ich?', answer: 'REGENBOGEN', hint: 'Ich bin ein bunter Bogen am Himmel.' },
    ],
  },
  {
    title: 'Mission Zeitreise',
    emoji: '⏰',
    level: 2,
    briefing: 'Agenten, die Zeitmaschine ist kaputt! Findet die Ersatzteile, bevor die Zeit stehen bleibt.',
    steps: [
      { kind: 'raetsel', text: 'Ich habe Zeiger, aber keine Finger, und ein Gesicht, aber keine Nase. Was bin ich?', answer: 'UHR', hint: 'Ich sage dir, wie spät es ist.' },
      { kind: 'code', text: `Um welche Tageszeit wurde die Maschine zuletzt gesehen? ${ZAHLENCODE}`, cipher: '13-9-20-20-1-7', answer: 'MITTAG', hint: 'Dann gibt es oft Essen.' },
      { kind: 'aufgabe', text: 'Spielt in Zeitlupe nach, wie ihr morgens aufsteht, euch anzieht und frühstückt.' },
      { kind: 'code', text: `Das letzte Ersatzteil weckt euch jeden Morgen. ${VERSCHIEBECODE}`, cipher: 'XFDLFS', answer: 'WECKER', hint: 'Er klingelt, wenn ihr aufstehen müsst.' },
    ],
  },

  // Level 3
  {
    title: 'Operation Nachtfalke',
    emoji: '🦉',
    level: 3,
    briefing: 'Agent Nachtfalke hat eine geheime Botschaft in der Wohnung versteckt. Entschlüsselt sie, ohne laut zu werden.',
    steps: [
      { kind: 'aufgabe', text: 'Verständigt euch zwei Minuten lang nur mit Handzeichen. Wer spricht, muss einmal leise bis zehn zählen.' },
      { kind: 'code', text: `Wo ist die Botschaft versteckt? ${VERSCHIEBECODE} Hinweis: Ü wird im Code als UE geschrieben.`, cipher: 'CVFDIFSSFHBM', answer: 'BUECHERREGAL', hint: 'Dort stehen viele Bücher.' },
      { kind: 'raetsel', text: 'Ich habe Blätter, aber keine Äste, und einen Rücken, aber keine Knochen. Was bin ich?', answer: 'BUCH', hint: 'Man kann mich lesen.' },
      { kind: 'aufgabe', text: 'Sucht im Bücherregal ein Buch mit einem Tier auf dem Umschlag und lest den ersten Satz vor.' },
      { kind: 'raetsel', text: 'Was wird größer, je mehr man davon wegnimmt?', answer: 'LOCH', hint: 'Man kann es zum Beispiel in die Erde graben.' },
    ],
  },
  {
    title: 'Mission Pyramide',
    emoji: '🏺',
    level: 3,
    briefing: 'Agenten, im Wüstensand wurde ein uraltes Rätsel entdeckt. Nur die klügsten Köpfe der Familie können es knacken.',
    steps: [
      { kind: 'raetsel', text: 'Was geht morgens auf vier Beinen, mittags auf zwei und abends auf drei?', answer: 'MENSCH', hint: 'Denk an ein Baby, einen Erwachsenen und einen alten Menschen mit Gehstock.' },
      { kind: 'code', text: `Wo liegt der Schatz? ${ZAHLENCODE}`, cipher: '16-25-18-1-13-9-4-5', answer: 'PYRAMIDE', hint: 'Ein riesiges Bauwerk in Ägypten mit einer Spitze oben.' },
      { kind: 'aufgabe', text: 'Baut aus Kissen gemeinsam eine Pyramide, die mindestens drei Stockwerke hoch ist.' },
      { kind: 'raetsel', text: 'Ich habe Städte, aber keine Häuser, Wälder, aber keine Bäume, und Meere, aber keine Fische. Was bin ich?', answer: 'LANDKARTE', hint: 'Man braucht mich, um den Weg zu finden.' },
    ],
  },
  {
    title: 'Codename Eisberg',
    emoji: '🧊',
    level: 3,
    briefing: 'Funkspruch aus der Antarktis: Ein Forscher braucht Hilfe. Löst seine Nachrichten, bevor das Eis schmilzt.',
    steps: [
      { kind: 'code', text: `Wer hat den Funkspruch geschickt? ${VERSCHIEBECODE}`, cipher: 'QJOHVJO', answer: 'PINGUIN', hint: 'Ein Vogel im Frack, der nicht fliegen kann.' },
      { kind: 'raetsel', text: 'Ich bin aus Wasser, aber du kannst auf mir stehen. Im Gefrierfach werde ich zu Würfeln. Was bin ich?', answer: 'EIS', hint: 'Mich gibt es auch mit Schokoladengeschmack.' },
      { kind: 'code', text: `Wen hat der Pinguin im Schnee gebaut? ${ZAHLENCODE}`, cipher: '19-3-8-14-5-5-13-1-14-14', answer: 'SCHNEEMANN', hint: 'Er hat eine Möhre als Nase.' },
      { kind: 'aufgabe', text: 'Erfindet zusammen einen Pinguin-Tanz mit mindestens drei Bewegungen und führt ihn vor.' },
    ],
  },
  {
    title: 'Mission Leuchtturm',
    emoji: '🗼',
    level: 3,
    briefing: 'Sturm auf hoher See! Ein Schiff hat sich verirrt. Agenten, bringt das Licht zum Leuchten und lotst es sicher in den Hafen.',
    steps: [
      { kind: 'raetsel', text: 'Ich habe einen Schirm, aber unter mir regnet es nie. Knipst man mich an, wird es hell. Was bin ich?', answer: 'LAMPE', hint: 'Ich stehe oft auf dem Nachttisch.' },
      { kind: 'code', text: `Wohin muss das Licht? ${VERSCHIEBECODE}`, cipher: 'MFVDIUUVSN', answer: 'LEUCHTTURM', hint: 'Ein hoher Turm am Meer mit einem Licht oben.' },
      { kind: 'code', text: `Wer wartet draußen auf dem Meer? ${ZAHLENCODE}`, cipher: '19-3-8-9-6-6', answer: 'SCHIFF', hint: 'Es schwimmt auf dem Wasser und hat einen Kapitän.' },
      { kind: 'raetsel', text: 'Ich habe viele Zähne, aber ich beiße nie. Ich mache nur Haare ordentlich. Was bin ich?', answer: 'KAMM', hint: 'Ich liege oft im Badezimmer neben der Bürste.' },
      { kind: 'aufgabe', text: 'Räumt den Weg vom Sofa zum Tisch frei. Einer ist das Schiff, hält die Augen zu und geht ganz langsam mit den Händen nach vorn – die anderen lotsen es nur mit Worten bis zum Tisch.' },
    ],
  },
];
