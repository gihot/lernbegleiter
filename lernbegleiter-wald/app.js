/* ============================================================
   Lernbegleiter „Wald" – App-Logik
   Wald-Design (eigener Entwurf) + echte SM-2-Engine (sr.js) + Daten (data.js)
   ============================================================ */

const LS = "lernbegleiter_wald";

/* ---------- State ---------- */
function leererState() {
  return {
    karten: [], historie: [], aufgaben: [], ampeln: {},
    nacharbeit: [], letzteBeruehrung: {},
    settings: { name: "", ort: "", tagesziel: 15, erinnerungen: true },
    streak: { count: 0, lastDay: null },
    lernzeitMin: 0,
    onboardingDone: false
  };
}
let state = laden();
function laden() {
  try {
    const raw = localStorage.getItem(LS);
    if (!raw) { const s = leererState(); seed(s); return s; }
    return Object.assign(leererState(), JSON.parse(raw));
  } catch (e) { const s = leererState(); seed(s); return s; }
}
function seed(s) {
  (SEED.startkarten || []).forEach(k =>
    s.karten.push({ id: uid(), hf: k.hf, cluster: k.cluster, typ: k.typ, vs: k.vs, rs: k.rs, sr: SR.initKarte() }));
}
function save() { localStorage.setItem(LS, JSON.stringify(state)); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

/* ---------- Engine-Helfer ---------- */
const HF_ORDER = ["HF1", "HF2", "HF3", "HF4"];
function hfById(id) { return SEED.handlungsfelder.find(h => h.id === id); }
function hfKurz(id) { return ({ HF1: "Gestaltung", HF2: "Montage", HF3: "Auftrag", HF4: "Betrieb" })[id]; }
function dueCards(hf) { return state.karten.filter(k => SR.istFaellig(k.sr) && (!hf || k.hf === hf)); }
function gruenAnteil(hf) {
  const h = hfById(hf); if (!h) return 0;
  const g = h.cluster.filter(c => state.ampeln[hf + ":" + c.id] === 2).length;
  return Math.round(g / h.cluster.length * 100);
}
function pruefungsreife() {
  let tot = 0, g = 0;
  SEED.handlungsfelder.forEach(h => { tot += h.cluster.length; g += h.cluster.filter(c => state.ampeln[h.id + ":" + c.id] === 2).length; });
  return tot ? Math.round(g / tot * 100) : 0;
}
function naechstePruefung() {
  const h = SR.heute();
  return SEED.termine.filter(t => t.typ === "pruefung" && SR.tageDiff(h, t.datum) >= 0)
    .sort((a, b) => a.datum.localeCompare(b.datum))[0];
}
function beruehrt(hf) { state.letzteBeruehrung[hf] = SR.heute(); }
function streakUpdate() {
  const h = SR.heute(), st = state.streak;
  if (st.lastDay === h) return;
  st.count = (st.lastDay && SR.tageDiff(st.lastDay, h) === 1) ? st.count + 1 : 1;
  st.lastDay = h;
}

/* ---------- Datums-Format ---------- */
const WT = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
const MON = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
function heuteLang() { const d = new Date(); return `${WT[d.getDay()]}, ${d.getDate()}. ${MON[d.getMonth()]}`; }
function fmt(iso) { const [y, m, d] = iso.split("-"); return `${+d}. ${MON[+m - 1].slice(0, 3)} ${y}`; }
function gruss() { const h = new Date().getHours(); return h < 11 ? "Guten Morgen." : h < 18 ? "Guten Tag." : "Guten Abend."; }
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

/* ---------- Navigation / Render ---------- */
let view = state.onboardingDone ? "heute" : "onboarding";
let ob = 0;
let session = null;

const content = document.getElementById("content");
const tabbarEl = document.getElementById("tabbar");

function go(v) { view = v; render(); content.scrollTop = 0; }

function render() {
  const r = ({
    onboarding: vOnboarding, heute: vHeute, lernen: vLernen, karten: vKarten,
    ergebnis: vErgebnis, pfad: vPfad, kalender: vKalender, profil: vProfil,
    verwalten: vVerwalten, nacharbeit: vNacharbeit
  })[view];
  content.innerHTML = `<div class="view">${r()}</div>`;
  renderTabbar();
  if (view === "karten") bindSwipe();
}

function renderTabbar() {
  const hide = ["onboarding", "karten", "ergebnis"].includes(view);
  if (hide) { tabbarEl.className = "tabbar hidden"; tabbarEl.innerHTML = ""; return; }
  tabbarEl.className = "tabbar";
  const tab = (v, label, path) => {
    const active = (view === v) || (v === "profil" && ["kalender", "verwalten", "nacharbeit"].includes(view));
    const col = active ? "#7ec458" : "#4a6040";
    return `<div class="tab ${active ? "active" : ""}" onclick="go('${v}')">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${path}</svg>
      <span>${label}</span></div>`;
  };
  tabbarEl.innerHTML =
    tab("heute", "Heute", '<path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline>') +
    tab("lernen", "Lernen", '<path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"></path><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"></path>') +
    tab("pfad", "Pfad", '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>') +
    tab("profil", "Profil", '<path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>');
}

/* ============================================================
   ONBOARDING
   ============================================================ */
function vOnboarding() {
  if (ob === 0) {
    return `<div class="ob fade">
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:32px;">
        <div class="ob-logo">${treeSvg(54)}</div>
        <div class="h-serif" style="font-size:36px;text-align:center;margin-bottom:10px;" >Lernbegleiter</div>
        <div style="font-size:15px;color:var(--dim);text-align:center;line-height:1.55;margin-bottom:50px;">Dein Weg zur<br>Meisterprüfung Tischler</div>
        <button class="btn" style="width:auto;padding:17px 52px;" onclick="obNext()">Starten</button>
      </div>
      <div class="ob-foot">${state.settings.name ? esc(state.settings.name) + (state.settings.ort ? " · " + esc(state.settings.ort) : "") : "Meisterlehrgang Ti–TZ–WO–III–25"}</div>
    </div>`;
  }
  // step 1 – Überblick
  const p = naechstePruefung();
  const tage = p ? SR.tageDiff(SR.heute(), p.datum) : 0;
  const themen = SEED.handlungsfelder.map(h => {
    const pct = gruenAnteil(h.id);
    return `<div class="setrow"><span class="s-k">${h.id} · ${esc(hfKurz(h.id))}</span>
      <div style="display:flex;align-items:center;gap:9px;"><div class="bar" style="width:56px"><i style="width:${Math.max(pct,4)}%"></i></div></div></div>`;
  }).join("");
  return `<div class="scroll fade">
    <div class="h-serif title-md" style="margin-bottom:5px;">Alles bereit.</div>
    <div style="font-size:14px;color:var(--dim);margin-bottom:28px;">Dein Lernplan wartet auf dich.</div>
    <div class="card">
      <div class="kicker" style="margin-bottom:5px;">Nächste Prüfung</div>
      <div class="h-serif" style="font-size:22px;margin-bottom:3px;">${p ? fmt(p.datum) : "–"}</div>
      <div style="font-size:13px;color:var(--gold);font-weight:600;">in ${tage} Tagen · ${p ? esc(p.label) : ""}</div>
    </div>
    <div class="kicker">Handlungsfelder &amp; Stand</div>
    ${themen}
    <button class="btn" style="margin-top:24px;" onclick="obDone()">Los geht's</button>
  </div>`;
}
function obNext() { ob = 1; render(); }
function obDone() { state.onboardingDone = true; save(); go("heute"); }

/* ============================================================
   HEUTE
   ============================================================ */
function vHeute() {
  const due = dueCards();
  const top = HF_ORDER.map(id => ({ id, n: dueCards(id).length })).sort((a, b) => b.n - a.n)[0];
  const p = naechstePruefung();
  const tageP = p ? SR.tageDiff(SR.heute(), p.datum) : "–";
  const reife = pruefungsreife();
  const plan = top.n > 0 ? hfById(top.id) : null;

  let html = `<div class="scroll">
    <div class="eyebrow">${heuteLang()}</div>
    <div class="h-serif title-lg" style="margin-bottom:26px;">${gruss()}</div>`;

  if (plan) {
    const total = state.karten.filter(k => k.hf === top.id).length;
    const done = total - top.n;
    const pct = total ? Math.round(done / total * 100) : 0;
    html += `<div class="card">
      <div class="kicker" style="margin-bottom:5px;">Heute auf dem Plan</div>
      <div class="h-serif" style="font-size:26px;margin-bottom:3px;">${esc(plan.name)}</div>
      <div style="font-size:13px;color:var(--mid);margin-bottom:15px;">${top.n} fällig · ~${Math.max(1,Math.round(top.n*0.7))} Min</div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="barline"><span>${done} von ${total} im Griff</span><span>${pct}%</span></div>
    </div>
    <div class="cta" onclick="startSession()">
      <div><small>WEITER LERNEN</small><b>${due.length} Karten fällig</b></div>
      <span class="arrow">→</span>
    </div>`;
  } else {
    html += `<div class="card" style="text-align:center;">
      <div class="leaf" style="font-size:40px;">🌿</div>
      <div class="h-serif" style="font-size:22px;">Alles wiederholt!</div>
      <div style="font-size:13px;color:var(--dim);margin-top:4px;">Heute nichts fällig. Zeit für eine Übungsaufgabe auf Papier (Stufe C).</div>
    </div>`;
  }

  html += `<div class="stripe">
    <div><div class="stat-num" style="color:var(--gold)">${tageP}</div><div class="stat-lbl">Bis Prüfung</div></div>
    <div class="sep"></div>
    <div><div class="stat-num" style="color:var(--green)">${state.streak.count}</div><div class="stat-lbl">Tage Streak</div></div>
    <div class="sep"></div>
    <div><div class="stat-num">${due.length}</div><div class="stat-lbl">Fällig</div></div>
  </div>`;

  // due per HF tiles (max 2 mit Fälligem, sonst alle)
  const tiles = HF_ORDER.map(id => ({ id, n: dueCards(id).length })).filter(x => x.n > 0).slice(0, 2);
  if (tiles.length) {
    html += `<div class="kicker">Fällige Wiederholungen</div><div class="tiles">`;
    tiles.forEach((x, i) => {
      const col = i === 0 ? "var(--green)" : "var(--gold)";
      html += `<div class="tile" onclick="startSession('${x.id}')">
        <div class="t-top" style="color:${col}">${x.id} · ${esc(hfKurz(x.id))}</div>
        <div class="t-num">${x.n}</div><div class="t-sub">Karten fällig</div></div>`;
    });
    html += `</div>`;
  }
  html += `<div class="card tap" style="margin-top:14px;text-align:center;padding:14px;" onclick="go('pfad')">
    <span style="color:var(--dim);font-size:13px;">Prüfungsreife</span>
    <span style="color:var(--green);font-weight:700;margin-left:8px;">${reife}%</span></div>`;
  html += `</div>`;
  return html;
}

/* ============================================================
   LERNEN (Themenliste)
   ============================================================ */
function vLernen() {
  let rows = SEED.handlungsfelder.map(h => {
    const tot = state.karten.filter(k => k.hf === h.id).length;
    const due = dueCards(h.id).length;
    const pct = gruenAnteil(h.id);
    const pill = due > 0 ? `<span class="pill">${due} fällig</span>` : `<span class="pill green">✓</span>`;
    return `<div class="row" onclick="${due > 0 ? `startSession('${h.id}')` : `go('verwalten')`}">
      <div class="r-head">
        <div><div class="r-name">${h.id} · ${esc(h.name)}</div>
        <div class="r-sub">${tot} Karten · ${due} fällig</div></div>${pill}</div>
      <div class="bar"><i style="width:${Math.max(pct,3)}%"></i></div>
      <div class="barline"><span>${pct}% Cluster gemeistert</span><span>${h.cluster.length} Cluster</span></div>
    </div>`;
  }).join("");

  return `<div class="scroll">
    <div class="h-serif title-md" style="margin-bottom:4px;">Lernen</div>
    <div style="font-size:13px;color:var(--dim);margin-bottom:22px;">Alle vier Handlungsfelder</div>
    ${rows}
    <div class="btn-stack" style="margin-top:6px;">
      <button class="btn ghost" onclick="go('verwalten')">＋ Karten verwalten</button>
      <button class="btn ghost" onclick="go('nacharbeit')">📝 Nacharbeit &amp; Übungen</button>
    </div>
  </div>`;
}

/* ============================================================
   KARTEN (SR-Session)
   ============================================================ */
function startSession(hf) {
  let due = dueCards(hf);
  if (due.length === 0) {
    // nichts fällig → neue/jüngste Karten zum Üben (begrenzt durch Tagesziel)
    due = state.karten.filter(k => !hf || k.hf === hf).slice(0, state.settings.tagesziel || 10);
  }
  due.sort((a, b) => {
    if (a.hf !== b.hf) return HF_ORDER.indexOf(a.hf) - HF_ORDER.indexOf(b.hf);
    return a.sr.faellig.localeCompare(b.sr.faellig);
  });
  if (due.length === 0) { go("verwalten"); return; }
  session = { queue: due.map(k => k.id), idx: 0, flipped: false, swipe: 0, answers: [], hf, start: Date.now() };
  go("karten");
}

function vKarten() {
  if (!session) { go("heute"); return ""; }
  const k = state.karten.find(c => c.id === session.queue[session.idx]);
  if (!k) { finishSession(); return ""; }
  const h = hfById(k.hf);
  const total = session.queue.length, pos = session.idx + 1;
  const dx = session.swipe;
  const rot = Math.max(-12, Math.min(12, dx / 14));
  const lOp = dx < -20 ? Math.min(1, -dx / 90) : 0;
  const rOp = dx > 20 ? Math.min(1, dx / 90) : 0;
  const front = !session.flipped;

  const tagWarn = (k.typ === "Skizzen-Prompt" || k.typ === "Berechnung");

  return `<div class="scroll" style="padding-bottom:18px;">
    <div class="subhead">
      <span class="back" onclick="abortSession()">‹</span>
      <div><div style="font-weight:700;font-size:15px;">${k.hf} · ${esc(hfKurz(k.hf))}</div>
      <div style="font-size:12px;color:var(--dim);">Cluster ${k.cluster} · Karte ${pos}/${total}</div></div>
    </div>
    <div class="bar" style="margin-bottom:14px;"><i style="width:${Math.round(pos/total*100)}%"></i></div>

    <div class="cardwrap">
      <div id="wald-card" class="flash" style="transform:translateX(${dx}px) rotate(${rot}deg);" onclick="flip()">
        <span class="swipe-badge l" style="opacity:${lOp}">NOCHMAL</span>
        <span class="swipe-badge r" style="opacity:${rOp}">LEICHT</span>
        <span class="f-tag" style="color:${h.farbe};">${k.typ}</span>
        <div class="f-kick">${front ? "Frage" : "Antwort"}</div>
        <div class="f-body ${front ? "serif" : ""}">${esc(front ? k.vs : k.rs)}</div>
        <div class="f-hint">${front
          ? (tagWarn ? "⚠ erst auf Papier lösen · dann tippen" : "tippen zum Aufdecken · wischen zum Bewerten")
          : "wischen oder Taste wählen"}</div>
      </div>
    </div>

    ${session.flipped ? `
    <div class="rate">
      <button class="r1" onclick="rate(0)">Nochmal<small>&lt;1 Tag</small></button>
      <button class="r2" onclick="rate(3)">Schwer<small>kurz</small></button>
      <button class="r3" onclick="rate(4)">Gut<small>normal</small></button>
      <button class="r4" onclick="rate(5)">Leicht<small>lang</small></button>
    </div>` : `
    <div class="swipefoot"><span>← Nochmal</span><span>Aufdecken</span><span>Leicht →</span></div>`}
  </div>`;
}

function flip() { session.flipped = !session.flipped; session.swipe = 0; render(); bindSwipe(); }

function rate(q) {
  const k = state.karten.find(c => c.id === session.queue[session.idx]);
  k.sr = SR.bewerte(k.sr, q);
  state.historie.push({ karteId: k.id, datum: SR.heute(), q });
  beruehrt(k.hf);
  streakUpdate();
  session.answers.push(q);
  if (q < 3) session.queue.push(k.id); // Lapse: erneut in dieser Session
  session.idx++;
  session.flipped = false; session.swipe = 0;
  save();
  if (session.idx >= session.queue.length) finishSession();
  else { render(); bindSwipe(); }
}

function finishSession() {
  state.lernzeitMin += Math.max(1, Math.round((Date.now() - session.start) / 60000));
  save();
  go("ergebnis");
}
function abortSession() { session = null; go("lernen"); }

/* Swipe/Drag/Keyboard (nachgebaut aus dem Prototyp) */
let _sx = null, _drag = false, _moved = false;
function bindSwipe() {
  const card = document.getElementById("wald-card");
  if (!card) return;
  const onStart = x => { _sx = x; _drag = true; _moved = false; };
  const onMove = x => { if (!_drag) return; const d = x - _sx; if (Math.abs(d) > 8) _moved = true; session.swipe = d; updateCardTransform(); };
  const onEnd = x => {
    if (!_drag) return; _drag = false; const d = x - _sx; _sx = null;
    if (Math.abs(d) > 80 && session.flipped) { rate(d > 0 ? 5 : 0); return; }
    if (Math.abs(d) > 80 && !session.flipped) { session.flipped = true; session.swipe = 0; render(); bindSwipe(); return; }
    if (!_moved) { flip(); return; }
    session.swipe = 0; updateCardTransform();
  };
  card.addEventListener("touchstart", e => onStart(e.touches[0].clientX), { passive: true });
  card.addEventListener("touchmove", e => onMove(e.touches[0].clientX), { passive: true });
  card.addEventListener("touchend", e => onEnd(e.changedTouches[0].clientX));
  card.addEventListener("mousedown", e => onStart(e.clientX));
  window.addEventListener("mousemove", _mm);
  window.addEventListener("mouseup", _mu);
}
function _mm(e) { if (_drag) { const d = e.clientX - _sx; if (Math.abs(d) > 8) _moved = true; session.swipe = d; updateCardTransform(); } }
function _mu(e) {
  if (!_drag) return; _drag = false; const d = e.clientX - _sx; _sx = null;
  if (Math.abs(d) > 80 && session && session.flipped) { rate(d > 0 ? 5 : 0); return; }
  if (Math.abs(d) > 80 && session && !session.flipped) { session.flipped = true; session.swipe = 0; render(); bindSwipe(); return; }
  if (!_moved) { if (session) flip(); return; }
  if (session) { session.swipe = 0; updateCardTransform(); }
}
function updateCardTransform() {
  const card = document.getElementById("wald-card"); if (!card || !session) return;
  const dx = session.swipe, rot = Math.max(-12, Math.min(12, dx / 14));
  card.style.transform = `translateX(${dx}px) rotate(${rot}deg)`;
  const l = card.querySelector(".swipe-badge.l"), r = card.querySelector(".swipe-badge.r");
  if (l) l.style.opacity = dx < -20 ? Math.min(1, -dx / 90) : 0;
  if (r) r.style.opacity = dx > 20 ? Math.min(1, dx / 90) : 0;
}
document.addEventListener("keydown", e => {
  if (view !== "karten" || !session) return;
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); return; }
  if (!session.flipped) return;
  if (e.key === "1" || e.key === "ArrowLeft") rate(0);
  else if (e.key === "2") rate(3);
  else if (e.key === "3") rate(4);
  else if (e.key === "4" || e.key === "ArrowRight") rate(5);
});

