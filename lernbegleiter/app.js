/* ============================================================
   Lernbegleiter – App-Logik (Vanilla JS, localStorage)
   ============================================================ */

const LS_KEY = "lernbegleiter_v1";

/* ---------- State ---------- */
let state = lade();

function leererState() {
  return {
    karten: [],        // {id, hf, cluster, typ, vs, rs, sr:{...}}
    historie: [],      // {karteId, datum, q}
    aufgaben: [],      // {id, hf, typ, erledigt, dauerMin, notiz, datum}
    ampeln: {},        // "HF1:a" -> 0|1|2  (rot|gelb|grün)
    nacharbeit: [],    // {id, datum, thema, schritte:[bool], erinnerung}
    letzteBeruehrung: {} // "HF1" -> "YYYY-MM-DD"
  };
}

function lade() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return leererState();
    return Object.assign(leererState(), JSON.parse(raw));
  } catch (e) {
    console.warn("Konnte State nicht laden:", e);
    return leererState();
  }
}

function speichern() {
  localStorage.setItem(LS_KEY, JSON.stringify(state));
}

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

function hfById(id) { return SEED.handlungsfelder.find(h => h.id === id); }

function badge(hfId) {
  const h = hfById(hfId);
  return `<span class="hf-badge" style="background:${h.farbe}">${hfId}</span>`;
}

function beruehrt(hfId) {
  state.letzteBeruehrung[hfId] = SR.heute();
}

/* ---------- Navigation ---------- */
const views = {
  heute: renderHeute,
  lernen: renderLernen,
  fortschritt: renderFortschritt,
  zeitplan: renderZeitplan,
  karten: renderKarten,
  nacharbeit: renderNacharbeit,
  daten: renderDaten
};

document.getElementById("nav").addEventListener("click", e => {
  const btn = e.target.closest("button[data-view]");
  if (!btn) return;
  document.querySelectorAll("nav button").forEach(b => b.classList.remove("aktiv"));
  document.querySelectorAll(".view").forEach(v => v.classList.remove("aktiv"));
  btn.classList.add("aktiv");
  document.getElementById("view-" + btn.dataset.view).classList.add("aktiv");
  views[btn.dataset.view]();
});

function go(view) {
  document.querySelector(`nav button[data-view="${view}"]`).click();
}

/* ---------- Helfer: fällige Karten ---------- */
function faelligeKarten(hfId) {
  return state.karten.filter(k => SR.istFaellig(k.sr) && (!hfId || k.hf === hfId));
}

/* ============================================================
   VIEW: HEUTE
   ============================================================ */
function renderHeute() {
  const el = document.getElementById("view-heute");
  const heute = SR.heute();

  // nächster Fixtermin
  const naechste = SEED.termine
    .filter(t => SR.tageDiff(heute, t.datum) >= 0)
    .sort((a, b) => a.datum.localeCompare(b.datum));
  const naechster = naechste[0];

  // aktive Phase
  const phase = SEED.phasen.find(p => heute >= p.von && heute <= p.bis);

  // fällige Karten pro HF (Triage-Reihenfolge: HF1 zuerst)
  const reihenfolge = ["HF1", "HF2", "HF3", "HF4"];
  const faelligProHf = reihenfolge.map(id => ({ id, n: faelligeKarten(id).length }));
  const gesamtFaellig = faelligProHf.reduce((s, x) => s + x.n, 0);

  let html = "";

  // Countdown-Highlight
  if (naechster) {
    const tage = SR.tageDiff(heute, naechster.datum);
    html += `<div class="card" style="border-left:4px solid var(--red)">
      <div class="lern-meta">Nächster Fixtermin</div>
      <div style="font-size:15px;font-weight:600">${naechster.label}</div>
      <div class="cd-tage" style="margin-top:6px">noch ${tage} Tage <small>(${fmtDatum(naechster.datum)})</small></div>
    </div>`;
  }

  if (phase) {
    html += `<div class="card">
      <div class="lern-meta">Aktuelle Phase</div>
      <div class="phase-name">${phase.name}</div>
      <div class="phase-datum">${fmtDatum(phase.von)} – ${fmtDatum(phase.bis)}</div>
      <div class="phase-fokus">${phase.fokus}</div>
    </div>`;
  }

  // Heute fällig
  html += `<div class="card">
    <h2 style="margin-top:0">Heute fällig: ${gesamtFaellig} Karten</h2>`;
  if (gesamtFaellig === 0) {
    html += `<p class="hint">Nichts fällig. ${state.karten.length === 0 ? 'Lege unter „Karten“ deine ersten Karten an.' : 'Gut gemacht – frei für eine Übungsaufgabe (Stufe C).'}</p>`;
  } else {
    html += `<div class="statbar">`;
    faelligProHf.forEach(x => {
      if (x.n > 0) html += `<div class="stat">${badge(x.id)} <b>${x.n}</b></div>`;
    });
    html += `</div>
      <button class="btn" onclick="go('lernen')">Lernen starten →</button>`;
  }
  html += `</div>`;

  // Triage-Pfad
  html += `<div class="card">
    <h2 style="margin-top:0">Triage bei Zeitnot (Grundsatz 5)</h2>
    <ul class="liste">${SEED.triage.map(t => `<li>${t}</li>`).join("")}</ul>
  </div>`;

  // Wochenrhythmus
  html += `<div class="card">
    <h2 style="margin-top:0">Wochenrhythmus</h2>
    <h3>Unterrichtswoche</h3>
    <ul class="liste">${SEED.wochenrhythmus.unterrichtswoche.map(x => `<li>${x}</li>`).join("")}</ul>
    <h3>Selbstlernwoche</h3>
    <ul class="liste">${SEED.wochenrhythmus.selbstlernwoche.map(x => `<li>${x}</li>`).join("")}</ul>
  </div>`;

  el.innerHTML = html;
}

