{
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const zahl = (n, d = 1) => (+n).toLocaleString('de-AT', { maximumFractionDigits: d });
const heute = () => iso(new Date());
const datum = (s, o = { weekday: 'long', day: 'numeric', month: 'long' }) => day(s).toLocaleDateString('de-AT', o);
const kurz = s => datum(s, { day: 'numeric', month: 'short' });
let S = START(), tab = 'heute', step = 0, wahl = heute(), shopTage = 3, letzterTag = heute(), kein = '';

/* ---------- Speichern: im Browser, bei Nutzung in Claude zusätzlich im privaten Speicher der Seite ---------- */
const KEY = 'fitdaheim';
let ref = null, bereit = false, basis = 0, timer, schreibt = false, nochmal = false;
const local = { get() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } }, set() { try { localStorage.setItem(KEY, JSON.stringify(S)); return true; } catch { return false; } } };
const laden = o => { S = { ...START(), ...JSON.parse(JSON.stringify(o)) }; };
async function hoch() {
  if (!ref || !bereit) return;
  if (schreibt) { nochmal = true; return; }
  schreibt = true;
  try { await ref.set(JSON.parse(JSON.stringify(S))); } catch { toast('Speichern hat nicht geklappt. Wird beim nächsten Mal erneut versucht.'); }
  schreibt = false; if (nochmal) { nochmal = false; hoch(); }
}
function save() { S.t = Date.now(); const ok = local.set(); if (!ok && !ref && !kein) { kein = 1; toast('Dieser Browser speichert keine Daten. Nach dem Schließen sind sie weg.'); } clearTimeout(timer); timer = setTimeout(hoch, 500); }
async function verbinden() {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = user && await user.id();
    if (!db || !id) return;
    ref = db.doc(`data/users/${id}/stand`);
    ref.onSnapshot(s => {
      if (s.metadata?.fromCache) return;
      const o = s.exists ? s.data() : null, erst = !bereit;
      bereit = true;
      if (o && o.t > (erst ? basis : S.t)) { laden(o); local.set(); if ($('#player').hidden && !$('#dlg').open) zeige(); }
      else if (erst && S.t && (!o || S.t > o.t)) hoch();
    }, () => {});
  } catch { /* ohne Konto bleibt es beim Browser-Speicher */ }
}

/* ---------- Bausteine ---------- */
const ico = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const TABS = [['heute', 'Heute', '<path d="M4 11l8-7 8 7v9H4zM10 20v-6h4v6"/>'], ['training', 'Training', '<path d="M7 12h10M4 9v6M7 6v12M17 6v12M20 9v6"/>'], ['essen', 'Essen', '<path d="M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 1-4 5-3.5 10H17"/>'], ['verlauf', 'Verlauf', '<path d="M4 4v16h16M8 15l4-5 3 3 5-7"/>'], ['geraete', 'Geräte', '<path d="M4 6l2 2 3-4M4 16l2 2 3-4M13 6h7M13 16h7"/>']];
const LANES = '<svg class="lanes" viewBox="0 0 800 400" preserveAspectRatio="xMaxYMid slice" aria-hidden="true"><path class="in" d="M800 400H560C430 400 360 330 360 235S430 90 560 90H800z"/>' + [0, 1, 2, 3].map(i => `<path d="M820 ${90 - i * 34}H560C${430 - i * 30} ${90 - i * 34} ${360 - i * 48} ${165 - i * 20} ${360 - i * 48} 235S${430 - i * 30} ${400 + i * 34} 560 ${400 + i * 34}"/>`).join('') + '</svg>';
const track = (inh, cls = '') => `<div class="track">${LANES}<div class="wrap ${cls}">${inh}</div></div>`;
const chip = (typ, name, val, txt, on) => `<label class="chip"><input type="${typ}" id="${name}-${val}" name="${name}" value="${val}" ${on ? 'checked' : ''}>${txt}</label>`;
const feld = (id, label, unit, min, max) => `<div><label class="t" for="${id}">${label}</label><div class="num"><input id="${id}" name="${id}" type="text" inputmode="decimal" autocomplete="off" data-min="${min}" data-max="${max}" value="${esc(String(S[id]).replace('.', ','))}"><span>${unit}</span></div></div>`;
const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 3200); };
function frage(titel, text, knoepfe) {
  const d = $('#dlg');
  d.innerHTML = `<h2>${titel}</h2><p>${text}</p><div class="acts">${knoepfe.map((k, i) => `<button class="b ${i ? 'o' : ''}" data-k="${i}">${k[0]}</button>`).join('')}</div>`;
  d.onclick = e => { const b = e.target.closest('[data-k]'); if (b) { d.close(); knoepfe[b.dataset.k][1]?.(); } };
  d.oncancel = null; d.showModal();
}

