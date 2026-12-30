/* Reine Berechnungen ohne Oberfläche: Trainingsplan, Kalorien, Essensplan, Einkauf. */
const START = () => ({
  v: 1, t: 0, done: false, eq: ['theraband', 'hantel', 'stepper', 'klimmzug'],
  sex: '', age: '', h: '', w: '', goal: '', act: 'sitz', pace: 'normal', schwanger: false,
  lvl: 1, days: [0, 2, 4], min: 30, limits: [], quiet: true, adj: 0,
  diet: 'alles', free: [], people: 1, sound: true,
  swaps: {}, meals: {}, eaten: {}, water: {}, shop: [], log: [], weights: [],
});
const TAGE = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const day = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const plus = (s, n) => { const d = day(s); d.setDate(d.getDate() + n); return iso(d); };
const wtag = s => (day(s).getDay() + 6) % 7;
const montag = s => plus(s, -wtag(s));
const wochenNr = s => Math.round((day(montag(s)) - new Date(2024, 0, 1, 12)) / 6048e5);
function rng(txt) {
  let h = 2166136261;
  for (const c of txt) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* ---------- Training ---------- */
const TYP = {
  kraft: { n: 'Kraft mit Ausdauer-Finish', teil: .25 },
  zirkel: { n: 'Zirkel aus Kraft und Ausdauer' },
  ausdauer: { n: 'Ausdauer mit Kraftrunde', teil: .6 },
};
const darf = (S, x) => (!x.eq.length || x.eq.some(e => S.eq.includes(e))) && x.lvl <= S.lvl
  && !S.limits.some(l => x.flags.includes(l)) && !(S.quiet && x.flags.includes('j'));
const arbeit = S => Math.max(25, Math.min(50, [30, 40, 45][S.lvl - 1] + S.adj));

function trainingstyp(S, date) {
  const i = Math.max(0, S.days.filter(d => d < wtag(date)).length);
  return ['zirkel', 'kraft', 'ausdauer'][(i + wochenNr(date)) % 3];
}
function planFuer(S, date) {
  const r = rng(date), typ = trainingstyp(S, date), used = new Set(), figs = new Set(), geraete = new Set();
  const nimm = (m, mitGeraet) => {
    const c = UEB.filter(x => x.m === m && darf(S, x) && !used.has(x.id));
    if (!c.length) return null;
    const best = c.map(x => {
      const own = x.eq.find(e => S.eq.includes(e));
      return [x, r() + (own ? (mitGeraet ? .7 : -.5) : (mitGeraet ? 0 : .5)) + (own && geraete.has(own) ? -.3 : 0) + (figs.has(x.f) ? -1 : 0) + x.lvl / S.lvl * .3];
    }).sort((a, b) => b[1] - a[1])[0][0];
    used.add(best.id); figs.add(best.f);
    const own = best.eq.find(e => S.eq.includes(e)); if (own) geraete.add(own);
    return best;
  };
  const viele = (m, n) => { const l = []; for (let i = 0; i < n; i++) { const x = nimm(m, i % 2); if (x) l.push(x); } return l; };
  const M = S.min, warm = M <= 15 ? 2 : 3, cool = M <= 15 ? 1 : M <= 30 ? 2 : 3, main = M - warm - cool;
  const bloecke = [{ t: 'Aufwärmen', sek: 30, runden: 1, items: viele('warm', warm * 2), min: warm }];
  const bein = r() < .5 ? 'bein' : 'hinten', bein2 = bein === 'bein' ? 'hinten' : 'bein';
  let ausd;
  if (typ === 'zirkel') {
    const runden = Math.floor(main / 6);
    const l = [nimm(bein, 0), nimm('kardio', 0), nimm('zug', 1), nimm('druck', 0), nimm('kardio', 1), nimm('rumpf', 0)].filter(Boolean);
    bloecke.push({ t: 'Zirkel', runden, items: l, min: runden * l.length });
    ausd = main - runden * l.length;
  } else {
    const slots = main * (1 - TYP[typ].teil);
    let k = 5, runden = 1, d = 99;
    for (const a of [5, 6, 4]) for (const b of [1, 2, 3, 4, 5]) if (a * b < main && Math.abs(a * b - slots) < d) { d = Math.abs(a * b - slots); k = a; runden = b; }
    const muster = [bein, 'zug', 'druck', 'rumpf', bein2, 'druck'];
    const l = muster.slice(0, k).map((m, i) => nimm(m, i % 2)).filter(Boolean);
    const kraft = { t: 'Kraft', runden, items: l, min: runden * l.length };
    ausd = main - kraft.min;
    bloecke.push(kraft);
  }
  if (ausd > 0) {
    const g = ausd >= 4 ? viele('geraet', ausd >= 16 ? 2 : 1) : [];
    let b;
    if (g.length) b = { t: 'Ausdauer', am: true, runden: 1, items: g, sek: Math.round(ausd / g.length * 60), min: ausd };
    else {
      const l = viele('kardio', Math.min(4, ausd));
      if (!l.length) l.push(...UEB.filter(x => x.id === 'marsch'));
      b = { t: 'Ausdauer', runden: Math.ceil(ausd / l.length), items: l, max: ausd, min: ausd };
    }
    typ === 'ausdauer' ? bloecke.splice(1, 0, b) : bloecke.push(b);
  }
  bloecke.push({ t: 'Dehnen', sek: 30, runden: 1, items: viele('dehn', cool * 2), min: cool });
  // getauschte Übungen einsetzen
  const sw = S.swaps[date] || {};
  for (const b of bloecke) b.items = b.items.map(x => { const n = UID[sw[x.id]]; return n && darf(S, n) ? { ...n, orig: x.id } : { ...x, orig: x.id }; });
  return { date, typ, name: TYP[typ].n, bloecke, min: Math.round(bloecke.reduce((s, b) => s + b.min, 0)) };
}
function tausche(S, plan, orig) {
  const alle = plan.bloecke.flatMap(b => b.items), ist = alle.find(x => x.orig === orig);
  const c = UEB.filter(x => x.m === ist.m && darf(S, x)), i = c.findIndex(x => x.id === ist.id);
  for (let k = 1; k < c.length; k++) { const n = c[(i + k) % c.length]; if (!alle.some(x => x.id === n.id)) return n; }
  return null;
}
/* Ablauf für den Timer */
function schritte(S, plan) {
  const w = arbeit(S), out = [{ art: 'bereit', dur: 10 }];
  for (const b of plan.bloecke) {
    let n = 0;
    for (let r = 1; r <= b.runden; r++) for (const x of b.items) {
      if (b.max && n >= b.max) break;
      n++;
      out.push({ art: 'arbeit', x, dur: b.sek || w, block: b.t, runde: r, runden: b.runden, am: b.am });
      if (!b.sek) out.push({ art: 'pause', dur: 60 - w, block: b.t });
    }
  }
  return out;
}
/* Verbrauch über dem Ruheumsatz, in kcal */
const verbrauch = (plan, kg) => Math.round(plan.bloecke.reduce((s, b) => s + b.min * ({ Kraft: 3.5, Zirkel: 4.5, Ausdauer: 5.5 }[b.t] || 1.5), 0) / 60 * kg / 5) * 5;

/* ---------- Kalorien ---------- */
const gewicht = S => S.weights.length ? S.weights[S.weights.length - 1].kg : +S.w;
const bmiKg = (S, bmi) => bmi * (S.h / 100) ** 2;
function bedarf(S) {
  const kg = gewicht(S), basis = 10 * kg + 6.25 * S.h - 5 * S.age;
  const bmr = basis + ({ m: 5, w: -161 }[S.sex] ?? -78);
  const tdee = bmr * { sitz: 1.35, mix: 1.5, aktiv: 1.7 }[S.act] + S.days.length * S.min / 60 * 4 * kg / 7;
  let halten = '';
  if (S.age < 18) halten = 'Unter 18 rechnet die App ohne Kaloriendefizit. Abnehmen bitte nur mit ärztlicher Begleitung.';
  else if (S.schwanger) halten = 'In Schwangerschaft und Stillzeit rechnet die App ohne Kaloriendefizit. Training und Ernährung bitte ärztlich abstimmen.';
  else if (kg <= bmiKg(S, 18.5)) halten = 'Dein Gewicht liegt im Untergewicht. Die App rechnet deshalb ohne Defizit. Bitte ärztlich abklären.';
  else if (kg <= +S.goal) halten = 'Ziel erreicht. Der Plan hält ab jetzt dein Gewicht.';
  const boden = Math.max(bmr, { m: 1500, w: 1200 }[S.sex] ?? 1350);
  const wunsch = halten ? 0 : Math.min(S.pace === 'sanft' ? 300 : 500, tdee * .25);
  const kcal = Math.round(Math.max(boden, tdee - wunsch) / 10) * 10, def = Math.max(0, tdee - kcal);
  const proKg = Math.min(kg, bmiKg(S, 25));
  return { kg, bmr, tdee: Math.round(tdee / 10) * 10, kcal, def: Math.round(def / 10) * 10, halten, eiweiss: Math.round(proKg * 1.6 / 5) * 5,
    wochen: halten || def < 50 ? 0 : Math.ceil((kg - S.goal) * 7700 / (def * 7)), wasser: Math.max(6, Math.min(10, Math.round(kg * 30 / 250))) };
}

/* ---------- Essen ---------- */
const SLOTS = [['f', 'Frühstück', .25], ['m', 'Mittagessen', .34], ['a', 'Abendessen', .31], ['s', 'Snack', .1]];
const erlaubt = (S, typ) => { const no = { alles: '', veggie: 'F', vegan: 'FT' }[S.diet] + S.free.join(''); return REZ.filter(r => r.typ.includes(typ) && ![...no].some(c => r.tags.includes(c))); };
function menue(S, date) {
  const mo = montag(date), r = rng('essen' + mo), n = {}, last = {}, wo = wtag(date);
  let tag;
  for (let d = 0; d <= wo; d++) {
    tag = {};
    for (const [s] of SLOTS) {
      const c = erlaubt(S, s).filter(x => !Object.values(tag).includes(x.id));
      const p = c.map(x => [x.id, (n[x.id] || 0) * 10 + (last[x.id] === d - 1 ? 5 : 0) + r()]).sort((a, b) => a[1] - b[1])[0][0];
      tag[s] = p; n[p] = (n[p] || 0) + 1; last[p] = d;
    }
  }
  for (const [s] of SLOTS) { const o = S.meals[date + s]; if (o && erlaubt(S, s).some(x => x.id === o)) tag[s] = o; }
  return tag;
}
const runde = (i, g) => { const st = LM[i].st; if (st) { const h = i === 'ei' || i === 'wrap' ? 1 : .5; return Math.max(h, Math.round(g / st / h) * h) * st; } return g >= 100 ? Math.round(g / 10) * 10 : g >= 20 ? Math.round(g / 5) * 5 : Math.max(1, Math.round(g)); };
function portion(S, id, slot, kcal) {
  const r = RID[id], ziel = kcal * SLOTS.find(s => s[0] === slot)[2], f = Math.max(.6, Math.min(2.4, ziel / naehr(r.zut).k));
  let zut = r.zut.map(([i, g]) => [i, runde(i, g * f)]);
  // Rundung bei Stückware mit den übrigen Zutaten ausgleichen
  const n = naehr(zut).k, frei = zut.filter(([i]) => !LM[i].st), fk = naehr(frei).k;
  if (fk > 60) { const q = Math.max(.75, Math.min(1.3, (ziel - (n - fk)) / fk)); zut = zut.map(([i, g]) => [i, LM[i].st ? g : runde(i, g * q)]); }
  return { r, zut, n: naehr(zut) };
}
const tagesessen = (S, date) => { const b = bedarf(S), m = menue(S, date); return SLOTS.map(([s, name]) => ({ s, name, ...portion(S, m[s], s, b.kcal) })); };
function andereSpeise(S, date, slot) {
  const m = menue(S, date), c = erlaubt(S, slot), i = c.findIndex(x => x.id === m[slot]);
  for (let k = 1; k < c.length; k++) { const n = c[(i + k) % c.length]; if (!Object.values(m).includes(n.id)) return n.id; }
  return m[slot];
}
const BR = { .5: '½', 0: '' };
function menge(i, g) {
  const l = LM[i], st = l.st;
  if (!st) return g >= 1000 ? (g / 1000).toLocaleString('de-AT', { maximumFractionDigits: 2 }) + ' kg' : g + (/drink/.test(i) ? ' ml' : ' g');
  const n = g / st, z = Math.floor(n), t = (z || '') + BR[n - z];
  return /brot/.test(i) ? `${t} ${n > 1 ? 'Scheiben' : 'Scheibe'} (${g} g)` : i === 'ei' ? `${t} Stück` : `${t} Stück (${Math.round(g)} g)`;
}
function einkauf(S, von, tage) {
  const sum = {};
  for (let d = 0; d < tage; d++) for (const e of tagesessen(S, plus(von, d))) for (const [i, g] of e.zut) sum[i] = (sum[i] || 0) + g * S.people;
  const reg = {};
  for (const i in sum) (reg[LM[i].reg] ||= []).push([i, sum[i]]);
  return ['Obst und Gemüse', 'Kühlregal', 'Fleisch und Fisch', 'Brot', 'Tiefkühler', 'Vorrat'].filter(k => reg[k]).map(k => [k, reg[k].sort((a, b) => LM[a[0]].name.localeCompare(LM[b[0]].name, 'de'))]);
}