/* ============================================================
   ERGEBNIS
   ============================================================ */
function vErgebnis() {
  const a = session ? session.answers : [];
  const cnt = { 0: 0, 3: 0, 4: 0, 5: 0 };
  a.forEach(q => cnt[q]++);
  const richtig = a.filter(q => q >= 3).length;
  const pct = a.length ? Math.round(richtig / a.length * 100) : 0;
  const xp = a.reduce((s, q) => s + ({ 0: 5, 3: 8, 4: 10, 5: 12 })[q], 0);
  const minutes = session ? Math.max(1, Math.round((Date.now() - session.start) / 60000)) : 0;
  const hfLabel = session && session.hf ? `${session.hf} · ${hfKurz(session.hf)}` : "Alle Felder";
  const max = Math.max(1, ...Object.values(cnt));
  const bar = (q, col) => `<div style="background:${col};height:${Math.round(cnt[q]/max*100)}%"></div>`;

  return `<div class="center-col fade">
    <div class="leaf">🌿</div>
    <div class="h-serif" style="font-size:30px;">Block geschafft!</div>
    <div style="font-size:14px;color:var(--dim);margin-top:4px;">${esc(hfLabel)}</div>
    <div class="xp">+ ${xp} XP</div>
    <div class="res-stats">
      <div><div class="stat-num">${a.length}</div><div class="stat-lbl">Karten</div></div>
      <div><div class="stat-num" style="color:var(--green)">${pct}%</div><div class="stat-lbl">Sicher</div></div>
      <div><div class="stat-num" style="color:var(--gold)">${minutes}</div><div class="stat-lbl">Min</div></div>
    </div>
    <div class="histo">
      <div class="kicker" style="margin-bottom:0;">Bewertungen</div>
      <div class="h-row">${bar(0,"#d98880")}${bar(3,"var(--gold)")}${bar(4,"var(--green-dk)")}${bar(5,"var(--green)")}</div>
      <div class="h-lbl"><span>${cnt[0]}× Noch.</span><span>${cnt[3]}× Schwer</span><span>${cnt[4]}× Gut</span><span>${cnt[5]}× Leicht</span></div>
    </div>
    <div class="btn-stack">
      <button class="btn" onclick="go('pfad')">Zum Pfad →</button>
      <button class="btn ghost" onclick="continueSession()">Weiter lernen</button>
    </div>
  </div>`;
}
function continueSession() { const hf = session ? session.hf : null; session = null; startSession(hf); }

