/* ============================================================
   Spaced-Repetition-Engine – SM-2 (wie in Anki, eigene Umsetzung)
   Bewertungsskala (Buttons): 0 Nochmal · 3 Schwer · 4 Gut · 5 Leicht
   ============================================================ */

const SR = {
  // Heute als YYYY-MM-DD (lokal)
  heute() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return SR.toISO(d);
  },

  toISO(d) {
    const tz = d.getTimezoneOffset() * 60000;
    return new Date(d - tz).toISOString().slice(0, 10);
  },

  addTage(isoDatum, tage) {
    const d = new Date(isoDatum + "T00:00:00");
    d.setDate(d.getDate() + tage);
    return SR.toISO(d);
  },

  // Differenz in Tagen (b - a)
  tageDiff(a, b) {
    const da = new Date(a + "T00:00:00");
    const db = new Date(b + "T00:00:00");
    return Math.round((db - da) / 86400000);
  },

  // Neue Karte: Startwerte
  initKarte() {
    return { ease: 2.5, intervall: 0, wiederholungen: 0, faellig: SR.heute() };
  },

  // Ist Karte heute (oder überfällig) fällig?
  istFaellig(karte) {
    return SR.tageDiff(karte.faellig, SR.heute()) >= 0;
  },

  // Reifegrad
  reifegrad(karte) {
    if (karte.wiederholungen === 0) return "neu";
    if (karte.intervall >= 21) return "reif";
    return "lernen";
  },

  /* SM-2 Update.
     q: 0..5. Liefert NEUE SR-Felder (mutiert nicht). */
  bewerte(karte, q) {
    let { ease, intervall, wiederholungen } = karte;

    if (q < 3) {
      // Fehler → zurück auf Anfang, morgen wieder
      wiederholungen = 0;
      intervall = 1;
    } else {
      if (wiederholungen === 0) intervall = 1;
      else if (wiederholungen === 1) intervall = 6;
      else intervall = Math.round(intervall * ease);
      wiederholungen += 1;
    }

    // Ease-Faktor anpassen (SM-2-Formel)
    ease = ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    if (ease < 1.3) ease = 1.3;

    return {
      ease: Math.round(ease * 100) / 100,
      intervall,
      wiederholungen,
      faellig: SR.addTage(SR.heute(), intervall)
    };
  }
};