/* ============================================================
   VIEW: LERNEN (SR-Session)
   ============================================================ */
let lernSession = null;

function renderLernen() {
  const el = document.getElementById("view-lernen");

  // Session starten / fortsetzen
  if (!lernSession || lernSession.fertig) {
    const faellig = faelligeKarten().sort((a, b) => {
      // HF1 zuerst, dann älteste Fälligkeit
      if (a.hf !== b.hf) {
        const o = { HF1: 0, HF2: 1, HF3: 2, HF4: 3 };
        return o[a.hf] - o[b.hf];
      }
      return a.sr.faellig.localeCompare(b.sr.faellig);
    });
    if (faellig.length === 0) {
      el.innerHTML = `<div class="card leer">Keine fälligen Karten. 🎉<br><br>
        <button class="btn sek" onclick="go('karten')">Karten anlegen</button></div>`;
      return;
    }
    lernSession = { queue: faellig.map(k => k.id), index: 0, aufgedeckt: false, fertig: false, gelernt: 0 };
  }

  const karteId = lernSession.queue[lernSession.index];
  const karte = state.karten.find(k => k.id === karteId);
  if (!karte) { lernSession.fertig = true; renderLernen(); return; }

  const h = hfById(karte.hf);
  const rest = lernSession.queue.length - lernSession.index;

  let html = `<div class="card lern-box">
    <div class="lern-meta">${badge(karte.hf)} Cluster ${karte.cluster} · ${karte.typ} · noch ${rest} fällig</div>
    <div class="lern-front">${escapeHtml(karte.vs)}</div>`;

  if (!lernSession.aufgedeckt) {
    html += `<button class="btn" onclick="aufdecken()">Antwort zeigen</button>`;
    if (karte.typ === "Skizzen-Prompt" || karte.typ === "Berechnung") {
      html += `<p class="hint">⚠ ${karte.typ}: erst auf Papier ausführen, dann aufdecken!</p>`;
    }
  } else {
    html += `<div class="lern-back">${escapeHtml(karte.rs)}</div>
      <div class="bewerten">
        <button class="b0" onclick="bewerten(0)">Nochmal<small>&lt;1 Tag</small></button>
        <button class="b3" onclick="bewerten(3)">Schwer<small>kurz</small></button>
        <button class="b4" onclick="bewerten(4)">Gut<small>normal</small></button>
        <button class="b5" onclick="bewerten(5)">Leicht<small>lang</small></button>
      </div>`;
  }
  html += `</div>`;

  el.innerHTML = html;
}

function aufdecken() { lernSession.aufgedeckt = true; renderLernen(); }