/* ============================================================
   PFAD (Fortschritt + Gamification)
   ============================================================ */
function vPfad() {
  const reife = pruefungsreife();
  const C = 2 * Math.PI * 32, dash = C * reife / 100;
  const p = naechstePruefung();
  const tageP = p ? SR.tageDiff(SR.heute(), p.datum) : "–";

  // Meilensteine (aus echten Terminen): vergangene Phase-Starts als done
  const heute = SR.heute();
  const mile = [
    { t: "🎓 Prüfung", d: p ? fmt(p.datum) : "–", st: "future" },
    { t: "Intensiv-Phase", d: "ab 01.05.2027", st: heute >= "2027-05-01" ? "done" : "future" },
    { t: "Du bist hier", d: `${reife}% Prüfungsreife`, st: "here" },
    { t: "Projekt steht", d: "bis 24.04.2027", st: heute >= "2027-04-24" ? "done" : "future" },
    { t: "Lehrgang-Start", d: "29.08.2025", st: "done" }
  ];
  const tl = mile.map(m => `<div class="tl ${m.st === "done" ? "done" : m.st === "here" ? "here" : ""}">
    <div class="dot">${m.st === "done" ? "✓" : m.st === "here" ? "" : ""}</div>
    <div class="tl-t">${m.t}</div><div class="tl-s">${m.d}</div></div>`).join("");

  const chips = SEED.handlungsfelder.map(h => {
    const pct = gruenAnteil(h.id);
    return `<div class="chip" onclick="clusterSheet('${h.id}')">
      <span>${h.id} · ${esc(hfKurz(h.id))}</span><span class="c-pct">${pct}%</span></div>`;
  }).join("");

  return `<div class="scroll">
    <div class="h-serif title-md" style="margin-bottom:4px;">Aufstieg zum Meister</div>
    <div style="font-size:13px;color:var(--dim);margin-bottom:18px;">noch ${100 - reife}% bis zum Gipfel · Prüfung in ${tageP} Tagen</div>

    <div class="ring-wrap">
      <svg width="76" height="76" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r="32" fill="none" stroke="#162018" stroke-width="8"></circle>
        <circle cx="38" cy="38" r="32" fill="none" stroke="#7ec458" stroke-width="8" stroke-linecap="round"
          stroke-dasharray="${dash.toFixed(1)} ${(C-dash).toFixed(1)}" transform="rotate(-90 38 38)"></circle>
        <text x="38" y="44" text-anchor="middle" font-family="Instrument Serif,serif" font-size="18" fill="#d8f0cc">${reife}%</text>
      </svg>
      <div class="r-meta"><div>Prüfungsreife</div><div class="small">${reife >= 60 ? "gut im Plan" : "dranbleiben"}</div>
      <div class="up">${state.streak.count} Tage Streak 🔥</div></div>
    </div>

    <div class="timeline">${tl}</div>

    <div class="kicker" style="margin-top:8px;">Handlungsfelder · tippen für Cluster</div>
    <div class="chips">${chips}</div>
  </div>`;
}