/* ---------- Formularteile (Einrichtung und Geräte-Seite nutzen dieselben) ---------- */
const figZu = id => { const x = UEB.find(x => x.eq[0] === id && x.m !== 'geraet') || UEB.find(x => x.eq.includes(id)); return figSvg(x, FIG[x.f].loop ? .3 : 1); };
const teilGeraete = () => GERAETE.map(g => `<div class="grp"><h3>${g.t}</h3><div class="tiles">${g.l.map(([id, n, h]) => `<label class="tile"><input type="checkbox" id="eq-${id}" name="eq" value="${id}" ${S.eq.includes(id) ? 'checked' : ''}>${figZu(id)}<span lang="de">${n}${h ? `<small>${h}</small>` : ''}</span></label>`).join('')}</div></div>`).join('');
const radio = (name, l) => `<div class="chips">${l.map(([v, t]) => chip('radio', name, v, t, String(S[name]) === String(v))).join('')}</div>`;
const mehr = (name, l) => `<div class="chips">${l.map(([v, t]) => chip('checkbox', name, v, t, S[name].includes(v))).join('')}</div>`;
const fs = (t, inh) => `<fieldset><legend>${t}</legend>${inh}</fieldset>`;
const teilPerson = () => fs('Geschlecht (für die Kalorienberechnung)', radio('sex', [['w', 'Weiblich'], ['m', 'Männlich'], ['d', 'Keine Angabe']]))
  + `<div class="nums">${feld('age', 'Alter', 'Jahre', 14, 99)}${feld('h', 'Größe', 'cm', 130, 220)}${feld('w', S.done ? 'Startgewicht' : 'Gewicht', 'kg', 35, 300)}${feld('goal', 'Zielgewicht', 'kg', 35, 300)}</div>`
  + fs('Dein Alltag ohne Training', radio('act', [['sitz', 'Viel im Sitzen'], ['mix', 'Gemischt'], ['aktiv', 'Viel auf den Beinen']]))
  + fs('Wie schnell möchtest du abnehmen?', radio('pace', [['sanft', 'Sanft, etwa ¼ kg pro Woche'], ['normal', 'Zügig, bis ½ kg pro Woche']]))
  + `<div class="chips">${chip('checkbox', 'schwanger', '1', 'Ich bin schwanger oder stille', S.schwanger)}</div>`;
const teilTraining = () => fs('An welchen Tagen trainierst du?', `<div class="days">${TAGE.map((t, i) => `<label class="chip"><input type="checkbox" id="days-${i}" name="days" value="${i}" aria-label="${t}" ${S.days.includes(i) ? 'checked' : ''}>${t.slice(0, 2)}</label>`).join('')}</div>`)
  + fs('Wie lange?', radio('min', [15, 20, 30, 45].map(m => [m, m + ' Min.'])))
  + fs('Wie fit bist du?', radio('lvl', [[1, 'Einsteiger'], [2, 'Geübt'], [3, 'Sehr fit']]))
  + fs('Was sollen wir schonen?', mehr('limits', [['K', 'Knie'], ['R', 'Rücken'], ['S', 'Schultern'], ['H', 'Handgelenke']]))
  + fs('Nachbarn', `<div class="chips">${chip('checkbox', 'quiet', '1', 'Leise trainieren, ohne Sprünge', S.quiet)}</div>`);
const teilEssen = () => fs('Wie isst du?', radio('diet', [['alles', 'Alles'], ['veggie', 'Vegetarisch'], ['vegan', 'Vegan']]))
  + fs('Weglassen', mehr('free', [['L', 'Laktose'], ['G', 'Gluten'], ['N', 'Nüsse']]))
  + fs('Für wie viele Personen kochst du?', radio('people', [1, 2, 3, 4].map(n => [n, n])));
const HINWEIS = '<p class="note">Bei Vorerkrankungen, nach einer Operation oder langer Pause kläre den Start bitte ärztlich ab. Bei Schmerz, Schwindel oder Druck in der Brust sofort aufhören. Bei Allergien immer die Packungsangaben prüfen.</p>';

function pruefe() {
  for (const [k, n] of [['age', 'dein Alter'], ['h', 'deine Größe in cm'], ['w', 'dein Gewicht'], ['goal', 'dein Zielgewicht']]) {
    const e = $('#' + k), v = +S[k];
    if (!v || (e && (v < +e.dataset.min || v > +e.dataset.max))) return [k, `Bitte prüfe ${n}${e ? ` (${e.dataset.min} bis ${e.dataset.max})` : ''}.`];
  }
  if (!S.sex) return ['sex-w', 'Bitte wähle eine Angabe beim Geschlecht.'];
  const min = Math.ceil(bmiKg(S, 18.5));
  if (+S.goal < min) return ['goal', `Bei deiner Größe wäre das Untergewicht. Wähle bitte mindestens ${min} kg.`];
  return null;
}

/* ---------- Einrichtung ---------- */
function vSetup() {
  const T = [['Was hast du zu Hause?', 'Hake alles an, was du nutzen möchtest. Nichts davon ist Pflicht, die meisten Übungen gehen mit dem eigenen Körpergewicht.', teilGeraete],
    ['Ein paar Zahlen zu dir', 'Daraus berechnet die App, wie viel du essen kannst und trotzdem abnimmst.', () => `<div class="f">${teilPerson()}</div>`],
    ['Training und Essen', 'Alles lässt sich später jederzeit ändern.', () => `<div class="f">${teilTraining()}${teilEssen()}${HINWEIS}</div>`]][step];
  return track(`<div class="prog" role="img" aria-label="Schritt ${step + 1} von 3">${[0, 1, 2].map(i => `<i class="${i <= step ? 'on' : ''}"></i>`).join('')}</div><h1>${T[0]}</h1><p>${T[1]}</p>`, 'top')
    + `<div class="wrap"><section style="${step ? '' : 'padding-top:0'}">${T[2]()}<p class="err" id="err" role="alert"></p></section></div>
    <div class="foot"><div class="wrap">${step ? '<button class="b o" data-a="zurueck" style="flex:none">Zurück</button>' : ''}<button class="b" data-a="weiter" id="weiter">${step === 2 ? 'Plan erstellen' : weiterText()}</button></div></div>`;
}
const weiterText = () => step ? 'Weiter' : S.eq.length ? `Weiter mit ${S.eq.length} ${S.eq.length === 1 ? 'Gerät' : 'Geräten'}` : 'Weiter ohne Geräte';