function bewerten(q) {
  const karteId = lernSession.queue[lernSession.index];
  const karte = state.karten.find(k => k.id === karteId);
  karte.sr = SR.bewerte(karte.sr, q);
  state.historie.push({ karteId, datum: SR.heute(), q });
  beruehrt(karte.hf);
  lernSession.gelernt++;

  // bei "Nochmal" Karte ans Ende der Session hängen
  if (q < 3) lernSession.queue.push(karteId);

  lernSession.index++;
  lernSession.aufgedeckt = false;
  if (lernSession.index >= lernSession.queue.length) lernSession.fertig = true;

  speichern();

  if (lernSession.fertig) {
    document.getElementById("view-lernen").innerHTML =
      `<div class="card leer">Session fertig – ${lernSession.gelernt} Wiederholungen. 👏<br><br>
       <button class="btn" onclick="lernSession=null;renderLernen()">Weiter, falls noch fällig</button></div>`;
    return;
  }
  renderLernen();
}

/* ============================================================
   VIEW: FORTSCHRITT
   ============================================================ */
function renderFortschritt() {
  const el = document.getElementById("view-fortschritt");
  const heute = SR.heute();
  let html = "";

  SEED.handlungsfelder.forEach(h => {
    const karten = state.karten.filter(k => k.hf === h.id);
    const neu = karten.filter(k => SR.reifegrad(k.sr) === "neu").length;
    const lernen = karten.filter(k => SR.reifegrad(k.sr) === "lernen").length;
    const reif = karten.filter(k => SR.reifegrad(k.sr) === "reif").length;
    const aufg = state.aufgaben.filter(a => a.hf === h.id && a.erledigt).length;

    // Ampel-Anteil grün
    const gruen = h.cluster.filter(c => state.ampeln[h.id + ":" + c.id] === 2).length;
    const anteil = Math.round((gruen / h.cluster.length) * 100);

    // Abkühl-Anzeige
    const lb = state.letzteBeruehrung[h.id];
    const tageKalt = lb ? SR.tageDiff(lb, heute) : null;
    const warnSchwelle = (h.id === "HF1" || h.id === "HF4") ? 7 : 14;
    const kaltWarn = tageKalt !== null && tageKalt >= warnSchwelle;

    html += `<div class="card">
      <div style="display:flex;align-items:center;gap:8px">
        ${badge(h.id)} <strong>${h.name}</strong>
      </div>
      <div class="hint">${h.kalt}</div>
      <div class="statbar">
        <div class="stat"><b>${anteil}%</b>🟢 Cluster</div>
        <div class="stat"><b>${reif}</b>reif</div>
        <div class="stat"><b>${lernen}</b>im Lernen</div>
        <div class="stat"><b>${neu}</b>neu</div>
        <div class="stat"><b>${aufg}</b>Aufgaben ⏱</div>
      </div>`;
    if (tageKalt !== null) {
      html += `<div class="${kaltWarn ? 'kalt-warn' : 'hint'}">${kaltWarn ? '⚠ ' : ''}Zuletzt berührt vor ${tageKalt} Tag(en)${kaltWarn ? ' – auffrischen!' : ''}</div>`;
    }

    // Cluster-Liste mit Ampel (klickbar)
    h.cluster.forEach(c => {
      const key = h.id + ":" + c.id;
      const amp = state.ampeln[key] ?? 0;
      const sym = ["🔴", "🟡", "🟢"][amp];
      const nKarten = karten.filter(k => k.cluster === c.id).length;
      html += `<div class="cluster-row">
        <span class="ampel" onclick="ampelKlick('${key}')">${sym}</span>
        <span class="cluster-id">${c.id}</span>
        <span class="cluster-text">${c.text}</span>
        <span class="cluster-cards">${nKarten} K.</span>
      </div>`;
    });
    html += `</div>`;
  });

  html += `<p class="hint">🔴 nicht angefasst · 🟡 gelesen, nicht frei abrufbar · 🟢 frei erklären/skizzieren/rechnen. Tippe auf die Ampel zum Umschalten.</p>`;
  el.innerHTML = html;
}

function ampelKlick(key) {
  const cur = state.ampeln[key] ?? 0;
  state.ampeln[key] = (cur + 1) % 3;
  speichern();
  renderFortschritt();
}