/* Cluster-Sheet (Ampeln a–x setzen) */
let sheetHf = null;
function clusterSheet(hf) { sheetHf = hf; go("clusters"); }
function vClusters() {
  const h = hfById(sheetHf);
  const rows = h.cluster.map(c => {
    const key = sheetHf + ":" + c.id;
    const amp = state.ampeln[key] ?? 0;
    const sym = ["🔴", "🟡", "🟢"][amp];
    const n = state.karten.filter(k => k.hf === sheetHf && k.cluster === c.id).length;
    return `<div class="setrow" onclick="ampel('${key}')">
      <div style="display:flex;gap:10px;align-items:flex-start;flex:1;">
        <span style="font-size:18px;">${sym}</span>
        <div><div class="s-k" style="font-size:13px;"><b>${c.id})</b> ${esc(c.text)}</div>
        <div style="font-size:11px;color:var(--dim);margin-top:2px;">${n} Karten</div></div>
      </div></div>`;
  }).join("");
  return `<div class="scroll">
    <div class="subhead"><span class="back" onclick="go('pfad')">‹</span>
      <div><div style="font-weight:700;">${h.id} · ${esc(h.name)}</div>
      <div style="font-size:12px;color:var(--dim);">${gruenAnteil(sheetHf)}% gemeistert</div></div></div>
    ${rows}
    <div class="hint">🔴 nicht angefasst · 🟡 gelesen, nicht frei abrufbar · 🟢 frei erklären/skizzieren/rechnen. Tippen zum Umschalten.</div>
  </div>`;
}
function ampel(key) { state.ampeln[key] = ((state.ampeln[key] ?? 0) + 1) % 3; save(); render(); }

