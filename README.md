# Lernbegleiter · Meisterprüfung Tischler

Zwei offline-fähige Web-Apps zur Vorbereitung auf die Meisterprüfung im Tischlerhandwerk (Lehrgang Ti–TZ–WO–III–25). Reines HTML/CSS/JS, kein Server/Build, Daten lokal im Browser (`localStorage`). Beide teilen die SM-2-Engine (`sr.js`) und die Stammdaten (`data.js`), nutzen aber getrennte Speicher.

| App | Beschreibung |
|---|---|
| [`lernbegleiter/`](lernbegleiter/) | Nüchterne Tab-Variante: Heute, Lernen, Fortschritt, Zeitplan, Karten, Nacharbeit, Daten |
| [`lernbegleiter-wald/`](lernbegleiter-wald/) | „Wald"-Design (dunkelgrün, Phone-Frame): Onboarding, Heute, Lernen, Karten-Session mit Swipe, Ergebnis, Pfad, Kalender, Profil |

## Lokal nutzen

Die jeweilige `index.html` im Browser öffnen.

## Auf GitHub Pages veröffentlichen

```bash
git remote add origin https://github.com/<DEIN-NAME>/<REPO>.git
git push -u origin main
```
Dann **Settings → Pages → Branch `main` / root**. Die Apps liegen anschließend unter
`https://<DEIN-NAME>.github.io/<REPO>/lernbegleiter/` bzw. `…/lernbegleiter-wald/`.

## Kernfunktionen

- **SM-2 Spaced Repetition** – jede Karte mit eigenem Fälligkeitsdatum, Ease, Intervall (`sr.js`)
- **Echte Daten** – 4 Handlungsfelder mit Qualifikations-Clustern a–x, echte Prüfungstermine, 7 Phasen (`data.js`)
- **Fortschritt** – 🔴🟡🟢 je Cluster, Abkühl-Warnung für die am längsten kalten Felder (HF 1/HF 4)
- **Backup** – JSON Export/Import pro App