/* ============================================================
   VIEW: ZEITPLAN
   ============================================================ */
function renderZeitplan() {
  const el = document.getElementById("view-zeitplan");
  const heute = SR.heute();
  let html = `<div class="card"><h2 style="margin-top:0">Countdown</h2><div class="countdown-grid">`;

  SEED.termine.forEach(t => {
    const tage = SR.tageDiff(heute, t.datum);
    if (tage < 0) return;
    html += `<div class="cd-row ${t.typ}">
      <span>${t.label}<br><small style="color:var(--text-dim)">${fmtDatum(t.datum)}</small></span>
      <span class="cd-tage">${tage}<small> Tage</small></span>
    </div>`;
  });
  html += `</div></div>`;

  // Phasen
  html += `<div class="card"><h2 style="margin-top:0">Phasenplan</h2>`;
  SEED.phasen.forEach(p => {
    const jetzt = heute >= p.von && heute <= p.bis;
    html += `<div class="phase ${jetzt ? 'jetzt' : ''}">
      <div class="phase-name">${p.name}</div>
      <div class="phase-datum">${fmtDatum(p.von)} – ${fmtDatum(p.bis)}</div>
      <div class="phase-fokus">${p.fokus}</div>
    </div>`;
  });
  html += `</div>`;

  el.innerHTML = html;
}

/* ============================================================
   VIEW: KARTEN (Verwaltung)
   ============================================================ */
let kartenFilter = { hf: "", suche: "" };

function renderKarten() {
  const el = document.getElementById("view-karten");
  const hfOpts = SEED.handlungsfelder.map(h => `<option value="${h.id}">${h.id} – ${h.name}</option>`).join("");

  let html = `<div class="card">
    <h2 style="margin-top:0">Neue Karte</h2>
    <div class="zeile">
      <div><label class="feld">Handlungsfeld</label>
        <select id="nk-hf" onchange="clusterOpts()">${hfOpts}</select></div>
      <div><label class="feld">Cluster (a–x)</label>
        <select id="nk-cluster"></select></div>
    </div>
    <label class="feld">Kartentyp</label>
    <select id="nk-typ">${SEED.kartentypen.map(t => `<option>${t}</option>`).join("")}</select>
    <label class="feld">Vorderseite (Frage / Auftrag)</label>
    <textarea id="nk-vs" placeholder="z. B. Nenne vier Eckverbindungen / Was ist das EVA-Prinzip?"></textarea>
    <label class="feld">Rückseite (Antwort / Lösung)</label>
    <textarea id="nk-rs" placeholder="Antwort, Formel oder Skizzen-Stichpunkte"></textarea>
    <div style="margin-top:10px"><button class="btn" onclick="karteSpeichern()">Karte anlegen</button></div>
    <p class="hint">Drosselung: max. ~10–15 neue Karten/Tag. Skizzen/Berechnungen auf Papier ausführen.</p>
  </div>`;

  // Filter + Liste
  html += `<div class="card">
    <h2 style="margin-top:0">Kartenstapel (${state.karten.length})</h2>
    <div class="zeile">
      <select id="filter-hf" onchange="setFilter()">
        <option value="">Alle HF</option>${hfOpts}
      </select>
      <input id="filter-suche" placeholder="Suche…" oninput="setFilter()" value="${escapeHtml(kartenFilter.suche)}">
    </div>
    <div id="karten-liste" style="margin-top:10px"></div>
  </div>`;

  el.innerHTML = html;
  clusterOpts();
  if (kartenFilter.hf) document.getElementById("filter-hf").value = kartenFilter.hf;
  renderKartenListe();
}

function clusterOpts() {
  const hf = document.getElementById("nk-hf").value;
  const h = hfById(hf);
  document.getElementById("nk-cluster").innerHTML =
    h.cluster.map(c => `<option value="${c.id}">${c.id} – ${c.text.slice(0, 40)}</option>`).join("");
}

function setFilter() {
  kartenFilter.hf = document.getElementById("filter-hf").value;
  kartenFilter.suche = document.getElementById("filter-suche").value.toLowerCase();
  renderKartenListe();
}

