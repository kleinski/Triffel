# Triffel – TODO & Roadmap

Geordnete Aufgabenliste, priorisiert nach synergetischem Nutzen (erst saubere Struktur, darauf aufbauend neue Features).

---

## 1. Modularisierung von `index.html` (Basis)
- [x] Monolithische `index.html` in logische, wartbare ES-Module aufgeteilt:
  - `css/style.css` – LCARS-Styling, Animationen, Würfel & Scoreboard
  - `js/constants.js` – Kategorien, Reihenfolgen, Multiplikatoren, Namen, SVGs
  - `js/state.js` – Zentraler Spielzustand & Default-Einstellungen
  - `js/scoring.js` – Punkteberechnung & Spaltenregeln
  - `js/ai.js` – `KNIFFEL_AI_TABLES` & `KniffelAI` (2-Wurf-Bellman-Solver)
  - `js/audio.js` – Tone.js-Soundeffekte & Boarding-Audio
  - `js/ui.js` – DOM-Rendering, Scoreboard, Modals, Vorschau-Highlighting
  - `js/main.js` – Spielablauf (`startTurn`, `rollDice`, `computerTurn`, Event-Listener)
- [x] Auf `<script type="module">` umgestellt (für Webserver / Live Server).

## 2. Spielstand speichern & Reset in den Einstellungen
- [x] `js/storage.js` anlegen und Spielstand (Scoreboards, aktueller Spieler, Zugnummer, Würfel/Keeps, Einstellungen) automatisch in `localStorage` persistieren.
- [x] Beim Neuladen der Seite: falls ein laufendes Spiel existiert, Fortsetzen anbieten oder direkt wiederherstellen.
- [x] In den Einstellungen einen Button **„Spiel zurücksetzen“** ergänzen, der den gespeicherten Stand löscht und zum Setup-Screen zurückkehrt.

## 3. Startspieler-Auswahl & letzter KI-Zug dauerhaft sichtbar
- [x] Im Setup-Screen vor Spielbeginn Auswahl hinzufügen: **Spieler**, **Computergegner** oder **Zufall**.
- [x] Markierung der zuletzt gewählten KI-Zelle (`.last-ai-move`) während des gesamten Spielerzugs sichtbar lassen und erst löschen, wenn die KI ihren nächsten Zug einträgt.

## 4. Farbliche Punktevorhersage nach Güte (Variante B)
- [x] Taktische Gütebewertung über `KniffelAI` (Surplus inkl. Spaltenmultiplikator & 63er-Bonus-Kontext) für verfügbare Spielerfelder berechnen.
- [x] **3 visuelle Stufen** im LCARS-Stil (Schwach / Solide / Top), klar abgegrenzt von Rot (`✗` Streichen).
- [x] Anzeige nach **jedem Wurf** (Wurf 1, 2 und 3).
- [x] Toggle in den Einstellungen („Taktische Punkte-Vorschau“), um die Farbcodierung ein- oder auszuschalten.

## 5. Tribble-Hommage (Visuelle Integration)
- [x] Alle vier Konzepte als leichtgewichtige SVG-/CSS-Elemente + Purr-/Quiek-Sound in `js/tribbles.js`, `js/audio.js`, `js/ui.js` und `css/style.css` umgesetzt:
  - **A) Titel- & Brücken-Maskottchen:** Kleiner stilisierter LCARS-Tribble (SVG) neben dem Titel / im Setup, der beim Anklicken schnurrt und leicht wackelt.
  - **B) TRIFFEL-Belohnung (Vermehrung!):** Bei jedem gewürfelten **TRIFFEL (50 Punkte)** vermehren sich kleine flauschige Tribbles (2 Wellen) und sammeln sich als Mini-Trophäen im Header.
  - **C) Spielstand-/Stimmungs-Indikator:** Brücken-Tribble + Badge reagieren live auf den Spielstand (SCHNURRT / AUFMERKSAM / KLINGONEN-ALARM!) und quieken/zittern beim Streichen.
  - **D) Dezentes LCARS-Icon:** Tribble-Silhouette als Symbol für die verbleibenden Würfe.

## 6. Wählbare KI-Gegner mit unterschiedlichen Stärken & Profil-Icons
- [x] Vor Spielbeginn den Computergegner (oder **Zufall**) wählbar gemacht — fest gekoppelt an Charakter-Stärken + charakteristische LCARS-Profil-Icons (SVG) im Setup und neben dem Gegnernamen im Scoreboard-Header (`js/opponents.js`, `js/ai.js`, `js/ui.js`):
  - **Maximal-Level (★★★, voller 2-Wurf-Bellman-Solver, Ø ~1.580):** *Data*, *Spock*, *Seven of Nine*
  - **Mittleres Level (★★☆, 1-Schritt-Lookahead & leichtes Rauschen, Ø ~1.430):** *Picard*, *Janeway*, *Sisko*
  - **Einfacheres Level (★☆☆, schlagbar aber fordernd, Ø ~1.240):** *Worf*, *Riker*, *Geordi*

## 7. Gegner-Kommentare, Stil-A-Gesichter & Browser-Sprachsynthese
- [x] Alle 9 Offiziere als detaillierte LCARS-Comic-Gesichter (Stil A) in `js/opponents.js` umgesetzt.
- [x] Klassische LCARS-Sprechblase direkt neben dem animierten Gesicht des Gegners (feste Höhe gegen Layout-Sprünge).
- [x] Textdatei-basierte Sprüche (`audio/voices/<gegner>/<event>01.txt`, `02.txt`, ...) + Browser-Sprachsynthese (`window.speechSynthesis`) mit charaktertypischem Pitch/Tempo — exakt derselbe Text wird gesprochen und angezeigt.
- [x] Reaktionen sowohl auf Gegner-Züge (`start`, `triffel`, `goodMove`, `strike`, `win`, `lose`) als auch auf Spieler-Züge (`playerTriffel`, `playerGood`, `playerStrike`).

## 8. Mobile-Optimierung (Smartphone / Hochformat)
- [x] Obere Würfel-Sektion auf `< 640px` neu angeordnet (kompakte Action-Button-Leiste über den 5 zentrierten Würfeln, responsive Würfel- und Icon-Größen, 2-Spalten-Gegnergrid im Setup).
- [x] Scoreboard auf Mobile per LCARS-Spieler-Tabs (Variante A) auf 5 gut tippbare Spalten fokussiert, inkl. automatischem Wechsel zum Gegner während seines Zugs und Rückwechsel nach 2 Sekunden.
