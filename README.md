# Ferienhof Kiene – Website (vanilla HTML/CSS/JS)

## Seiten
- `index.html` (Startseite, Slider + 3 Karten nebeneinander)
- `wohnung-1.html`, `wohnung-2.html`, `wohnung-3.html` (Unterseiten je Ferienwohnung inkl. Kalender)
- `umgebung.html` (Unterseite „Umgebung“)
- `hofgeschichte.html` (Unterseite „Hofgeschichte“)

## Starten (lokal)
Einfach die `index.html` im Browser öffnen **oder** einen kleinen Webserver starten:

```bash
python -m http.server 8080
```

Dann im Browser `http://localhost:8080/ferienhof-kiene-website/index.html` öffnen.

## Bilder
Lege echte Bilder in `assets/img/` ab und ersetze die Dateinamen in den HTML-Dateien.
(Die Platzhalter-Dateien sind SVG-Inhalte und dienen nur als Dummy.)

## Kalender – Daten vom Backend füttern
Der Kalender ist rein Frontend (optisch fertig) und erwartet blockierte Zeiträume so:

```js
const ranges = [
  { start: "2026-02-02", end: "2026-02-08" },                 // 7 Tage blockiert
  { start: "2026-03-14", end: "2026-03-21", meta:{label:"X"} } // optionales Label
];

const cal = new CalendarWidget("#cal-wohnung-a", { blockedRanges: ranges });
cal.setBlockedRanges(rangesFromBackend);
```

### Format
- `start` / `end`: `YYYY-MM-DD` (lokale Datumstrings)
- Blockierte Tage werden als **verbundener** Farbblock dargestellt.