/* ============================================================
   KALENDER
   ============================================================ */
function vKalender() {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const first = new Date(y, m, 1);
  let startDow = (first.getDay() + 6) % 7; // Mo=0
  const days = new Date(y, m + 1, 0).getDate();
  const iso = d => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const todayIso = SR.heute();
  const eventDays = new Set(SEED.termine.filter(t => t.datum.startsWith(`${y}-${String(m + 1).padStart(2, "0")}`)).map(t => +t.datum.slice(8, 10)));
  const studied = new Set(state.historie.filter(x => x.datum.startsWith(`${y}-${String(m + 1).padStart(2, "0")}`)).map(x => +x.datum.slice(8, 10)));

  let cells = "";
  for (let i = 0; i < startDow; i++) cells += `<div class="day muted"></div>`;
  for (let d = 1; d <= days; d++) {
    let cls = "day", extra = "";
    if (iso(d) === todayIso) cls += " today";
    else if (eventDays.has(d)) cls += " event";
    else if (studied.has(d)) extra = `style="box-shadow:inset 0 -3px 0 -1px var(--green)"`;
    cells += `<div class="${cls}" ${extra}>${d}</div>`;
  }

  // kommende Meilensteine
  const mile = SEED.termine.filter(t => SR.tageDiff(todayIso, t.datum) >= 0)
    .sort((a, b) => a.datum.localeCompare(b.datum)).slice(0, 5).map(t => {
      const tg = SR.tageDiff(todayIso, t.datum);
      return `<div class="milestone"><div><div style="font-weight:600;font-size:14px;">${esc(t.label)}</div>
      <div style="font-size:12px;color:var(--dim);text-transform:capitalize;">${t.typ}</div></div>
      <div class="m-r"><div class="m-date">${fmt(t.datum)}</div><div class="m-rel">in ${tg} Tagen</div></div></div>`;
    }).join("");

  return `<div class="scroll">
    <div class="subhead"><span class="back" onclick="go('profil')">‹</span>
      <div style="font-weight:700;font-size:16px;">Prüfungsplan</div></div>
    <div class="h-serif" style="font-size:22px;margin-bottom:6px;">${MON[m]} ${y}</div>
    <div class="cal-grid">
      ${["Mo","Di","Mi","Do","Fr","Sa","So"].map(d => `<div class="dow">${d}</div>`).join("")}
      ${cells}
    </div>
    <div class="legend">
      <span><i style="background:var(--green)"></i>Gelernt</span>
      <span><i style="background:var(--green)"></i>Heute</span>
      <span><i style="box-shadow:inset 0 0 0 1.5px var(--gold)"></i>Termin</span>
    </div>
    <div class="kicker" style="margin-top:22px;">Nächste Meilensteine</div>
    ${mile}
  </div>`;
}