/* ---------- Seiten ---------- */
const uebungen = p => p.bloecke.filter(b => !/Aufw|Dehnen/.test(b.t)).flatMap(b => b.items);
const heldFig = p => figSvg(uebungen(p).find(x => x.eq.length && !['hang', 'plank'].includes(x.f)) || uebungen(p)[0], 0, 'move');
function mahl(e, d) {
  const g = (S.eaten[d] || []).includes(e.s);
  return `<details id="mahl-${e.s}" class="${g ? 'done' : ''}"><summary><div class="it"><div><small>${e.name}, ${e.r.min} Min.${g ? ', gegessen' : ''}</small><b>${e.r.name}</b></div><span class="kcal">${Math.round(e.n.k / 10) * 10} kcal</span></div></summary>
    <div class="more"><div class="cols"><ul class="zut">${e.zut.map(([i, n]) => `<li><span>${LM[i].name}</span><span>${menge(i, n)}</span></li>`).join('')}</ul><ol class="steps">${e.r.steps.map(s => `<li>${s}</li>`).join('')}</ol></div>
    <small>Eine Portion: ${Math.round(e.n.p)} g Eiweiß, ${Math.round(e.n.c)} g Kohlenhydrate, ${Math.round(e.n.f)} g Fett</small>
    <div class="chips"><button class="b" data-a="iss" data-s="${e.s}" data-d="${d}" id="iss-${e.s}">${g ? 'Doch nicht gegessen' : 'Gegessen'}</button><button class="b o" data-a="speise" data-s="${e.s}" data-d="${d}" id="neu-${e.s}">Anderes Gericht</button></div></div></details>`;
}
function vHeute() {
  const d = heute(), b = bedarf(S), p = planFuer(S, d), dran = S.days.includes(wtag(d)), log = S.log.filter(l => l.d === d), essen = tagesessen(S, d), ist = S.eaten[d] || [], g = essen.filter(e => ist.includes(e.s)).reduce((s, e) => s + e.n.k, 0), w = S.water[d] || 0;
  let n = d; for (let i = 1; i < 8 && S.days.length; i++) { n = plus(d, i); if (S.days.includes(wtag(n))) break; }
  const naechst = S.days.length ? `Nächstes Training: ${datum(n, { weekday: 'long' })}.` : '';
  const kopf = log.length ? `<h1>Geschafft für heute</h1><p class="facts">${log.reduce((s, l) => s + l.min, 0)} Minuten trainiert. ${naechst}</p><button class="b w" data-a="start">Noch eine Runde</button>`
    : dran ? `<h1>${p.name}</h1><p class="facts"><span>${p.min} Minuten</span><span>${uebungen(p).length} Übungen</span><span>etwa ${verbrauch(p, b.kg)} kcal</span></p><div class="row" style="justify-content:start"><button class="b w big" data-a="start">Training starten</button><a class="l" href="#training" style="color:inherit;display:inline-flex;align-items:center">Übungen ansehen</a></div>`
      : `<h1>Heute ist Pause</h1><p class="facts">Ein Spaziergang von 30 Minuten tut trotzdem gut. ${naechst}</p><button class="b w" data-a="start">Trotzdem trainieren</button>`;
  return track(`<div><small>${datum(d)}</small>${kopf}</div>${heldFig(p)}`, 'hero')
    + `<div class="wrap"><section><div class="row head"><h2>Dein Essen heute</h2><span class="kcal">${Math.round(g / 10) * 10} von ${zahl(b.kcal)} kcal</span></div><div class="meter" role="img" aria-label="${Math.round(g / b.kcal * 100)} Prozent des Tagesziels gegessen"><i style="width:${Math.min(100, g / b.kcal * 100)}%"></i></div>
    <div class="list" style="margin-top:14px">${essen.map(e => mahl(e, d)).join('')}</div></section></div>
    <div class="sun"><div class="wrap"><section class="cols" style="row-gap:30px"><div><h2>Wasser</h2><small>${w} von ${b.wasser} Gläsern zu 250 ml</small><div class="glasses">${Array.from({ length: b.wasser }, (_, i) => `<button class="${i < w ? 'on' : ''}" data-a="wasser" data-n="${i + 1}" id="glas-${i + 1}" aria-label="Glas ${i + 1}" aria-pressed="${i < w}">${ico('<path d="M4 2h16l-2.5 20h-11z"/>')}</button>`).join('')}</div></div>${wiegen()}</section></div></div>`;
}
const wiegen = () => `<form data-f="wiegen"><h2>Gewicht eintragen</h2><small>${S.weights.length ? `Zuletzt ${zahl(gewicht(S))} kg am ${kurz(S.weights.at(-1).d)}` : 'Am besten morgens, einmal pro Woche'}</small><div style="display:flex;gap:10px;margin-top:14px"><div class="num" style="flex:1;max-width:190px;background:#fff;color:#1d1512"><input id="kg" type="text" inputmode="decimal" autocomplete="off" aria-label="Gewicht in Kilogramm" placeholder="${zahl(gewicht(S))}"><span style="color:#5b4a44">kg</span></div><button class="b">Speichern</button></div></form>`;

