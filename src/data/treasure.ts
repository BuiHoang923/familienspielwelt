import type { TreasureClue } from '../types/content';

/**
 * Hinweise für die Schatzsuche. Nur sichere, gut erreichbare Verstecke in Kinderhöhe –
 * nichts an Herd, Ofen, Steckdosen, Fenstern, Treppen, hohen Schränken oder Haushaltsgeräten.
 */
export const treasureClues: TreasureClue[] = [
  // Sofa
  { place: 'Sofa (in der Ritze zwischen den Polstern)', level: 1, clue: 'Hier sitzt die ganze Familie gern, mal nah am Fernseher, mal ganz fern. Ich bin weich und lang und habe Polster dran. Wo fängst du mit dem Suchen an?' },
  { place: 'Sofa (in der Ritze zwischen den Polstern)', level: 2, clue: 'Ich habe einen Rücken und zwei Arme, aber laufen kann ich nicht. Abends kuschelt ihr euch auf mich. Wo suchst du?' },
  { place: 'Sofa (in der Ritze zwischen den Polstern)', level: 3, clue: 'Zwischen meinen Polstern verschwinden Krümel, Haarspangen und manchmal sogar die Fernbedienung. Heute habe ich etwas Wichtigeres verschluckt. Wo steckt der Hinweis?' },

  // Sofakissen
  { place: 'Sofakissen (unter einem Kissen auf dem Sofa)', level: 1, clue: 'Ich bin weich und liege oft auf dem Sofa – heb mich hoch, dann ist der Zettel da! Wo musst du suchen?' },
  { place: 'Sofakissen (unter einem Kissen auf dem Sofa)', level: 2, clue: 'Ich bin gefüllt, aber ich habe nie Hunger. Man lehnt sich an mich, man kuschelt mit mir, und manchmal fliege ich bei einer Kissenschlacht. Was bin ich?' },
  { place: 'Sofakissen (unter einem Kissen auf dem Sofa)', level: 3, clue: 'Ich bin der kleine, weiche Bruder des Sofas und bewache, was unter mir liegt. Wer mich anhebt, findet die nächste Spur. Wo suchst du?' },

  // Bücherregal
  { place: 'Bücherregal (unterstes Brett, zwischen zwei Büchern)', level: 1, clue: 'Viele Bücher stehen hier in einer Reih – schau ganz unten, da ist was dabei! Wo suchst du?' },
  { place: 'Bücherregal (unterstes Brett, zwischen zwei Büchern)', level: 2, clue: 'Ich trage viele Rücken, aber keiner davon tut mir weh. In mir wohnen Geschichten, Bilder und Wissen. Schau ganz unten nach! Wo bist du?' },
  { place: 'Bücherregal (unterstes Brett, zwischen zwei Büchern)', level: 3, clue: 'Hier wohnen Drachen, Detektive und Dinosaurier dicht an dicht – und keiner von ihnen macht einen Mucks. Zwischen zweien von ganz unten wartet die Spur. Wo suchst du?' },

  // Küche
  { place: 'Küche (im Brotkorb)', level: 1, clue: 'Brot und Brötchen, rund und klein, wohnen hier im Korb daheim. Wo musst du suchen?' },
  { place: 'Küche (im Brotkorb)', level: 2, clue: 'In mir liegt, was der Bäcker gebacken hat. Ich bin geflochten oder aus Stoff und stehe in der Küche. Was bin ich?' },
  { place: 'Küche (im Brotkorb)', level: 3, clue: 'Morgens werde ich leerer, nach dem Einkaufen wieder voller, und Krümel sind meine treuesten Mitbewohner. Wo suchst du?' },

  // Kühlschranktür außen
  { place: 'Kühlschranktür außen (unter einem Magneten)', level: 1, clue: 'Innen ist es kalt wie Schnee, außen hält ein Magnet – juchhe! Wo suchst du?' },
  { place: 'Kühlschranktür außen (unter einem Magneten)', level: 2, clue: 'Ich brumme leise in der Küche und halte Milch und Joghurt frisch. Den Hinweis findest du aber nicht in mir, sondern außen an meiner Tür. Wo?' },
  { place: 'Kühlschranktür außen (unter einem Magneten)', level: 3, clue: 'Ich bin der einzige Ort in der Wohnung, an dem es im Sommer kalt wie im Winter ist. Öffnen musst du mich nicht – such dort, wo Magnete Bilder festhalten. Wo?' },

  // Esstisch
  { place: 'Esstisch (unter einem Platzdeckchen)', level: 1, clue: 'Hier esst ihr Nudeln, Brot und Ei – schau unters Deckchen, eins, zwei, drei! Wo suchst du?' },
  { place: 'Esstisch (unter einem Platzdeckchen)', level: 2, clue: 'Ich habe vier Beine, aber ich laufe nie weg. Auf mir stehen Teller, und um mich herum sitzen hungrige Leute. Was bin ich?' },
  { place: 'Esstisch (unter einem Platzdeckchen)', level: 3, clue: 'Ich bekomme jeden Tag Besuch zum Frühstück und zum Abendbrot, aber ich esse nie mit. Schau unter das, was meine Platte vor Flecken schützt. Wo?' },

  // Bett
  { place: 'Bett (unter der Bettdecke am Fußende)', level: 1, clue: 'Hier schläfst du jede Nacht so fein – kriech am Fußende unter die Decke hinein! Wo suchst du?' },
  { place: 'Bett (unter der Bettdecke am Fußende)', level: 2, clue: 'Am Abend kommst du zu mir, am Morgen verlässt du mich. Unter meiner Decke ist es warm. Was bin ich?' },
  { place: 'Bett (unter der Bettdecke am Fußende)', level: 3, clue: 'In mir reist du jede Nacht in fremde Länder, ohne einen einzigen Schritt zu gehen. Schau dort nach, wo morgens deine Füße herausschauen. Wo bist du?' },

  // Kopfkissen
  { place: 'Kopfkissen (im Bett unter dem Kopfkissen)', level: 1, clue: 'Ich bin weich und liege oben im Bett, dein Kopf findet mich jede Nacht nett. Wo suchst du?' },
  { place: 'Kopfkissen (im Bett unter dem Kopfkissen)', level: 2, clue: 'Ich bin mit Federn oder Watte gefüllt und höre jede Nacht deine Träume. Was bin ich?' },
  { place: 'Kopfkissen (im Bett unter dem Kopfkissen)', level: 3, clue: 'Ich höre jeden Abend alle Gute-Nacht-Gedanken und werde trotzdem jedes Mal platt gedrückt. Unter mir wartet die nächste Spur. Wo liegt sie?' },

  // Badezimmer
  { place: 'Badezimmer (unter der Badematte)', level: 1, clue: 'Hier putzt du Zähne, wäschst dich fein – schau unter die Matte, ganz allein! Wo suchst du?' },
  { place: 'Badezimmer (unter der Badematte)', level: 2, clue: 'Hier wird es nass, wenn ihr euch wascht. Auf dem Boden liegt etwas Weiches für eure Füße. Schau darunter! Wo bist du?' },
  { place: 'Badezimmer (unter der Badematte)', level: 3, clue: 'In diesem Raum riecht es morgens nach Zahnpasta. Die Spur liegt unter dem, was nasse Füße als Erstes begrüßt. Wo?' },

  // Flur / Garderobe
  { place: 'Flur (in einer Jackentasche an der Garderobe)', level: 1, clue: 'Jacken hängen hier in einer Reih – in einer Tasche ist was dabei! Wo suchst du?' },
  { place: 'Flur (in einer Jackentasche an der Garderobe)', level: 2, clue: 'Hier hängen Mäntel und Jacken und warten auf den nächsten Ausflug. In einer Tasche steckt etwas. Wo suchst du?' },
  { place: 'Flur (in einer Jackentasche an der Garderobe)', level: 3, clue: 'Durch mich kommt jeder herein und geht jeder hinaus. Wer an mir in fremde Taschen greift, findet heute mehr als ein Taschentuch. Wo suchst du?' },

  // Schuhregal
  { place: 'Schuhregal (in einem Schuh)', level: 1, clue: 'Hier stehen Schuhe, groß und klein – in einen Schuh schau mal hinein! Wo suchst du?' },
  { place: 'Schuhregal (in einem Schuh)', level: 2, clue: 'Wir laufen den ganzen Tag mit euch herum und ruhen uns nachts paarweise aus. Wo suchst du?' },
  { place: 'Schuhregal (in einem Schuh)', level: 3, clue: 'Hier wohnen Zwillinge, die nie miteinander reden und trotzdem immer zusammen ausgehen. In einem von ihnen steckt die Spur. Wo?' },

  // Kinderzimmer / Schreibtisch
  { place: 'Kinderzimmer (unter der Federmappe auf dem Schreibtisch)', level: 1, clue: 'Stifte, Radierer, Lineal – unter der Federmappe, schau doch mal! Wo suchst du?' },
  { place: 'Kinderzimmer (unter der Federmappe auf dem Schreibtisch)', level: 2, clue: 'Ich bin ein Haus für Stifte und Radiergummis und fahre fast jeden Tag mit zur Schule. Wo suchst du?' },
  { place: 'Kinderzimmer (unter der Federmappe auf dem Schreibtisch)', level: 3, clue: 'Bleistift, Buntstift, Spitzer und Lineal wohnen bei mir zur Untermiete. Öffne mich nicht – heb mich lieber hoch! Wo liegt die Spur?' },

  // Spielzeugkiste
  { place: 'Spielzeugkiste (ganz oben auf dem Spielzeug)', level: 1, clue: 'Bälle, Autos, Klötze bunt – in der Kiste geht es rund! Wo suchst du?' },
  { place: 'Spielzeugkiste (ganz oben auf dem Spielzeug)', level: 2, clue: 'In mir ist es oft unordentlich, aber alle wollen mich öffnen, wenn ihnen langweilig ist. Was bin ich?' },
  { place: 'Spielzeugkiste (ganz oben auf dem Spielzeug)', level: 3, clue: 'Ich bin eine Schatztruhe, in der jeden Tag etwas anderes ganz oben liegt. Heute ist es ein Zettel. Wo suchst du?' },

  // Wäschekorb
  { place: 'Wäschekorb (ganz oben auf der Wäsche)', level: 1, clue: 'Schmutzige Socken, Hemd und Hose – hier landet die Wäsche ganz lose. Wo suchst du?' },
  { place: 'Wäschekorb (ganz oben auf der Wäsche)', level: 2, clue: 'Ich sammle alles, was ihr ausgezogen habt, und warte geduldig auf den Waschtag. Was bin ich?' },
  { place: 'Wäschekorb (ganz oben auf der Wäsche)', level: 3, clue: 'Ich habe immer Hunger auf getragene Kleidung und werde erst leer, wenn der Waschtag kommt. Schau nur ganz oben in mich hinein! Wo?' },

  // Pflanze / Blumentopf
  { place: 'Pflanze (an einen Blumentopf auf dem Boden gelehnt – nicht auf der Fensterbank)', level: 1, clue: 'Ich bin grün und trinke Wasser gern – schau an meinem Topf, nicht fern! Wo suchst du?' },
  { place: 'Pflanze (an einen Blumentopf auf dem Boden gelehnt – nicht auf der Fensterbank)', level: 2, clue: 'Ich habe Blätter, aber ich bin kein Buch. Ich habe Wurzeln, aber ich bin kein Zahn. Wo suchst du?' },
  { place: 'Pflanze (an einen Blumentopf auf dem Boden gelehnt – nicht auf der Fensterbank)', level: 3, clue: 'Ich wachse jeden Tag ein kleines Stück, ohne je etwas zu essen – Wasser und Licht reichen mir. Die Spur lehnt an meinem Zuhause. Wo?' },

  // Teppich
  { place: 'Wohnzimmerteppich (unter einer Ecke)', level: 1, clue: 'Ich liege flach im Zimmer herum – heb meine Ecke an und schau dich um! Wo suchst du?' },
  { place: 'Wohnzimmerteppich (unter einer Ecke)', level: 2, clue: 'Ich liege den ganzen Tag herum, und alle treten auf mich – aber ich beschwere mich nie. Schau unter eine meiner Ecken! Was bin ich?' },
  { place: 'Wohnzimmerteppich (unter einer Ecke)', level: 3, clue: 'Ich bin ein Boden auf dem Boden. Klapp eine meiner Ecken um. Wo suchst du?' },

  // Kuscheltier
  { place: 'Großes Kuscheltier (unter seinem Arm)', level: 1, clue: 'Ich bin weich, hab Fell und Ohren dran – und nehme dich nachts in den Arm. Wo suchst du?' },
  { place: 'Großes Kuscheltier (unter seinem Arm)', level: 2, clue: 'Ich habe Knopfaugen und kann nicht sprechen, aber ich höre jedes Geheimnis. Unter meinem Arm steckt etwas. Wer bin ich?' },
  { place: 'Großes Kuscheltier (unter seinem Arm)', level: 3, clue: 'Ich bin ein Tier, das nie frisst, nie bellt und nie wegläuft – und trotzdem bin ich da, wenn du traurig bist. Wo suchst du?' },

  // Kleiderschrank
  { place: 'Kleiderschrank (unterstes Fach, in einem Pullover)', level: 1, clue: 'Hosen, Pullis, Kleider fein – schau ins unterste Fach hinein! Wo suchst du?' },
  { place: 'Kleiderschrank (unterstes Fach, in einem Pullover)', level: 2, clue: 'Ich habe Türen, aber ich bin kein Haus. In mir wohnen eure Kleider. Schau ganz unten nach! Was bin ich?' },
  { place: 'Kleiderschrank (unterstes Fach, in einem Pullover)', level: 3, clue: 'Jeden Morgen verwandle ich euch – mal sportlich, mal schick –, aber nur, wenn ihr in mich hineingreift. Die Spur steckt ganz unten in etwas Warmem. Wo?' },
];
