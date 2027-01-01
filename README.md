# Münchner Sportkalender

Statischer Saison-Spielplan für die ersten Damen- und Herrenmannschaften von ASV München (Hockey) und FBC München (Floorball).

## Gestaltung: ein Spielplan, zwei Vereinsidentitäten

Die Begegnungsliste ist der Hauptinhalt der Website. Termine werden chronologisch nach Monaten geführt; Datum, Mannschaften, Anstoßzeit und Wettbewerb sind direkt lesbar. Die Vereinszugehörigkeit bleibt über die gesamte Seite sichtbar: ASV in Grün, FBC in Petrol/Türkis. Die Farben sind an den Vereinsauftritten orientiert, nicht als Ersatz für offizielle Farbvorgaben gedacht.

Die obere Navigation hält Spielplan, Spielorte, Kalenderabo und Projektinformationen erreichbar. Der Einstieg zeigt automatisch den nächsten Spieltag. Die Monatsnavigation wird aus der aktuellen Filterauswahl aufgebaut.

## Dateien

- `index.html` – Seitenstruktur und Detaildialog
- `styles.css` – responsive Gestaltung
- `app.js` – Filter, Favoriten, nächste Begegnungen, Spielorte, Details und ICS-Export
- `events.js` – Spielplandaten
- `calendar.ics` – abonnierbarer Kalenderfeed

## Lokal starten

Einfach `index.html` im Browser öffnen. Für Browser, die lokale Dateien einschränken, einen statischen HTTP-Server verwenden, z. B. `python3 -m http.server 8000`.

## Daten

Datenstand: 2027-01-01. Enthalten sind 40 Begegnungen: ASV 1. Damen (13), ASV 1. Herren (13), FBC Damen (5) und FBC Herren I (9). Die Daten stammen aus den in der Website genannten Vereins- und Ligaspielplänen. Vor einer Anreise bitte die Originalquelle prüfen; Änderungen der Spielansetzungen müssen in `events.js` und `calendar.ics` aktualisiert werden.

## Hinweis zum Feed

Der abonnierbare Feed liegt unter `calendar.ics`. Bei einem statischen Hosting ist er nur dann aktuell, wenn diese Datei zusammen mit den Spieldaten neu erzeugt und veröffentlicht wird.