function vTraining() {
  const h = heute(), mo = montag(wahl), p = planFuer(S, wahl), dran = S.days.includes(wtag(wahl)), kg = gewicht(S);
  return track(`<div class="row"><h1>${datum(wahl, { weekday: 'long' })}</h1><div><button class="l" data-a="woche" data-n="-7">Vorige</button> <button class="l" data-a="woche" data-n="7" style="margin-left:12px">Nächste Woche</button></div></div>
    <div class="week">${TAGE.map((t, i) => { const d = plus(mo, i), tr = S.days.includes(i), ok = S.log.some(l => l.d === d); return `<button class="${tr ? 'tr' : ''} ${ok ? 'ok' : ''}" id="tag-${i}" data-a="tag" data-d="${d}" aria-pressed="${d === wahl}" aria-label="${datum(d)}${ok ? ', erledigt' : tr ? ', Training' : ', Pause'}">${t.slice(0, 2)}<b>${day(d).getDate()}</b><i></i></button>`; }).join('')}</div>
    <p>${dran ? `${p.name}, ${p.min} Minuten, etwa ${verbrauch(p, kg)} kcal` : 'Pausentag. Wenn du Lust hast, liegt trotzdem ein Training bereit.'}</p>
    ${wahl <= h ? '' : '<small>Du kannst ein Training auch vorziehen.</small>'}<div style="margin-top:18px"><button class="b w big" data-a="start" data-d="${wahl}">Training starten</button></div>`, 'top')
    + `<div class="wrap">${p.bloecke.map(b => `<div class="blk"><div class="row head"><h2>${b.t}</h2><span class="dim">${b.am ? `${b.min} Min. am Stück` : b.runden > 1 ? (b.max && b.max < b.runden * b.items.length ? `${b.min} Min.` : `${b.runden} Runden, ${b.min} Min.`) : `${b.min} Min.`}</span></div>
      <div class="list">${b.items.map(x => `<details id="u-${x.id}" data-u><summary><div class="it">${figSvg(x, FIG[x.f].loop ? .3 : .85, 'mini')}<div><b>${x.name}</b><small>${geraetText(x)}, ${b.am ? Math.round(b.sek / 60) + ' Min.' : (b.sek || arbeit(S)) + ' Sek.'}</small></div></div></summary>
      <div class="more ex"><div class="stage">${figSvg(x, 0)}</div><div><p>${anleitung(x)}</p><button class="l" data-a="tausch" data-o="${x.orig}">Andere Übung nehmen</button></div></div></details>`).join('')}</div></div>`).join('')}<section><small>Runden im Wechsel: ${arbeit(S)} Sekunden Übung, ${60 - arbeit(S)} Sekunden Pause. Die Sekunden passen sich an, wenn du nach dem Training „zu leicht“ oder „zu schwer“ antippst.</small></section></div>`;
}
const geraetText = x => { const e = x.eq.find(e => S.eq.includes(e)); return e ? GNAME[e] : 'Körpergewicht'; };
const anleitung = x => x.txt || 'Zwei Minuten locker, dann abwechselnd eine Minute zügig und eine Minute locker. Zügig heißt: Sprechen geht nur noch in kurzen Sätzen.';

