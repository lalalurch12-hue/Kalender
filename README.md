# Münchner Sportkalender

Eigenständiger, statischer Saison-Spielplan für die ersten Damen- und Herrenmannschaften von ASV München (Hockey) und FBC München (Floorball).

## Konzept: Begegnung statt Dashboard

Die Liste ist der Hauptgegenstand. Jedes Spiel wird als typografische Begegnung gesetzt: Datum als zeitlicher Takt, Teams als eigentliche Schlagzeile, Uhrzeit und Wettbewerb als nachgeordnete Information. Die Saison ist in Monatsabschnitte gegliedert; die Detailansicht setzt dieselbe Begegnung groß fort. Die Papier-/Druck-Anmutung kommt aus dem redaktionellen Gebrauch – nicht aus dekorativen Linien, Nummern oder Karten.

## Dateien
- `index.html` – vier Inhaltsbereiche plus Detaildialog
- `styles.css` – responsive Gestaltung
- `app.js` – Filter, Favoriten, Spielorte, Details und ICS-Export
- `events.js` – Spielplandaten
- `calendar.ics` – abonnierbarer Kalenderfeed

## Lokal starten
Einfach `index.html` im Browser öffnen. Für Browser, die lokale Dateien einschränken, einen statischen HTTP-Server verwenden, z. B. `python3 -m http.server 8000`.

## Daten
Datenstand: 2027-01-01. Enthalten sind 40 Begegnungen: ASV 1. Damen (13), ASV 1. Herren (13), FBC Damen (5) und FBC Herren I (9). Die Daten stammen aus den in der Website genannten Vereins- und Ligaspielplänen. Vor einer Anreise bitte die Originalquelle prüfen; Änderungen der Spielansetzungen müssen in `events.js` und `calendar.ics` aktualisiert werden.

## Hinweis zum Feed
Der abonnierbare Feed liegt unter `calendar.ics`. Bei einem statischen Hosting ist er nur dann aktuell, wenn diese Datei zusammen mit den Spieldaten neu erzeugt und veröffentlicht wird.