function renderKartenListe() {
  const cont = document.getElementById("karten-liste");
  let liste = state.karten.slice().reverse();
  if (kartenFilter.hf) liste = liste.filter(k => k.hf === kartenFilter.hf);
  if (kartenFilter.suche) liste = liste.filter(k =>
    (k.vs + " " + k.rs).toLowerCase().includes(kartenFilter.suche));

  if (liste.length === 0) {
    cont.innerHTML = `<p class="leer">Keine Karten.</p>`;
    return;
  }
  cont.innerHTML = liste.map(k => {
    const reif = SR.reifegrad(k.sr);
    const faellig = SR.istFaellig(k.sr) ? "heute fällig" : "fällig " + fmtDatum(k.sr.faellig);
    return `<div class="k-item">
      <span class="k-del" onclick="karteLoeschen('${k.id}')">✕ löschen</span>
      <div class="k-vs">${badge(k.hf)} <span class="cluster-id">${k.cluster}</span> ${escapeHtml(k.vs)}</div>
      <div class="k-meta">${k.typ} · ${reif} · ${faellig} · Ease ${k.sr.ease}</div>
    </div>`;
  }).join("");
}

function karteSpeichern() {
  const vs = document.getElementById("nk-vs").value.trim();
  const rs = document.getElementById("nk-rs").value.trim();
  if (!vs || !rs) { alert("Vorder- und Rückseite ausfüllen."); return; }
  state.karten.push({
    id: uid(),
    hf: document.getElementById("nk-hf").value,
    cluster: document.getElementById("nk-cluster").value,
    typ: document.getElementById("nk-typ").value,
    vs, rs,
    sr: SR.initKarte()
  });
  speichern();
  document.getElementById("nk-vs").value = "";
  document.getElementById("nk-rs").value = "";
  renderKartenListe();
  document.getElementById("nk-vs").focus();
}

function karteLoeschen(id) {
  if (!confirm("Karte löschen?")) return;
  state.karten = state.karten.filter(k => k.id !== id);
  speichern();
  renderKartenListe();
}

/* ============================================================
   VIEW: NACHARBEIT (Stufe A + Übungsaufgaben)
   ============================================================ */
function renderNacharbeit() {
  const el = document.getElementById("view-nacharbeit");
  const hfOpts = SEED.handlungsfelder.map(h => `<option value="${h.id}">${h.id}</option>`).join("");

  let html = `<div class="card">
    <h2 style="margin-top:0">Neue Nacharbeit (Stufe A)</h2>
    <p class="hint">Innerhalb von 3 Tagen nach dem Unterricht. ${SEED.nacharbeitSchritte.length} Schritte.</p>
    <label class="feld">Thema / Unterrichtswochenende</label>
    <input id="na-thema" placeholder="z. B. Furnierlehrgang 07.11.">
    <div style="margin-top:10px"><button class="btn" onclick="nacharbeitAnlegen()">Anlegen</button></div>
  </div>`;

  // offene Nacharbeiten
  const offen = state.nacharbeit.filter(n => n.schritte.some(s => !s));
  html += `<div class="card"><h2 style="margin-top:0">Offene Nacharbeit (${offen.length})</h2>`;
  if (offen.length === 0) html += `<p class="hint">Nichts offen. 👍</p>`;
  offen.forEach(n => {
    const tage = SR.tageDiff(n.datum, SR.heute());
    const ueberfaellig = tage > 3;
    html += `<div class="k-item">
      <div class="k-vs">${escapeHtml(n.thema)} ${ueberfaellig ? '<span style="color:var(--red)">⚠ überfällig</span>' : ''}</div>
      <div class="k-meta">angelegt ${fmtDatum(n.datum)} · ${tage} Tag(e) her</div>`;
    SEED.nacharbeitSchritte.forEach((s, i) => {
      html += `<div style="margin-top:4px"><label style="font-size:13px;cursor:pointer">
        <input type="checkbox" style="width:auto;margin-right:6px" ${n.schritte[i] ? "checked" : ""}
          onchange="naSchritt('${n.id}',${i},this.checked)"> ${s}</label></div>`;
    });
    html += `</div>`;
  });
  html += `</div>`;

  // Übungsaufgaben unter Zeit (Stufe C)
  html += `<div class="card">
    <h2 style="margin-top:0">Übungsaufgabe unter Zeit (Stufe C)</h2>
    <p class="hint">Ziel: ≥ 2 vollständige je HF unter Prüfungszeit (Endspurt-Checkliste).</p>
    <div class="zeile">
      <div><label class="feld">HF</label><select id="au-hf">${hfOpts}</select></div>
      <div><label class="feld">Typ</label><select id="au-typ">
        <option>Fall/Anwendung</option><option>Skizze</option><option>Berechnung</option><option>Komplettaufgabe</option>
      </select></div>
      <div><label class="feld">Dauer (Min.)</label><input id="au-dauer" type="number" value="60"></div>
    </div>
    <label class="feld">Notiz (was geübt?)</label>
    <input id="au-notiz" placeholder="z. B. Bogenlänge Fußleiste, Fr. 65">
    <div style="margin-top:10px"><button class="btn" onclick="aufgabeAnlegen()">Als erledigt eintragen</button></div>
  </div>`;

  // Aufgaben-Zähler pro HF
  html += `<div class="card"><h2 style="margin-top:0">Geübte Aufgaben pro HF</h2><div class="statbar">`;
  SEED.handlungsfelder.forEach(h => {
    const n = state.aufgaben.filter(a => a.hf === h.id && a.erledigt).length;
    html += `<div class="stat">${badge(h.id)} <b>${n}</b>${n >= 2 ? " ✅" : ""}</div>`;
  });
  html += `</div></div>`;

  el.innerHTML = html;
}

