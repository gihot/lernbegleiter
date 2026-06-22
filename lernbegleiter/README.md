# 🪵 Lernbegleiter – Meisterprüfung Tischler

Schlanke, **offline-fähige Web-App** für die Vorbereitung auf die Meisterprüfung im Tischlerhandwerk (Lehrgang Ti–TZ–WO–III–25). Reines HTML/CSS/JS, **kein Server, keine Build-Tools, kein Anki**. Daten liegen lokal im Browser (`localStorage`).

## Module (voller MVP)

1. **Heute** – Countdown zum nächsten Fixtermin, aktuelle Phase, heute fällige Karten pro HF, Triage-Pfad, Wochenrhythmus.
2. **Lernen** – Spaced Repetition mit eigenem **SM-2-Algorithmus** (wie Anki). Reihenfolge: HF 1 zuerst (am längsten kalt). Bei Skizzen-/Berechnungskarten Hinweis „erst auf Papier".
3. **Fortschritt** – pro HF: 🔴🟡🟢-Ampel je Qualifikations-Cluster (a–x, antippbar), reife/Lern-/Neu-Karten, geübte Aufgaben, **Abkühl-Warnung** (HF 1/HF 4 schlagen früher Alarm).
4. **Zeitplan** – alle Fixtermine als Countdown + 7-Phasen-Plan (aktuelle Phase markiert).
5. **Karten** – Karten anlegen/suchen/löschen, getaggt mit `HF` + `Cluster` + `Typ` (Begriff/Formel/Skizzen-Prompt/Berechnung).
6. **Nacharbeit** – Stufe-A-Checkliste je Unterrichtswochenende (Erinnerung nach 3 Tagen) + Übungsaufgaben unter Zeit (Stufe C, Ziel ≥ 2/HF).
7. **Daten** – Export/Import als JSON (Backup & Gerätewechsel), Reset.

Vorbefüllt: alle Termine, Phasen und die offiziellen Qualifikations-Cluster a–x aus der Verordnung (`data.js`). Karten legst du selbst an (aus deinem 85-Fragen-Katalog, den Qualifikationslisten, den Gefahrstoff-Fragen).

## Lokal nutzen

`index.html` einfach im Browser öffnen – fertig. Funktioniert komplett offline.

## Auf GitHub veröffentlichen (GitHub Pages)

```bash
cd lernbegleiter
git init
git add .
git commit -m "Lernbegleiter MVP"
git branch -M main
git remote add origin https://github.com/<DEIN-NAME>/lernbegleiter.git
git push -u origin main
```

Dann auf GitHub: **Settings → Pages → Source: „Deploy from a branch" → Branch: `main` / `(root)` → Save.**
Nach ~1 Minute liegt die App unter `https://<DEIN-NAME>.github.io/lernbegleiter/` – auf dem Handy als Startbildschirm-Verknüpfung speichern, dann verhält sie sich fast wie eine native App.

> Hinweis: `localStorage` ist **pro Gerät/Browser**. Zwischen Handy und Desktop synchronisierst du über **Daten → Export/Import** (JSON). Eine echte Cloud-Sync wäre der nächste Ausbauschritt.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Grundgerüst + Navigation |
| `styles.css` | Dark-Theme, mobil-optimiert |
| `data.js` | Stammdaten: HF, Cluster a–x, Termine, Phasen, Triage, Wochenrhythmus |
| `sr.js` | SM-2-Algorithmus (Fälligkeit, Ease, Intervalle, Reifegrad) |
| `app.js` | Views, State, localStorage, Export/Import |

## Bewertungsskala (SM-2)

| Button | q | Wirkung |
|---|---|---|
| Nochmal | 0 | Intervall zurück auf 1 Tag, Karte kommt in dieser Session erneut |
| Schwer | 3 | kleines Intervall, Ease sinkt |
| Gut | 4 | normales Intervall |
| Leicht | 5 | langes Intervall, Ease steigt |

Reifegrad: **neu** (0 Wiederholungen) · **im Lernen** (Intervall < 21 Tage) · **reif** (≥ 21 Tage).
