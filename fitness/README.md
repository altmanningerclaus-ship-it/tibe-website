# Fit daheim

Web-App für das Training zu Hause: Geräte anhaken, Wochenplan aus Kraft und
Ausdauer mit Timer, dazu ein Ernährungsplan zum Abnehmen mit Einkaufsliste.
Ohne Framework und ohne externe Dienste. `index.html` per Doppelklick öffnen oder
über GitHub Pages unter `/fitness/` aufrufen (dort auch offline und als
App-Symbol am Handy nutzbar). Alle Eingaben bleiben im Browser des Geräts.

| Datei | Zweck |
|---|---|
| `uebungen.js` | Geräteliste und Übungen (neue Übung = eine Zeile) |
| `rezepte.js` | Lebensmittel mit Nährwerten und Rezepte |
| `logik.js` | Trainingsplan, Kalorien, Wochenmenü, Einkaufsliste |
| `figur.js` | bewegte Übungsfiguren |
| `app.js`, `style.css` | Oberfläche |
| `sw.js`, `manifest.webmanifest` | Offline-Betrieb und Installation |
| `test.js` | Prüfung der Logik: `node test.js` |

Kalorienbedarf nach Mifflin-St. Jeor. Das Defizit beträgt höchstens 500 kcal
und der Plan geht nie unter den Grundumsatz. Nährwerte sind gerundete Richtwerte.
Schrift: Archivo (SIL Open Font License, siehe `archivo-LICENSE.txt`).
