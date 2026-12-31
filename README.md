# Münchner Sportkalender

Zentrale Anlaufstelle für Spieltermine und Sportveranstaltungen des FBC München (Floorball) und ASV München (Hockey).

## Funktionen

- Übersichtliche Liste aller Termine, gruppiert nach Datum
- Monatskalender mit Tagesdetails
- Filter nach Verein, Sportart, Mannschaft und Heim/Auswärts
- Freitextsuche nach Team, Gegner, Halle und Wettbewerben
- Favoriten mit Speicherung im Browser
- ICS-Export der aktuellen Filterauswahl
- Direkte Links zu den Originalquellen

## Umfang

- FBC München: Floorball, Herren, Damen und Jugend, Heim- und Auswärtsspiele
- ASV München: Hockey, Feld- und Hallenhockey, Herren, Damen und Jugend
- Keine weiteren Vereine und keine allgemeinen Sportveranstaltungen
- Trainings und Camps sind in diesem ersten Stand nicht enthalten

## Daten

Die Termine liegen in `data/events.js`. Der Datenstand ist auf den 30.12.2026 datiert und umfasst 169 Termine vom 09.01.2027 bis 06.06.2027.

Verwendete Quellen:

- [FBC München – Veranstaltungskalender](https://www.fbc-muenchen.de/)
- [Floorball Facts – FBC München](https://www.floorball-facts.de/verein/floorball-club-muenchen-e-v/)
- [Floorballflash – W-IFL Damen](https://floorballflash.at/competition/739/games)
- [ASV München – Spielplan](https://www.asv-muc.de/aktuelles/spielplan.php)
- [ASV München – Gesamtspielplan Halle 2026/2027](https://www.asv-muc.de/media/downloads/hockey/ASV_Gesamtspielplan.pdf?m=1798480182)
- [hessenschau – Feldhockey 2. Bundesliga Süd](https://www.hessenschau.de/sport/ergebnisse-tabellen/feldhockey-104~team_id-10315.html)
- [Bayerischer Hockey-Verband](https://bayern.hockey.de/)

Einträge ohne eindeutig benannten Gegner oder mit mehreren Uhrzeiten enthalten den originalen Spielplantext in der Notiz. Kurzfristige Änderungen werden durch die verlinkten Originalquellen abgedeckt.

## Lokal starten

Es sind keine Build-Schritte und keine externen Abhängigkeiten erforderlich.

```bash
python3 -m http.server 8000
```

Danach die Website über `http://localhost:8000` öffnen.

## Einzelne HTML-Datei

`muenchner-sportkalender.html` enthält HTML, CSS, JavaScript und Termindaten vollständig eingebettet und kann direkt im Browser geöffnet werden.

## Projektstruktur

- `muenchner-sportkalender.html` – eigenständige Website in einer Datei
- `index.html` – Seitenstruktur
- `assets/styles.css` – responsives Design
- `assets/app.js` – Filter, Kalender, Favoriten und ICS-Export
- `data/events.js` – Termine und Quellennachweise