/* ============================================================
   PROFIL
   ============================================================ */
function vProfil() {
  const s = state.settings;
  const p = naechstePruefung();
  const reviews = state.historie.length;
  const stunden = (state.lernzeitMin / 60).toFixed(state.lernzeitMin >= 600 ? 0 : 1);
  return `<div class="scroll">
    <div class="profile-head" onclick="editProfil()" style="cursor:pointer;">
      <div class="avatar">${esc((s.name[0] || "?").toUpperCase())}</div>
      <div style="flex:1;"><div style="font-weight:700;font-size:18px;">${esc(s.name || "Name eintragen")}</div>
      <div style="font-size:13px;color:var(--dim);">${esc(s.ort || "Betrieb / Innung")}</div></div>
      <span style="color:var(--dim);font-size:13px;">✎</span>
    </div>
    <div class="stripe">
      <div><div class="stat-num" style="color:var(--green)">${state.streak.count}</div><div class="stat-lbl">Streak</div></div>
      <div class="sep"></div>
      <div><div class="stat-num">${reviews}</div><div class="stat-lbl">Wdh.</div></div>
      <div class="sep"></div>
      <div><div class="stat-num" style="color:var(--gold)">${stunden}h</div><div class="stat-lbl">Lernzeit</div></div>
    </div>

    <div class="kicker">Einstellungen</div>
    <div class="setrow"><span class="s-k">Prüfungsdatum</span><span class="s-v">${p ? fmt(p.datum) : "–"}</span></div>
    <div class="setrow"><span class="s-k">Tagesziel (neue Karten)</span>
      <div class="stepper"><span class="op" onclick="ziel(-5)">−</span><b>${s.tagesziel}</b><span class="op" onclick="ziel(5)">＋</span></div></div>
    <div class="setrow"><span class="s-k">Erinnerungen</span>
      <div class="toggle ${s.erinnerungen ? "on" : ""}" onclick="toggleErinnerung()"><i></i></div></div>

    <div class="kicker" style="margin-top:18px;">Plan &amp; Inhalte</div>
    <div class="link-row" onclick="go('kalender')"><span>📅 Prüfungsplan ansehen</span><span style="color:var(--dim)">›</span></div>
    <div class="link-row" onclick="go('verwalten')"><span>🗂️ Karten verwalten</span><span style="color:var(--dim)">›</span></div>
    <div class="link-row" onclick="go('nacharbeit')"><span>📝 Nacharbeit &amp; Übungen</span><span style="color:var(--dim)">›</span></div>

    <div class="kicker" style="margin-top:18px;">Daten</div>
    <div class="link-row" onclick="exportJson()"><span>⬇ Backup exportieren (JSON)</span><span style="color:var(--dim)">›</span></div>
    <div class="link-row" onclick="document.getElementById('imp').click()"><span>⬆ Backup importieren</span><span style="color:var(--dim)">›</span></div>
    <input id="imp" type="file" accept=".json" style="display:none" onchange="importJson(event)">
    <div class="link-row" onclick="resetAll()" style="border-color:#5c2b2e;"><span style="color:#d98880">🗑️ Alle Daten löschen</span><span style="color:#d98880">›</span></div>

    <div class="muted-foot">Lernbegleiter „Wald" v1.0 · Meisterprüfung Tischler<br>lokal gespeichert · offline nutzbar</div>
  </div>`;
}
function editProfil() {
  const name = prompt("Dein Name:", state.settings.name || "");
  if (name === null) return;
  const ort = prompt("Betrieb / Innung / Ort:", state.settings.ort || "");
  state.settings.name = name.trim();
  if (ort !== null) state.settings.ort = ort.trim();
  save(); render();
}
function ziel(d) { state.settings.tagesziel = Math.max(5, Math.min(50, state.settings.tagesziel + d)); save(); render(); }
function toggleErinnerung() { state.settings.erinnerungen = !state.settings.erinnerungen; save(); render(); }