function nacharbeitAnlegen() {
  const thema = document.getElementById("na-thema").value.trim();
  if (!thema) return;
  state.nacharbeit.push({
    id: uid(), datum: SR.heute(), thema,
    schritte: SEED.nacharbeitSchritte.map(() => false)
  });
  speichern();
  renderNacharbeit();
}

function naSchritt(id, i, val) {
  const n = state.nacharbeit.find(x => x.id === id);
  n.schritte[i] = val;
  speichern();
  renderNacharbeit();
}

function aufgabeAnlegen() {
  const hf = document.getElementById("au-hf").value;
  state.aufgaben.push({
    id: uid(), hf,
    typ: document.getElementById("au-typ").value,
    dauerMin: parseInt(document.getElementById("au-dauer").value) || 0,
    notiz: document.getElementById("au-notiz").value.trim(),
    erledigt: true, datum: SR.heute()
  });
  beruehrt(hf);
  speichern();
  renderNacharbeit();
}

/* ============================================================
   VIEW: DATEN (Export/Import/Reset)
   ============================================================ */
function renderDaten() {
  const el = document.getElementById("view-daten");
  el.innerHTML = `<div class="card">
    <h2 style="margin-top:0">Datensicherung</h2>
    <p class="hint">Alles liegt nur in diesem Browser (localStorage). Für Backup oder Gerätewechsel exportieren.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
      <button class="btn" onclick="exportJson()">⬇ Export JSON</button>
      <button class="btn sek" onclick="document.getElementById('imp').click()">⬆ Import JSON</button>
      <input id="imp" type="file" accept=".json" style="display:none" onchange="importJson(event)">
    </div>
  </div>
  <div class="card">
    <h2 style="margin-top:0">Statistik</h2>
    <div class="statbar">
      <div class="stat"><b>${state.karten.length}</b>Karten</div>
      <div class="stat"><b>${state.historie.length}</b>Wiederholungen</div>
      <div class="stat"><b>${state.aufgaben.length}</b>Aufgaben</div>
    </div>
  </div>
  <div class="card">
    <h2 style="margin-top:0">Zurücksetzen</h2>
    <button class="btn gefahr" onclick="resetAll()">Alle Daten löschen</button>
  </div>`;
}

function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "lernbegleiter-backup-" + SR.heute() + ".json";
  a.click();
}

function importJson(ev) {
  const file = ev.target.files[0];
  if (!file) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      state = Object.assign(leererState(), JSON.parse(r.result));
      speichern();
      alert("Import erfolgreich.");
      renderDaten();
    } catch (e) { alert("Ungültige Datei."); }
  };
  r.readAsText(file);
}

function resetAll() {
  if (!confirm("Wirklich ALLE Karten und Fortschritte löschen?")) return;
  state = leererState();
  speichern();
  renderDaten();
}

/* ---------- Utils ---------- */
function fmtDatum(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}.${m}.${y}`;
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------- Start ---------- */
renderHeute();
