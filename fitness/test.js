// Prüft die Logik: node test.js
const fs = require('fs'), assert = require('assert');
const src = ['figur.js', 'uebungen.js', 'rezepte.js', 'logik.js'].map(f => fs.readFileSync(__dirname + '/' + f, 'utf8')).join('\n');
globalThis.matchMedia = () => ({ matches: false }); globalThis.requestAnimationFrame = () => 0;
new Function('assert', src + `
const ids = Object.keys(GNAME);
for (const x of UEB) { assert(FIG[x.f], x.id); assert(!/NaN/.test(figInner(x.f, .4, x.g)), x.id); for (const e of x.eq) assert(ids.includes(e), x.id + e); }
for (const g of ids) assert(UEB.some(x => x.eq.includes(g)), 'Gerät ohne Übung: ' + g);
assert.equal(new Set(UEB.map(x => x.id)).size, UEB.length);
let n = 0, zu = 0, dev = 0, all = 0;
const r = rng('test');
for (let k = 0; k < 6000; k++) {
  const S = START(); S.done = true;
  S.eq = ids.filter(() => r() < [0, .15, .5, 1][k % 4]); S.lvl = 1 + k % 3; S.min = [15, 20, 30, 45][Math.floor(r() * 4)];
  S.limits = ['K', 'R', 'S', 'H'].filter(() => r() < .3); S.quiet = r() < .5; S.days = [0,1,2,3,4,5,6].filter(() => r() < .5);
  const date = plus('2026-12-28', Math.floor(r() * 400)), p = planFuer(S, date), l = p.bloecke.flatMap(b => b.items);
  assert(Math.abs(p.min - S.min) <= 0.5, 'Dauer ' + p.min + '/' + S.min);
  { const o = l.filter(x => x.id !== 'marsch'); assert.equal(new Set(o.map(x => x.id)).size, o.length, 'doppelt'); }
  for (const x of l) { if (x.id !== 'marsch') assert(darf(S, x), x.id); }
  assert(p.bloecke.every(b => b.items.length), JSON.stringify(p));
  assert(l.some(x => /kardio|geraet/.test(x.m)) && l.some(x => /bein|hinten|druck|zug|rumpf/.test(x.m)), 'kein Mix');
  const sek = schritte(S, p).reduce((s, x) => s + x.dur, 0) - 10; assert(Math.abs(sek - S.min * 60) <= 60, 'Timer ' + sek + ' ' + S.min);
  const o = l[4]; const t = tausche(S, p, o.orig); if (t) { S.swaps[date] = { [o.orig]: t.id }; assert(planFuer(S, date).bloecke.flatMap(b => b.items).some(x => x.id === t.id)); }
}
let ab = [], pr = {};
for (let k = 0; k < 4000; k++) {
  const S = START(); Object.assign(S, { sex: ['m', 'w', 'd'][k % 3], age: 18 + Math.floor(r() * 60), h: 150 + Math.floor(r() * 50), diet: ['alles', 'veggie', 'vegan'][Math.floor(r() * 3)], free: ['L', 'G', 'N'].filter(() => r() < .3), act: ['sitz', 'mix', 'aktiv'][Math.floor(r() * 3)] });
  S.w = Math.round(bmiKg(S, 22 + r() * 16)); S.goal = Math.round(bmiKg(S, 21));
  const b = bedarf(S), date = plus('2026-12-28', k % 30), e = tagesessen(S, date), s = e.reduce((s, x) => s + x.n.k, 0);
  assert(b.kcal >= Math.floor(b.bmr / 10) * 10 && b.def <= 510); assert.equal(new Set(e.map(x => x.r.id)).size, 4);
  ab.push(Math.abs(s - b.kcal) / b.kcal); (pr[S.diet] ||= []).push(e.reduce((s, x) => s + x.n.p, 0) / b.eiweiss);
  assert(einkauf(S, date, 7).length > 3);
}
ab.sort((a, b) => a - b); console.log('kcal-Abweichung median', ab[2000].toFixed(3), 'p95', ab[3800].toFixed(3), 'max', ab.at(-1).toFixed(3));
for (const d in pr) { pr[d].sort((a, b) => a - b); console.log(d, 'Eiweiß/Ziel p10', pr[d][Math.floor(pr[d].length * .1)].toFixed(2), 'median', pr[d][pr[d].length >> 1].toFixed(2)); }
const S = Object.assign(START(), { sex: 'm', age: 45, h: 180, w: 95, goal: 82, lvl: 2 });
console.log(bedarf(S)); for (const d of [0, 2, 4]) { const p = planFuer(S, plus('2026-12-28', d)); console.log(p.name, p.min, verbrauch(p, 95), p.bloecke.map(b => b.t + ' ' + b.runden + 'x: ' + b.items.map(x => x.name).join(', ')).join(' | ')); }
S.age = 16; assert(bedarf(S).def === 0 || bedarf(S).halten); 
console.log('alles in Ordnung');
`)(assert);