function vEssen() {
  const h = heute(), d = wahl < h ? h : wahl, b = bedarf(S), e = tagesessen(S, d), sum = e.reduce((s, x) => ({ k: s.k + x.n.k, p: s.p + x.n.p }), { k: 0, p: 0 }), liste = einkauf(S, h, shopTage), n = liste.flatMap(l => l[1]).length, ok = liste.flatMap(l => l[1]).filter(([i]) => S.shop.includes(i)).length;
  return track(`<h1>${zahl(b.kcal)} kcal am Tag</h1><p>${b.halten || `Dein Körper verbraucht etwa ${zahl(b.tdee)} kcal, Training eingerechnet. Mit ${b.def} kcal weniger nimmst du langsam und stetig ab.`}</p>
    <div class="stat"><div><b>${Math.round(sum.p)} g</b>Eiweiß im Plan (Ziel etwa ${b.eiweiss} g)</div>${b.wochen ? `<div><b>${b.wochen < 9 ? b.wochen + ' Wochen' : Math.round(b.wochen / 4.35) + ' Monate'}</b>grob geschätzt bis ${zahl(S.goal)} kg</div>` : ''}</div>`, 'top')
    + `<div class="wrap"><div class="cols"><section><div class="head"><h2>${d === h ? 'Heute' : datum(d, { weekday: 'long' })}</h2></div><div class="days" style="margin-bottom:14px">${Array.from({ length: 7 }, (_, i) => plus(h, i)).map((x, i) => `<button class="chip" id="et-${i}" data-a="tag" data-d="${x}" aria-label="${datum(x)}" aria-pressed="${x === d}" ${x === d ? 'style="background:var(--track);color:#fff;box-shadow:none"' : ''}>${datum(x, { weekday: 'short' }).slice(0, 2)}</button>`).join('')}</div>
    <div class="list">${e.map(x => mahl(x, d)).join('')}</div><p style="margin-top:12px"><small>Mengen für eine Portion, auf dein Ziel abgestimmt. Nährwerte sind Richtwerte. Reis und Nudeln roh gewogen.</small></p></section>
    <section><div class="row head"><h2>Einkaufsliste</h2><span class="dim">${ok} von ${n} erledigt</span></div><div class="chips">${[1, 3, 7].map(t => `<button class="chip" id="st-${t}" data-a="shoptage" data-n="${t}" aria-pressed="${t === shopTage}" ${t === shopTage ? 'style="background:var(--track);color:#fff;box-shadow:none"' : ''}>${t === 1 ? 'Heute' : t + ' Tage'}</button>`).join('')}</div>
    <div class="shop">${liste.map(([r, l]) => `<h3 style="margin-top:20px">${r}</h3>${l.map(([i, g]) => `<label><input type="checkbox" name="shop" id="shop-${i}" value="${i}" ${S.shop.includes(i) ? 'checked' : ''}><span>${LM[i].name}</span><b>${menge(i, g).replace(/ \(.*/, '')}</b></label>`).join('')}`).join('')}</div>
    <div class="chips" style="margin-top:16px"><button class="b o" data-a="kopier">Liste kopieren</button><button class="l" data-a="shopleer">Häkchen löschen</button></div><p style="margin-top:8px"><small>Für ${S.people} ${S.people === 1 ? 'Person' : 'Personen'}, ab heute. Dazu Salz, Pfeffer, Essig, Zitrone und Gewürze.</small></p></section></div></div>`;
}
function vVerlauf() {
  const h = heute(), mo = montag(h), wo = S.log.filter(l => l.d >= mo), kg = gewicht(S), diff = kg - S.w, einh = Math.abs(diff) >= .05;
  const eintr = [...S.log.map((l, i) => ({ ...l, i, a: 'log' })), ...S.weights.map((w, i) => ({ ...w, i, a: 'weights' }))].sort((a, b) => b.d.localeCompare(a.d) || (b.t || 0) - (a.t || 0));
  return track(`<h1>${einh && diff < 0 ? `${zahl(-diff)} kg abgenommen` : wo.length ? 'Du bist dran' : 'Dein Verlauf'}</h1><div class="stat"><div><b>${wo.length} von ${S.days.length}</b>Trainings diese Woche</div><div><b>${zahl(S.log.reduce((s, l) => s + l.min, 0))}</b>Minuten insgesamt</div><div><b>${zahl(Math.max(0, kg - S.goal))} kg</b>bis zum Ziel</div></div>`, 'top')
    + `<div class="wrap"><section><h2>Gewicht in kg</h2>${S.weights.length > 1 ? '<div class="chart" id="chart"></div>' : '<p class="dim" style="margin-top:8px">Ab dem zweiten Eintrag erscheint hier deine Kurve.</p>'}</section></div><div class="sun"><div class="wrap"><section>${wiegen()}</section></div></div>
    <div class="wrap"><section><h2 class="head">Einträge</h2>${eintr.length ? `<ul class="list">${eintr.slice(0, 60).map(e => `<li class="it"><div><small>${datum(e.d, { weekday: 'short', day: 'numeric', month: 'long' })}</small><b>${e.a === 'log' ? `${esc(e.n)}, ${e.min} Min.` : `${zahl(e.kg)} kg`}</b></div><button class="l" data-a="weg" data-l="${e.a}" data-i="${e.i}" aria-label="Eintrag vom ${kurz(e.d)} löschen">Löschen</button></li>`).join('')}</ul>` : '<p class="dim">Nach dem ersten Training steht hier dein erster Eintrag.</p>'}</section></div>`;
}
function vGeraete() {
  return track(`<h1>Was hast du zu Hause?</h1><p>Haken setzen oder entfernen, der Trainingsplan passt sich sofort an. <span id="anz">${anz()}</span></p>`, 'top')
    + `<div class="wrap"><section style="padding-top:0">${teilGeraete()}</section><div class="cols"><section><h2 class="head">Training</h2><div class="f">${teilTraining()}${fs('Töne', `<div class="chips">${chip('checkbox', 'sound', '1', 'Signalton beim Wechsel', S.sound)}</div>`)}</div></section>
    <section><h2 class="head">Über dich</h2><div class="f">${teilPerson()}<p class="err" id="err" role="alert"></p>${teilEssen()}</div></section></div><section class="f">${HINWEIS}<button class="l" data-a="reset" style="justify-self:start">Alle Daten löschen und neu beginnen</button></section></div>`;
}
const anz = () => `${UEB.filter(x => darf(S, x)).length} Übungen stehen dir offen.`;

const SEITEN = { heute: vHeute, training: vTraining, essen: vEssen, verlauf: vVerlauf, geraete: vGeraete };
function zeige(oben) {
  const fokus = document.activeElement?.id, offen = [...app.querySelectorAll('details[open]')].map(d => d.id);
  const setup = !S.done || !+S.age || !+S.h;
  document.body.classList.toggle('setup', setup); $('#nav').hidden = setup;
  if (!setup) $('#nav').innerHTML = TABS.map(([id, n, i]) => `<a href="#${id}" ${id === tab ? 'aria-current="page"' : ''}>${ico(i)}${n}</a>`).join('');
  app.innerHTML = setup ? vSetup() : SEITEN[tab]();
  if (oben) scrollTo(0, 0);
  else { for (const id of offen) { const d = id && document.getElementById(id); if (d) d.open = true; } if (fokus) document.getElementById(fokus)?.focus({ preventScroll: true }); }
  if ($('#chart')) { kurve(); ro.disconnect(); ro.observe($('#chart')); }
}
function route() { const h = location.hash.slice(1); tab = SEITEN[h] ? h : 'heute'; if (tab !== 'training') wahl = heute(); zeige(true); }