/* ============================================================
   KARTEN VERWALTEN
   ============================================================ */
let vfFilter = "";
function vVerwalten() {
  const hfOpts = SEED.handlungsfelder.map(h => `<option value="${h.id}">${h.id} – ${esc(h.name)}</option>`).join("");
  let liste = state.karten.slice().reverse();
  if (vfFilter) liste = liste.filter(k => k.hf === vfFilter);
  const items = liste.length ? liste.map(k => {
    const reif = SR.reifegrad(k.sr);
    const f = SR.istFaellig(k.sr) ? "heute fällig" : "fällig " + fmt(k.sr.faellig);
    return `<div class="kitem"><span class="k-x" onclick="delKarte('${k.id}')">✕</span>
      <div class="k-q">${k.hf} · ${k.cluster} · ${esc(k.vs)}</div>
      <div class="k-m">${k.typ} · ${reif} · ${f}</div></div>`;
  }).join("") : `<div class="empty">Keine Karten.</div>`;

  return `<div class="scroll">
    <div class="subhead"><span class="back" onclick="go('lernen')">‹</span>
      <div style="font-weight:700;font-size:16px;">Karten verwalten</div></div>

    <div class="card" style="padding:16px;">
      <label class="feld">Neue Karte</label>
      <div class="two">
        <select id="nk-hf" onchange="clusOpts()">${hfOpts}</select>
        <select id="nk-cl"></select>
      </div>
      <label class="feld">Typ</label>
      <select id="nk-typ">${SEED.kartentypen.map(t => `<option>${t}</option>`).join("")}</select>
      <label class="feld">Vorderseite</label>
      <textarea id="nk-vs" placeholder="Frage / Auftrag"></textarea>
      <label class="feld">Rückseite</label>
      <textarea id="nk-rs" placeholder="Antwort / Lösung"></textarea>
      <button class="btn sm" style="width:100%;margin-top:12px;" onclick="addKarte()">Karte anlegen</button>
      <div class="hint">Tagesziel/Drosselung: ~${state.settings.tagesziel} neue Karten pro Tag. Skizzen &amp; Berechnungen gehören auf Papier.</div>
    </div>

    <div class="kicker">Stapel (${state.karten.length})</div>
    <select onchange="setVf(this.value)" style="margin-bottom:10px;">
      <option value="">Alle Handlungsfelder</option>${hfOpts}
    </select>
    ${items}
  </div>`;
}
function clusOpts() {
  const h = hfById(document.getElementById("nk-hf").value);
  document.getElementById("nk-cl").innerHTML = h.cluster.map(c => `<option value="${c.id}">${c.id} – ${esc(c.text.slice(0, 32))}</option>`).join("");
}
function setVf(v) { vfFilter = v; render(); }
function addKarte() {
  const vs = document.getElementById("nk-vs").value.trim();
  const rs = document.getElementById("nk-rs").value.trim();
  if (!vs || !rs) { alert("Vorder- und Rückseite ausfüllen."); return; }
  state.karten.push({ id: uid(), hf: document.getElementById("nk-hf").value, cluster: document.getElementById("nk-cl").value,
    typ: document.getElementById("nk-typ").value, vs, rs, sr: SR.initKarte() });
  save(); render();
}
function delKarte(id) { if (!confirm("Karte löschen?")) return; state.karten = state.karten.filter(k => k.id !== id); save(); render(); }

