/* ============================================================
   Lernbegleiter – Seed-Daten (Meisterprüfung Tischler)
   Grundlage: Lehr- & Lernfahrplan Ti–TZ–WO–III–25 + Teil 8
   Diese Datei enthält NUR statische Stammdaten (kein Lernfortschritt).
   Fortschritt/Karten liegen in localStorage (siehe app.js).
   ============================================================ */

const SEED = {
  // ---- Handlungsfelder mit offiziellen Qualifikations-Clustern (a–x) ----
  handlungsfelder: [
    {
      id: "HF1",
      name: "Gestaltung, Konstruktion & Fertigungstechnik",
      farbe: "#c0392b",
      kalt: "~15 Monate kalt am Prüfungstag – höchste Wiederholungspriorität",
      cluster: [
        { id: "a", text: "Konzeptionelle/funktionale Lösungen, Werkstoffe, Oberfläche, statische Berechnungen" },
        { id: "b", text: "Stil-/Kunstgeschichte, Formensprache" },
        { id: "c", text: "Skizzen, Entwurfs- & Konstruktionszeichnungen" },
        { id: "d", text: "Möbel/Inneneinrichtung/Ergonomie, Fertigungstechniken" },
        { id: "e", text: "Konstruktion Bauelemente, Wand-/Deckenverkleidung, Bauphysik" }
      ]
    },
    {
      id: "HF2",
      name: "Montage & Instandhaltung",
      farbe: "#27ae60",
      kalt: "frisch ab Jan 2027 – in kurzer Zeit festigen",
      cluster: [
        { id: "a", text: "Ablaufpläne Montage, Werkzeuge/Maschinen" },
        { id: "b", text: "Transport, Baustelleneinrichtung, Sicherheit, Abfall" },
        { id: "c", text: "Zwischen- & Endkontrollen" },
        { id: "d", text: "Koordination mit Auftraggeber & Gewerken" },
        { id: "e", text: "Montagetechniken zuordnen/begründen" },
        { id: "f", text: "Wärme-, Feuchte-, Schall-, Rauch-, Brand-, Strahlenschutz (Normen!)" },
        { id: "g", text: "Schließ- & Schutzsysteme" }
      ]
    },
    {
      id: "HF3",
      name: "Auftragsabwicklung",
      farbe: "#2980b9",
      kalt: "~4 Monate kalt – moderate Wiederholung",
      cluster: [
        { id: "a", text: "Auftragsbeschaffung" },
        { id: "b", text: "Angebot & Angebotskalkulation" },
        { id: "c", text: "Arbeitsplanung/-organisation, Schnittstellen" },
        { id: "d", text: "Recht/Normen/Haftung" },
        { id: "e", text: "Material-/Maschineneinsatz" },
        { id: "f", text: "Fertigungszeichnungen & Ablaufpläne" },
        { id: "g", text: "Unteraufträge" },
        { id: "h", text: "Konstruktions-/Verfahrens-/Oberflächentechnik, Beschläge" },
        { id: "i", text: "Mengen/Zeiten, Vor- & Nachkalkulation" },
        { id: "j", text: "Kennzeichnung, Verpackung, Lagerung, Transport" }
      ]
    },
    {
      id: "HF4",
      name: "Betriebsführung & Betriebsorganisation",
      farbe: "#e67e22",
      kalt: "~10 Monate kalt – regelmäßige Auffrischung",
      cluster: [
        { id: "a", text: "Betriebliche Kosten, BWL-Zusammenhänge" },
        { id: "b", text: "Kostenstruktur, Kennzahlen" },
        { id: "c", text: "Marketing, Kundenkonzepte, Präsentation" },
        { id: "d", text: "Qualitätsmanagement" },
        { id: "e", text: "Personalwirtschaft/-führung" },
        { id: "f", text: "Arbeits-, Gesundheits- & Umweltschutz, Gefahrenpotenziale" },
        { id: "g", text: "Betriebs-/Lagerausstattung, Logistik" },
        { id: "h", text: "Kooperationen" }
      ]
    }
  ],

  // ---- Kartentypen ----
  kartentypen: ["Begriff", "Formel", "Skizzen-Prompt", "Berechnung"],

  // ---- Fixtermine (Countdown) ----
  termine: [
    { datum: "2027-05-19", label: "Zusatzkurs HF 1", typ: "kurs" },
    { datum: "2027-05-20", label: "Zusatzkurs HF 2", typ: "kurs" },
    { datum: "2027-05-21", label: "Zusatzkurs HF 3", typ: "kurs" },
    { datum: "2027-05-22", label: "Zusatzkurs HF 4", typ: "kurs" },
    { datum: "2027-05-27", label: "Schriftliche Prüfung HF 1 & HF 3", typ: "pruefung" },
    { datum: "2027-05-28", label: "Schriftliche Prüfung HF 2 & HF 4", typ: "pruefung" },
    { datum: "2027-06-01", label: "Projektpräsentation (bis 04.06.)", typ: "praesentation" },
    { datum: "2027-06-14", label: "Teil I – Situationsaufgabe (bis 17.06.)", typ: "pruefung" },
    { datum: "2027-08-25", label: "Abgabe & Bewertung Meisterstück (bis 28.08.)", typ: "abgabe" },
    { datum: "2027-09-06", label: "Fachgespräch (bis 09.09.)", typ: "pruefung" },
    { datum: "2027-09-11", label: "Gestalterpreis", typ: "sonstiges" }
  ],

  // ---- Phasenplan ----
  phasen: [
    { von: "2026-06-20", bis: "2026-07-25", name: "Phase 1 · HF 4 abschließen + HF 1 anstoßen",
      fokus: "HF4-Karten sichern (fast 1 Jahr nicht unterrichtet) · HF-1-Block 1 EDV/digitale Fertigung · Berechnungen üben · Treppenbau nachbereiten" },
    { von: "2026-07-26", bis: "2026-08-23", name: "Sommerpause",
      fokus: "Kein neuer Stoff. 2–3× lockere Karten-Durchsicht (HF1 EDV + HF4). Optional: Meisterprojekt-Ideen sammeln." },
    { von: "2026-08-24", bis: "2027-01-24", name: "Phase 2 · HF 3 begleiten",
      fokus: "HF-3-Karten am Raster a–j · HF-1-Blöcke 2+3 (Werkstoffe/Oberfläche, Konstruktion) · HF-4-Pflege monatlich · Meisterprojekt vorantreiben" },
    { von: "2027-01-25", bis: "2027-04-30", name: "Phase 3 · HF 2 begleiten + Werkstattpraxis",
      fokus: "HF-2-Karten am Raster a–g · HF-1-Block 4 (Innenausbau/Projektion) · HF-3 2× komplett auffrischen · Werkstatt = Generalprobe Teil I · Projekt finalisieren bis 23./24.04." },
    { von: "2027-05-01", bis: "2027-05-26", name: "Phase 4 · Intensiv-Wiederholung aller 4 HF",
      fokus: "01.–08.05. HF1+HF4 intensiv · 09.–18.05. HF3+HF2 · Übungsaufgaben unter Prüfungszeit · 23.–26.05. Feinschliff. Erst alle >50, dann Bestnote." },
    { von: "2027-05-27", bis: "2027-05-28", name: "Phase 5 · Schriftliche Prüfungen (Teil II)",
      fokus: "27.05. HF1+HF3 · 28.05. HF2+HF4. Abends nicht nachsitzen – schlafen." },
    { von: "2027-06-01", bis: "2027-06-30", name: "Phase 6 · Projektpräsentation + Teil I",
      fokus: "MPA-Grobkonzept-Genehmigung (Modell, Skizzen, MEHO-Nachweise) · Situationsaufgabe testet ANDERES Gebiet – breit üben." },
    { von: "2027-07-01", bis: "2027-09-30", name: "Phase 7 · Meisterstück + Fachgespräch",
      fokus: "18-Tage-Block (~4 Wochen Freistellung!) · 4 DIN-A4-Mappen + Nachkalkulation · Fotodoku laufend · Fachgespräch: Entscheidungen begründen." }
  ],

  // ---- Wochenrhythmus ----
  wochenrhythmus: {
    unterrichtswoche: [
      "Mo–Mi: fällige Karten (20–30 Min.)",
      "Do: Unterricht vorbereiten / Fragen sammeln",
      "Fr/Sa: Unterricht + abends kurz Stichpunkte sichern",
      "So: Nachbereitung beginnen (Stufe A)"
    ],
    selbstlernwoche: [
      "Mo–Mi: Hauptblock 1 – aktuelles HF aufbereiten (45–60 Min.)",
      "Do: Hauptblock 2 – HF-1-Wiederholungsblock (45–60 Min.)",
      "Fr/Sa: 1 Übungsaufgabe (Skizze/Berechnung/Fall)",
      "So: fällige Karten + Vorwochen-Mix"
    ]
  },

  // ---- Triage-Pfad (Grundsatz 5) ----
  triage: [
    "1. Heute fällige Karten HF 1 – nie streichen.",
    "2. Heute fällige Karten HF 2–4.",
    "3. Eine Übungsaufgabe (Skizze / Rechnung / Fall).",
    "4. Neue Aufbereitung (Stufe A) – darf eine Woche rutschen.",
    "⚠ Harte Regel: Lieber gar keine neuen Karten anlegen als die fällige Wiederholung ausfallen lassen."
  ],

  // ---- Nacharbeit-Checkliste (Stufe A, Grundsatz 1) ----
  nacharbeitSchritte: [
    "Mitschrift durchgehen und Kernpunkte markieren",
    "1–2 Seiten Kurzübersicht zum Wochenende erstellen",
    "Neue Karten anlegen (max. 10–15), getaggt mit HF + Cluster",
    "Skizzen/Berechnungen identifizieren → auf Papier üben (nicht nur Karte!)",
    "Offene Fragen für nächsten Unterricht notieren"
  ],

  // ---- Start-Karten (nur beim ersten Öffnen geladen, frei löschbar) ----
  startkarten: [
    { hf: "HF1", cluster: "a", typ: "Begriff", vs: "Was beschreibt das EVA-Prinzip in der Datenverarbeitung?",
      rs: "Eingabe – Verarbeitung – Ausgabe: das Grundschema jeder Datenverarbeitung (engl. IPO)." },
    { hf: "HF1", cluster: "c", typ: "Skizzen-Prompt", vs: "Skizziere vier Eckverbindungen für den Korpusbau.",
      rs: "z. B. offene Zinkung, halbverdeckte Zinkung, Gehrung mit Feder, Dübelverbindung. (Auf Papier ausführen!)" },
    { hf: "HF1", cluster: "a", typ: "Begriff", vs: "Wofür steht das Holzartenkürzel „EI“ nach DIN 4076?",
      rs: "Eiche (Quercus). Beispiele: BU = Buche, AH = Ahorn, KI = Kiefer, FI = Fichte." },
    { hf: "HF1", cluster: "c", typ: "Berechnung", vs: "Berechne die Bogenlänge eines Viertelkreises mit r = 40 cm.",
      rs: "b = (2·π·r)/4 = (2·π·40)/4 ≈ 62,8 cm. (Rechenweg auf Papier!)" },
    { hf: "HF2", cluster: "f", typ: "Begriff", vs: "Welche Schutzziele fasst der bauliche Brandschutz bei Türen zusammen?",
      rs: "Verhinderung von Brand-/Rauchausbreitung über definierte Zeit (z. B. T30/T90, RS = Rauchschutz) – Schutz von Flucht- und Rettungswegen." },
    { hf: "HF3", cluster: "b", typ: "Begriff", vs: "Was ist der Unterschied zwischen Vor- und Nachkalkulation?",
      rs: "Vorkalkulation = Preisermittlung VOR dem Auftrag (Angebot). Nachkalkulation = Soll-Ist-Vergleich NACH der Fertigung; liefert die VK-NK-Differenz." },
    { hf: "HF3", cluster: "d", typ: "Begriff", vs: "Wofür steht die VOB und woraus besteht sie?",
      rs: "Vergabe- und Vertragsordnung für Bauleistungen; Teile A (Vergabe), B (Vertrag) und C (techn. Vertragsbedingungen, ATV)." },
    { hf: "HF4", cluster: "f", typ: "Begriff", vs: "Was regelt die GefStoffV im Tischlerbetrieb (Kerngedanke)?",
      rs: "Schutz vor Gefahrstoffen: Substitutionsprüfung, Gefährdungsbeurteilung, Schutzmaßnahmen-Rangfolge (STOP), Betriebsanweisung & Unterweisung." }
  ]
};