/* ---------- Gewichtskurve ---------- */
function kurve() {
  const c = $('#chart'); if (!c) return;
  const B = c.clientWidth, H = 230, L = 40, R = 14, W = S.weights, ziel = +S.goal, xs = W.map(w => +day(w.d)), v = [...W.map(w => w.kg), ziel];
  const lo = Math.floor(Math.min(...v) - 1), hi = Math.ceil(Math.max(...v) + 1), x0 = xs[0], x1 = Math.max(xs.at(-1), x0 + 864e5);
  const X = t => L + (t - x0) / (x1 - x0) * (B - L - R), Y = k => 12 + (hi - k) / (hi - lo) * (H - 44), st = Math.max(1, Math.ceil((hi - lo) / 4)), ticks = []; for (let k = lo; k <= hi; k += st) ticks.push(k);
  const pt = W.map((w, i) => [X(xs[i]), Y(w.kg)]), e = pt.at(-1);
  c.innerHTML = `<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="Gewicht von ${zahl(W[0].kg)} auf ${zahl(W.at(-1).kg)} kg, Ziel ${zahl(ziel)} kg">${ticks.map(k => `<path d="M${L} ${Y(k)}H${B - R}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(k) + 4}" text-anchor="end">${k}</text>`).join('')}
    <path d="M${L} ${Y(ziel)}H${B - R}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="5 5"/><text x="${L + 4}" y="${Y(ziel) - 7}" style="fill:var(--ink);font-weight:650">Ziel ${zahl(ziel)} kg</text>
    <path d="M${pt.map(p => p.join(' ')).join('L')}" fill="none" stroke="var(--red)" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${e[0]}" cy="${e[1]}" r="5" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/>
    <text x="${L}" y="${H - 6}">${kurz(W[0].d)}</text><text x="${B - R}" y="${H - 6}" text-anchor="end">${kurz(W.at(-1).d)}</text><g id="hv"></g></svg><div class="tip" hidden></div>`;
  c.onpointermove = ev => { const x = ev.clientX - c.getBoundingClientRect().left; let i = 0; pt.forEach((p, j) => { if (Math.abs(p[0] - x) < Math.abs(pt[i][0] - x)) i = j; }); const t = $('.tip', c); $('#hv').innerHTML = `<path d="M${pt[i][0]} 12V${H - 32}" stroke="var(--dim)"/><circle cx="${pt[i][0]}" cy="${pt[i][1]}" r="5" fill="var(--red)" stroke="var(--bg)" stroke-width="2"/>`; t.hidden = false; t.textContent = `${kurz(W[i].d)}: ${zahl(W[i].kg)} kg`; t.style.left = Math.max(70, Math.min(B - 70, pt[i][0])) + 'px'; t.style.top = Math.max(42, pt[i][1]) + 'px'; };
  c.onpointerleave = () => { $('.tip', c).hidden = true; $('#hv').innerHTML = ''; };
}
const ro = new ResizeObserver(() => kurve());