/* ============================================================
   NACHARBEIT + ÜBUNGSAUFGABEN
   ============================================================ */
function vNacharbeit() {
  const hfOpts = SEED.handlungsfelder.map(h => `<option value="${h.id}">${h.id}</option>`).join("");
  const offen = state.nacharbeit.filter(n => n.schritte.some(s => !s));
  const offenHtml = offen.length ? offen.map(n => {
    const tg = SR.tageDiff(n.datum, SR.heute());
    const warn = tg > 3;
    return `<div class="kitem"><div class="k-q">${esc(n.thema)} ${warn ? '<span style="color:#d98880">⚠ überfällig</span>' : ""}</div>
      <div class="k-m">angelegt ${fmt(n.datum)} · vor ${tg} Tag(en)</div>
      ${SEED.nacharbeitSchritte.map((s, i) => `<label class="check"><input type="checkbox" ${n.schritte[i] ? "checked" : ""} onchange="naStep('${n.id}',${i},this.checked)"> ${s}</label>`).join("")}
    </div>`;
  }).join("") : `<div class="hint">Nichts offen. 👍</div>`;

  const zaehler = SEED.handlungsfelder.map(h => {
    const n = state.aufgaben.filter(a => a.hf === h.id).length;
    return `<div class="tile" style="cursor:default;"><div class="t-top" style="color:var(--green)">${h.id}</div>
      <div class="t-num">${n}</div><div class="t-sub">${n >= 2 ? "✓ Ziel" : "Aufgaben"}</div></div>`;
  }).join("");

  return `<div class="scroll">
    <div class="subhead"><span class="back" onclick="go('lernen')">‹</span>
      <div style="font-weight:700;font-size:16px;">Nacharbeit &amp; Übungen</div></div>

    <div class="card" style="padding:16px;">
      <label class="feld">Neue Nacharbeit (Stufe A)</label>
      <input id="na-thema" placeholder="z. B. Furnierlehrgang 07.11.">
      <button class="btn sm" style="width:100%;margin-top:12px;" onclick="naAdd()">Anlegen</button>
      <div class="hint">Innerhalb von 3 Tagen nach dem Unterricht abarbeiten.</div>
    </div>

    <div class="kicker">Offene Nacharbeit (${offen.length})</div>
    ${offenHtml}

    <div class="card" style="padding:16px;margin-top:14px;">
      <label class="feld">Übungsaufgabe unter Zeit (Stufe C)</label>
      <div class="two">
        <select id="au-hf">${hfOpts}</select>
        <select id="au-typ"><option>Fall</option><option>Skizze</option><option>Berechnung</option><option>Komplett</option></select>
      </div>
      <label class="feld">Notiz</label>
      <input id="au-notiz" placeholder="z. B. Bogenlänge Fußleiste">
      <button class="btn sm" style="width:100%;margin-top:12px;" onclick="auAdd()">Als erledigt eintragen</button>
      <div class="hint">Ziel: ≥ 2 vollständige Aufgaben je HF (Endspurt-Checkliste).</div>
    </div>
    <div class="kicker">Geübte Aufgaben</div>
    <div class="tiles" style="flex-wrap:wrap;gap:8px;">${zaehler}</div>
  </div>`;
}
function naAdd() {
  const t = document.getElementById("na-thema").value.trim(); if (!t) return;
  state.nacharbeit.push({ id: uid(), datum: SR.heute(), thema: t, schritte: SEED.nacharbeitSchritte.map(() => false) });
  save(); render();
}
function naStep(id, i, v) { const n = state.nacharbeit.find(x => x.id === id); n.schritte[i] = v; save(); render(); }
function auAdd() {
  const hf = document.getElementById("au-hf").value;
  state.aufgaben.push({ id: uid(), hf, typ: document.getElementById("au-typ").value, notiz: document.getElementById("au-notiz").value.trim(), erledigt: true, datum: SR.heute() });
  beruehrt(hf); save(); render();
}

/* ============================================================
   DATEN Export/Import/Reset
   ============================================================ */
function exportJson() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
  a.download = "lernbegleiter-wald-" + SR.heute() + ".json"; a.click();
}
function importJson(ev) {
  const f = ev.target.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => { try { state = Object.assign(leererState(), JSON.parse(r.result)); save(); alert("Import erfolgreich."); render(); } catch (e) { alert("Ungültige Datei."); } };
  r.readAsText(f);
}
function resetAll() {
  if (!confirm("Wirklich ALLE Karten und Fortschritte löschen?")) return;
  state = leererState(); seed(state); state.onboardingDone = true; save(); go("heute");
}

/* ---------- view dispatch erweitern (clusters) ---------- */
const realRender = render;
render = function () {
  if (view === "clusters") {
    content.innerHTML = `<div class="view">${vClusters()}</div>`;
    renderTabbar(); return;
  }
  realRender();
};

/* ---------- SVG ---------- */
function treeSvg(s) {
  return `<svg width="${s}" height="${s}" viewBox="0 0 54 54" fill="none">
    <path d="M27 6 L42 36 H12 Z" fill="#7ec458" opacity="0.85"></path>
    <path d="M27 16 L39 40 H15 Z" fill="#7ec458"></path>
    <rect x="24" y="40" width="6" height="8" rx="2" fill="#cca838"></rect></svg>`;
}

/* ---------- Start ---------- */
render();
