# 🌲 Lernbegleiter „Wald" – Meisterprüfung Tischler

Die **Wald-Design-Variante** des Lernbegleiters: das hochwertige, dunkelgrüne Mobil-Design (eigener Entwurf aus Claude Design) **verheiratet mit der echten SM-2-Lern-Engine**. Reines HTML/CSS/JS, kein Server/Build, offline, Daten lokal im Browser (`localStorage`, Schlüssel `lernbegleiter_wald`).

## Was ist echt (kein Dummy mehr)

Der ursprüngliche Prototyp war ein Klick-Dummy mit Demo-Daten. Diese Version rechnet wirklich:

- **SM-2-Algorithmus** (`sr.js`) – jede Karte hat eigenes Fälligkeitsdatum, Ease, Intervall.
- **localStorage-Persistenz** – Karten, Wiederholungen, Ampeln, Streak, Lernzeit, Einstellungen.
- **Echte Daten** (`data.js`) – deine 4 Handlungsfelder mit Qualifikations-Clustern **a–x**, echte Prüfungstermine (27./28.05.2027 …), 7 Phasen.
- **8 Start-Karten** vorbefüllt (EVA-Prinzip, DIN 4076, Bogenlänge, VOB, GefStoffV …) – sofort lernbar, frei löschbar.

## Screens

| Screen | Funktion |
|---|---|
| **Onboarding** | Logo, Prüfungs-Countdown, HF-Stand (nur beim 1. Start) |
| **Heute** | Begrüßung, Tagesplan (HF mit meisten Fälligen), „Weiter lernen", Stats (Bis Prüfung / Streak / Fällig), fällige Kacheln |
| **Lernen** | Alle 4 HF mit Karten/fällig + Cluster-Fortschritt; Zugang zu Karten/Nacharbeit |
| **Karten (Session)** | Flashcard: **tippen = umdrehen, wischen = bewerten**, Tasten **Nochmal/Schwer/Gut/Leicht** (= SM-2 q 0/3/4/5), Tastatur 1–4 / Pfeile / Leertaste. ⚠-Hinweis bei Skizzen/Berechnungen |
| **Ergebnis** | XP, Trefferquote, Min, Bewertungs-Histogramm |
| **Pfad** | Prüfungsreife-Ring (% grüne Cluster), „Aufstieg"-Timeline, HF-Chips → **Cluster-Sheet (🔴🟡🟢 a–x antippen)** |
| **Kalender** | Echter Monat (heute markiert, Termine gold, gelernte Tage grün) + Meilensteine |
| **Profil** | Streak/Wdh./Lernzeit, Tagesziel, Erinnerungen, Prüfungsdatum, **Backup Export/Import**, Reset |

## Nutzen

`index.html` im Browser öffnen – fertig (Fonts kommen von Google Fonts; offline werden Systemschriften genutzt).

## Auf GitHub Pages

```bash
cd lernbegleiter-wald
git init && git add . && git commit -m "Lernbegleiter Wald"
git branch -M main
git remote add origin https://github.com/<DEIN-NAME>/lernbegleiter-wald.git
git push -u origin main
```
Dann **Settings → Pages → Branch `main` / root**. App liegt unter `https://<DEIN-NAME>.github.io/lernbegleiter-wald/` – auf dem Handy zum Startbildschirm hinzufügen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Phone-Frame, Statusbar, Tab-Bar-Container |
| `styles.css` | Wald-Theme (Tannengrün/Lindgrün/Gold, Instrument Serif + Hanken Grotesk) |
| `data.js` | HF + Cluster a–x, Termine, Phasen, **Start-Karten** |
| `sr.js` | SM-2-Engine (geteilt mit der Schwester-App) |
| `app.js` | Alle Screens, State, Swipe/Tastatur, Export/Import |

> Schwester-App: die nüchterne Tab-Variante liegt unter `../lernbegleiter/`. Beide teilen `sr.js` + `data.js`, nutzen aber **getrennte** localStorage-Schlüssel.