/* ---------- Trainingsansicht ---------- */
let lauf = null, ton = null, wach = null;
const piep = (f = 880, l = .12) => { if (!S.sound || !ton) return; try { const o = ton.createOscillator(), g = ton.createGain(); o.frequency.value = f; g.gain.setValueAtTime(.25, ton.currentTime); g.gain.exponentialRampToValueAtTime(.001, ton.currentTime + l); o.connect(g).connect(ton.destination); o.start(); o.stop(ton.currentTime + l); } catch { /* ohne Ton */ } };
const wachbleiben = async () => { try { wach = await navigator.wakeLock?.request('screen'); } catch { /* nicht erlaubt */ } };
function start(d) {
  const p = planFuer(S, d);
  lauf = { p, l: schritte(S, p), i: 0, rest: 10, ende: 0, an: true, getan: 0 };
  try { ton ||= new (window.AudioContext || window.webkitAudioContext)(); ton.resume(); } catch { /* ohne Ton */ }
  wachbleiben(); $('#player').hidden = false; document.body.style.overflow = 'hidden'; app.inert = $('#nav').inert = true; geh(0); lauf.uhr = setInterval(takt, 200);
}
function geh(i) {
  const L = lauf; if (i >= L.l.length) return fertig();
  L.i = Math.max(0, i); L.rest = L.l[L.i].dur; L.ende = Date.now() + L.rest * 1000; L.halb = false; malPlayer(); $('#pp')?.focus();
}
function takt() {
  const L = lauf; if (!L?.an) return;
  const s = L.l[L.i], r = Math.ceil((L.ende - Date.now()) / 1000);
  if (r <= 0) { if (s.art === 'arbeit') L.getan += s.dur; if (s.art === 'pause') L.getan += s.dur; const n = L.l[L.i + 1], ueber = Date.now() - L.ende; piep(n?.art === 'arbeit' ? 1175 : 660, .35); navigator.vibrate?.(200); geh(L.i + 1); if (lauf?.l && ueber > 1000) { L.ende -= ueber; } return; }
  if (r !== L.rest) { L.rest = r; const c = $('#clock'); if (c) c.textContent = uhr(r); if (r <= 3) piep(); if (s.x?.side && !L.halb && r <= s.dur / 2) { L.halb = true; piep(990, .3); $('.cue').textContent = 'Jetzt die Seite wechseln.'; } }
}
const uhr = s => s >= 60 ? `${Math.floor(s / 60)}:${pad(s % 60)}` : s;
function malPlayer() {
  const L = lauf, s = L.l[L.i], n = L.l.slice(L.i + 1).find(x => x.art === 'arbeit'), zeig = s.x || n?.x, P = $('#player'), pause = s.art !== 'arbeit', arb = L.l.filter(x => x.art === 'arbeit'), nr = L.l.slice(0, L.i + 1).filter(x => x.art === 'arbeit').length;
  P.className = s.art === 'pause' ? 'pause' : '';
  P.innerHTML = `<div class="row" style="flex-wrap:nowrap"><b>${s.art === 'bereit' ? 'Gleich geht es los' : `${s.block}${s.runden > 1 ? `, Runde ${s.runde} von ${s.runden}` : ''}`}</b><button class="l" data-a="ende">Beenden</button></div>
    <div class="segs" role="img" aria-label="Übung ${nr} von ${arb.length}">${arb.map((_, i) => `<i class="${i < nr ? 'on' : ''}"></i>`).join('')}</div>
    ${zeig ? figSvg(zeig, 0, 'move') : ''}<h1>${pause ? (n ? (s.art === 'pause' ? 'Pause' : 'Mach dich bereit') : 'Pause') : s.x.name}</h1>
    <p class="cue">${pause ? (n ? `Als Nächstes: <b>${n.x.name}</b><br>${geraetText(n.x)}` : 'Gleich fertig.') : anleitung(s.x)}</p><div id="clock" aria-live="off">${uhr(L.rest)}</div>
    <div class="ctl"><button class="rnd" data-a="pz" aria-label="Zurück">${ico('<path d="M18 5v14L8 12zM5 5h2.5v14H5z"/>')}</button><button class="rnd main" id="pp" data-a="pp" aria-label="${L.an ? 'Anhalten' : 'Fortsetzen'}">${ico(L.an ? '<path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/>' : '<path d="M7 4l13 8-13 8z"/>')}</button><button class="rnd" data-a="pv" aria-label="Überspringen">${ico('<path d="M6 5v14l10-7zM16.5 5H19v14h-2.5z"/>')}</button></div>`;
}
function halt(an) { const L = lauf; if (!L?.l || L.an === an) return; if (an) L.ende = Date.now() + L.rest * 1000; L.an = an; malPlayer(); $('#pp').focus(); }
function zu() { clearInterval(lauf?.uhr); lauf = null; wach?.release?.(); wach = null; $('#player').hidden = true; document.body.style.overflow = ''; app.inert = $('#nav').inert = false; zeige(true); }
function eintrag(min) { const L = lauf, k = Math.round(verbrauch(L.p, gewicht(S)) * min / L.p.min / 5) * 5; S.log.push({ d: heute(), t: Date.now(), n: TYP[L.p.typ].n, min, k }); save(); return k; }
function fertig() {
  const L = lauf; clearInterval(L.uhr); L.an = false;
  const min = Math.min(L.p.min, Math.round(L.getan / 60)), P = $('#player');
  if (min < 1) return zu();
  const k = eintrag(min); P.className = '';
  P.innerHTML = `<div class="fin">${figSvg({ f: 'jack' }, 1, 'move')}<h1>Geschafft!</h1><p>${min} Minuten, etwa ${k} kcal. Trink jetzt ein Glas Wasser.</p><div><p style="margin-bottom:12px"><b>Wie war es?</b></p><div class="chips">${[[5, 'Zu leicht'], [0, 'Genau richtig'], [-5, 'Zu schwer']].map(([n, t]) => `<button class="chip" data-a="gefuehl" data-n="${n}" aria-pressed="false">${t}</button>`).join('')}</div></div><button class="b w big" data-a="zu">Fertig</button></div>`;
  P.querySelector('[data-a=zu]').focus();
}

/* ---------- Bedienung ---------- */
const A = {
  weiter() { if (step === 1) { const f = pruefe(); if (f) { $('#err').textContent = f[1]; $('#' + f[0])?.focus(); return; } } if (step < 2) step++; else { S.done = true; S.weights = [{ d: heute(), t: Date.now(), kg: +S.w }]; save(); location.hash = ''; tab = 'heute'; } zeige(true); },
  zurueck() { step--; zeige(true); },
  start(b) { start(b.dataset.d || heute()); },
  tag(b) { wahl = b.dataset.d; zeige(); }, woche(b) { wahl = plus(wahl, +b.dataset.n); zeige(); },
  tausch(b) { const n = tausche(S, planFuer(S, wahl), b.dataset.o); if (!n) return toast('Mit deinen Geräten gibt es hier keine Alternative.'); for (const k in S.swaps) if (k < plus(heute(), -14)) delete S.swaps[k]; (S.swaps[wahl] ||= {})[b.dataset.o] = n.id; save(); zeige(); const d = $('#u-' + n.id); if (d) d.open = true; toast(`Getauscht: ${n.name}`); },
  iss(b) { const l = S.eaten[b.dataset.d] ||= [], i = l.indexOf(b.dataset.s); i < 0 ? l.push(b.dataset.s) : l.splice(i, 1); for (const o of [S.eaten, S.water]) for (const k in o) if (k < plus(heute(), -60)) delete o[k]; save(); zeige(); },
  speise(b) { const { d, s } = b.dataset; for (const k in S.meals) if (k.slice(0, 10) < plus(heute(), -14)) delete S.meals[k]; S.meals[d + s] = andereSpeise(S, d, s); save(); zeige(); },
  wasser(b) { const n = +b.dataset.n, d = heute(); S.water[d] = S.water[d] === n ? n - 1 : n; save(); zeige(); },
  shoptage(b) { shopTage = +b.dataset.n; zeige(); }, shopleer() { S.shop = []; save(); zeige(); },
  async kopier() { const t = einkauf(S, heute(), shopTage).map(([r, l]) => r + '\n' + l.filter(([i]) => !S.shop.includes(i)).map(([i, g]) => `- ${LM[i].name}: ${menge(i, g)}`).join('\n')).join('\n\n'); try { await navigator.clipboard.writeText(t); toast('Liste kopiert.'); } catch { toast('Kopieren ist hier nicht erlaubt.'); } },
  weg(b) { const l = S[b.dataset.l], i = +b.dataset.i; if (b.dataset.l === 'weights' && l.length === 1) return toast('Der letzte Gewichtseintrag bleibt als Grundlage stehen.'); frage('Eintrag löschen?', 'Das lässt sich nicht rückgängig machen.', [['Löschen', () => { l.splice(i, 1); save(); zeige(); }], ['Behalten']]); },
  reset() { frage('Alles löschen?', 'Profil, Verlauf und Häkchen werden entfernt.', [['Alles löschen', () => { S = START(); step = 0; save(); zeige(true); }], ['Abbrechen']]); },
  pp() { halt(!lauf.an); }, pv() { const a = lauf.an; geh(lauf.i + 1); if (!a && lauf?.l) malPlayer(); }, pz() { const L = lauf; let i = L.i - 1; while (i > 0 && L.l[i].art !== 'arbeit') i--; geh(i); },
  ende() { halt(false); const m = Math.round(lauf.getan / 60); frage('Training beenden?', m ? `Du hast ${m} ${m === 1 ? 'Minute' : 'Minuten'} geschafft.` : 'Es wird noch nichts gespeichert.', [['Weitermachen', () => halt(true)], ...(m ? [['Speichern und beenden', () => { eintrag(m); zu(); }]] : []), [m ? 'Ohne Speichern beenden' : 'Beenden', zu]]); $('#dlg').oncancel = () => halt(true); },
  gefuehl(b) { const alt = lauf.gef || 0, n = +b.dataset.n; S.adj = Math.max(-15, Math.min(15, S.adj - alt + n)); lauf.gef = n; save(); for (const c of b.parentNode.children) c.setAttribute('aria-pressed', c === b); toast(n ? `Ab jetzt ${arbeit(S)} Sekunden Übung und ${60 - arbeit(S)} Sekunden Pause.` : 'Gut, wir bleiben dabei.'); },
  zu,
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a](b); });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = $('#kg', e.target), kg = Math.round(parseFloat(f.value.replace(',', '.')) * 10) / 10;
  if (!(kg >= 35 && kg <= 300)) { toast('Bitte ein Gewicht zwischen 35 und 300 kg eingeben.'); return f.focus(); }
  const d = heute(); S.weights = S.weights.filter(w => w.d !== d); S.weights.push({ d, t: Date.now(), kg }); save(); f.blur(); zeige(); toast('Gewicht gespeichert.');
});
document.addEventListener('input', e => {
  const i = e.target; if (!['age', 'h', 'w', 'goal'].includes(i.id)) return;
  const v = parseFloat(i.value.replace(',', '.')) || '';
  if (S.done) { const alt = S[i.id]; if (!v || v < +i.dataset.min || v > +i.dataset.max) return void ($('#err').textContent = `Bitte einen Wert von ${i.dataset.min} bis ${i.dataset.max} eingeben.`); S[i.id] = v; const f = pruefe(); $('#err').textContent = f ? f[1] : ''; if (f) { S[i.id] = alt; return; } } else { S[i.id] = v; $('#err').textContent = ''; }
  save();
});
document.addEventListener('change', e => {
  const i = e.target, n = i.name;
  if (n === 'eq' || n === 'limits' || n === 'free' || n === 'shop') { S[n] = i.checked ? [...new Set([...S[n], i.value])] : S[n].filter(x => x !== i.value); if (n === 'shop') { save(); return zeige(); } }
  else if (n === 'days') S.days = (i.checked ? [...S.days, +i.value] : S.days.filter(x => x !== +i.value)).sort();
  else if (['quiet', 'sound', 'schwanger'].includes(n)) S[n] = i.checked;
  else if (['min', 'lvl', 'people'].includes(n)) { S[n] = +i.value; if (n === 'lvl') S.adj = 0; }
  else if (['sex', 'act', 'pace', 'diet'].includes(n)) S[n] = i.value;
  else return;
  save(); if (!S.done && !step) $('#weiter').textContent = weiterText(); if ($('#anz')) $('#anz').textContent = anz();
});
// Vorschaufiguren bewegen sich nur, solange die Übung aufgeklappt ist
document.addEventListener('toggle', e => { if (e.target.matches?.('[data-u]')) $('.stage svg', e.target).classList.toggle('move', e.target.open); }, true);
document.addEventListener('keydown', e => { if (!lauf?.l || $('#player').hidden || $('#dlg').open || !$('#pp')) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); A.pp(); } if (e.key === 'ArrowRight') A.pv(); if (e.key === 'ArrowLeft') A.pz(); if (e.key === 'Escape') { e.preventDefault(); A.ende(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (lauf?.l) return wachbleiben(); if (heute() !== letzterTag) { letzterTag = heute(); wahl = heute(); zeige(); } });
addEventListener('hashchange', route);

const o = local.get(); if (o) laden(o);
basis = S.t;
const hot = window.claude?.hot;
const boot = d => { if (d?.S?.t > S.t) laden(d.S); if (d?.step) step = d.step; route(); };
hot?.snapshot?.(() => ({ S, step }));
if (hot?.ready) hot.ready(boot); else boot(hot?.data);
verbinden();
if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
