/* Zeichnet die bewegten Übungsfiguren.
   Eine Pose: [Schulter x,y, Hüfte x,y, Fuß1 x,y, Hand1 x,y, Fuß2 x,y, Hand2 x,y]
   (Fuß2/Hand2 dürfen fehlen). Knie und Ellbogen werden daraus berechnet.
   Boden liegt bei y = 90. o.front = Ansicht von vorn, o.loop = Posen im Kreis,
   o.k = Kniefall umkehren, o.p = Zubehör, o.c = Krümmung des Rückens je Pose. */
const FIG = {
  stand:   { q: [[60,24,60,51,60,89,61,51,55,89,58,51],[60,23,60,50,60,89,61,50,55,89,58,50]] },
  squat:   { q: [[58,24,58,51,60,89,82,30],[66,43,48,66,60,89,92,42]] },
  ballwall:{ q: [[56,26,56,53,70,89,72,34],[56,42,56,69,70,89,72,50]], p:['ballwall'] },
  goblet:  { q: [[58,24,58,51,60,89,68,34],[66,43,48,66,60,89,75,52]] },
  jumpsq:  { q: [[66,43,48,66,60,89,54,62],[58,10,58,37,60,75,62,-8]] },
  lunge:   { q: [[60,27,60,54,76,89,62,53,44,89,58,53],[60,41,60,68,78,89,62,67,36,89,58,67]] },
  stepup:  { q: [[64,26,59,53,80,77,70,52,52,89,58,52],[80,13,79,40,80,77,86,38,74,77,72,38]], p:['step'] },
  calf:    { q: [[60,24,60,51,60,89,61,51],[60,17,60,44,60,82,61,44]] },
  wallsit: { q: [[40,43,40,70,60,89,52,66],[40,44,40,71,60,89,52,67]], p:['wall'] },
  hinge:   { q: [[60,24,60,51,60,89,63,51],[82,40,54,51,60,89,82,67]] },
  swing:   { q: [[82,42,54,54,62,89,60,62],[60,24,60,51,62,89,87,29]] },
  bridge:  { q: [[30,85,57,86,78,89,56,89],[30,85,54,69,78,89,56,89]] },
  ballcurl:{ q: [[30,85,55,74,92,62,56,89],[30,85,53,70,74,62,56,89]], p:['ballfoot'] },
  pushup:  { q: [[80,63,54,71,18,88,82,90],[82,80,55,82,18,88,82,90]] },
  kneepush:{ q: [[80,63,55,73,22,82,82,90],[83,80,57,82,22,82,82,90]] },
  incpush: { q: [[78,42,57,59,30,89,90,66],[87,54,64,67,30,89,90,66]], p:['chairR'] },
  pike:    { q: [[67,69,48,50,34,89,86,89],[75,78,54,59,34,89,88,90]] },
  dip:     { q: [[50,40,54,66,84,89,47,66],[50,55,54,81,84,89,47,66]], p:['chairL'] },
  bardip:  { q: [[60,20,60,47,46,72,62,47],[64,37,57,63,44,86,62,47]], p:['parallel'] },
  row:     { q: [[80,42,54,52,60,89,80,69],[80,42,54,52,60,89,66,56]] },
  bandrow: { q: [[58,24,58,51,60,89,85,30],[58,24,58,51,60,89,66,38]], p:['anchor'] },
  pullup:  { q: [[60,26,60,53,48,79,63,-2],[59,10,59,37,46,63,63,-2]], p:['bar'] },
  negpull: { q: [[59,10,59,37,46,63,63,-2],[60,26,60,53,48,79,63,-2]], p:['bar'] },
  hang:    { q: [[60,26,60,53,58,88,62,-2],[60,26,60,53,56,88,62,-2]], p:['bar'] },
  hangknee:{ q: [[60,26,60,53,57,88,62,-2],[58,26,61,53,80,62,62,-2]], p:['bar'] },
  incrow:  { q: [[66,64,42,74,8,88,68,36],[58,50,37,66,8,88,66,36]], p:['strap'] },
  proneRow:{ q: [[74,82,47,86,9,88,101,82],[73,76,47,86,9,87,84,72]] },
  curl:    { q: [[60,24,60,51,60,89,63,51],[60,24,60,51,60,89,71,29]] },
  press:   { q: [[60,24,60,51,60,89,67,23],[60,24,60,51,60,89,62,-3]] },
  tricep:  { q: [[60,24,60,51,60,89,70,31],[60,24,60,51,60,89,66,51]], p:['above'] },
  floorpress:{ q: [[30,84,57,86,78,89,32,72],[30,84,57,86,78,89,32,57]] },
  lateral: { front:1, q: [[60,24,60,51,66,89,67,51,54,89,53,51],[60,24,60,51,66,89,87,25,54,89,33,25]] },
  apart:   { front:1, q: [[60,24,60,51,66,89,70,32,54,89,50,32],[60,24,60,51,66,89,87,26,54,89,33,26]], p:['bandhands'] },
  plank:   { q: [[80,73,54,77,18,88,94,89],[80,72,54,76,18,88,94,89]] },
  sideplank:{ q: [[78,65,54,75,18,88,80,89,18,88,77,37],[78,67,54,81,18,88,80,89,18,88,77,39]] },
  climber: { q: [[80,63,54,69,18,88,82,90,60,82,82,90],[80,63,54,69,60,82,82,90,18,88,82,90]] },
  burpee:  { q: [[60,16,60,43,60,81,62,-10],[74,60,53,70,60,89,82,87],[80,63,54,71,18,88,82,90],[74,60,53,70,60,89,82,87]], loop:1 },
  crunch:  { q: [[30,84,57,86,76,89,46,74],[37,69,57,86,76,89,62,66]] },
  legraise:{ q: [[30,86,57,87,95,85,52,88],[30,86,57,87,62,49,52,88]] },
  deadbug: { q: [[30,86,57,87,94,82,30,58,76,64,8,80],[30,86,57,87,76,64,8,80,94,82,30,58]] },
  bicycle: { q: [[37,72,57,87,94,80,48,60,74,68,48,60],[37,72,57,87,74,68,48,60,94,80,48,60]] },
  twist:   { q: [[45,63,57,87,84,82,66,72],[45,63,57,87,84,82,46,86]] },
  superman:{ q: [[74,83,47,86,9,88,101,87],[72,75,47,86,10,76,98,64]] },
  birddog: { q: [[76,64,49,64,30,88,77,90,30,88,77,90],[76,64,49,64,11,62,103,57,30,88,77,90]] },
  donkey:  { q: [[76,64,49,64,30,88,77,90,30,88,77,90],[76,64,49,64,30,46,77,90,30,88,77,90]] },
  catcow:  { q: [[76,64,49,64,30,88,77,90],[76,64,49,64,30,88,77,90]], c:[7,-8] },
  rollout: { q: [[74,56,51,69,26,88,80,81],[86,74,61,76,26,88,108,83]], p:['wheel'] },
  highknee:{ q: [[60,24,59,51,59,89,74,36,68,66,50,46],[60,24,59,51,68,66,50,46,59,89,74,36]] },
  march:   { q: [[60,24,59,51,60,89,70,44,66,70,54,50],[60,24,59,51,66,70,54,50,60,89,70,44]] },
  run:     { q: [[64,23,58,50,78,83,52,46,40,76,82,34],[64,20,58,47,40,72,82,31,78,80,52,43]] },
  jack:    { front:1, q: [[60,24,60,51,63,89,67,51,57,89,53,51],[60,20,60,47,79,86,75,-4,41,86,45,-4]] },
  skater:  { front:1, q: [[44,29,46,56,44,89,62,46,24,82,30,50],[76,29,74,56,96,82,90,50,76,89,58,46]] },
  sidestep:{ front:1, q: [[56,33,56,60,62,89,60,44,50,89,52,44],[62,34,62,61,80,89,66,45,46,89,58,45]], p:['bandknee'] },
  box:     { q: [[58,26,56,53,70,89,92,28,46,89,68,30],[60,26,56,53,70,89,68,30,46,89,92,26]] },
  rope:    { q: [[60,24,60,51,60,89,71,46],[60,16,60,43,60,81,71,38]], p:['rope'] },
  stepper: { q: [[62,18,59,45,64,82,74,34,58,73,52,40],[62,18,59,45,64,73,52,40,58,82,74,34]], p:['pedals'] },
  bike:    { loop:1, q: [[60,26,46,49,62,85,82,40,62,69,82,40],[60,26,46,49,54,77,82,40,70,77,82,40],[60,26,46,49,62,69,82,40,62,85,82,40],[60,26,46,49,70,77,82,40,54,77,82,40]], p:['bike'] },
  rower:   { q: [[62,50,55,75,80,78,88,57],[32,50,42,75,80,78,52,60]], p:['rower'] },
  cross:   { loop:1, q: [[60,18,56,45,72,78,80,24,42,80,68,36],[60,18,56,45,58,83,74,30,56,74,74,30],[60,18,56,45,42,80,68,36,72,78,80,24],[60,18,56,45,56,74,74,30,58,83,74,30]], p:['cross'] },
  tread:   { q: [[64,18,58,45,76,80,52,42,42,72,80,32],[64,16,58,43,42,72,80,30,76,80,52,40]], p:['tread'] },
  tramp:   { q: [[60,20,60,47,60,81,72,38],[60,4,60,31,60,67,74,14]], p:['tramp'] },
  hula:    { front:1, q: [[60,24,54,51,68,89,84,32,52,89,36,32],[60,24,66,51,68,89,84,32,52,89,36,32]], p:['hoop'] },
  balance: { q: [[60,20,60,47,60,84,80,28,50,62,42,30],[61,20,60,47,60,84,80,26,50,60,42,32]], p:['pad'] },
  fold:    { q: [[60,24,60,51,60,89,62,51],[72,74,57,52,60,89,75,88]] },
  child:   { q: [[70,66,46,72,26,88,82,88],[62,82,38,77,26,88,89,89]] },
  cobra:   { q: [[72,82,47,87,8,88,78,90],[66,66,47,87,8,88,72,90]] },
  quad:    { q: [[60,24,60,51,60,89,72,38,50,62,51,49],[60,24,60,51,60,89,73,37,49,60,50,48]] },
  hipflex: { q: [[58,38,58,65,78,89,74,58,30,88,74,58],[62,42,62,69,78,89,78,62,30,88,78,62]] },
  chest:   { front:1, q: [[60,24,60,51,66,89,82,38,54,89,38,38],[60,23,60,51,66,89,87,18,54,89,33,18]] },
  sidebend:{ front:1, q: [[60,24,60,51,66,89,64,-3,54,89,52,50],[73,28,60,51,66,89,92,9,54,89,56,51]] },
  armcirc: { front:1, loop:1, q: [[60,24,60,51,66,89,72,-1,54,89,48,-1],[60,24,60,51,66,89,87,24,54,89,33,24],[60,24,60,51,66,89,70,49,54,89,50,49],[60,24,60,51,66,89,87,24,54,89,33,24]] },
  foam:    { q: [[34,68,58,80,80,89,40,60],[30,69,54,78,78,89,36,61]], p:['roll'] },
};

function joint(ax, ay, bx, by, l, s) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01;
  const h = Math.sqrt(Math.max(0, l * l - d * d / 4));
  return [(ax + bx) / 2 + s * h * dy / d, (ay + by) / 2 - s * h * dx / d];
}
const full = p => p.length > 8 ? p : [...p, p[4], p[5], p[6], p[7]];
const P = a => a.map(n => (+n).toFixed(1)).join(' ');

/* Inhalt des SVG für Figur f zum Fortschritt t (0…1) mit Handgerät g */
function figInner(name, t, g) {
  const f = FIG[name], q = f.q.map(full), n = q.length;
  const pos = f.loop ? t * n : t * (n - 1), i = Math.min(Math.floor(pos), f.loop ? n - 1 : n - 2);
  const a = q[i], b = q[(i + 1) % n], u = pos - i, m = a.map((v, j) => v + (b[j] - v) * u);
  const [sx, sy, hx, hy, f1x, f1y, g1x, g1y, f2x, f2y, g2x, g2y] = m;
  const fr = f.front, props = f.p || [], has = x => props.includes(x);
  const leg = (x, y, s) => { const k = joint(hx, hy, x, y, 19.5, s); return `M${P([hx, hy])}L${P(k)}L${P([x, y])}` + (y > 58 && Math.abs(x - k[0]) < 17 && y > k[1] ? `L${P([x + 6 * (fr ? s : 1), Math.min(y + 1, 90)])}` : ''); };
  const arm = (x, y, s) => { const e = joint(sx, sy, x, y, 14, s); return `M${P([sx, sy])}L${P(e)}L${P([x, y])}`; };
  const tl = Math.hypot(sx - hx, sy - hy) || 1, nx = sx + (sx - hx) / tl * 11, ny = sy + (sy - hy) / tl * 11;
  const c = f.c ? f.c[0] + (f.c[1] - f.c[0]) * t : 0, two = f.q[0].length > 8;
  const S = (d, k) => `<path d="${d}" class="${k}"/>`, R = (x, y, w, h, k = 'pr', r = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${k}"/>`;
  let back = '', front = '';
  if (has('step')) back += R(70, 79, 34, 12);
  if (has('wall')) back += R(28, -6, 5, 97);
  if (has('ballwall')) back += R(26, -6, 5, 97) + `<circle cx="42" cy="${hy - 8}" r="11" class="pr"/>`;
  if (g === 'chair') back += S('M46 73H24V90M44 73V90M24 73V46', 'pl');
  if (has('chairR')) back += S('M84 68H108V90M86 68V90M108 68V44', 'pl');
  if (has('chairL')) back += S('M50 68H26V90M48 68V90M26 68V44', 'pl');
  if (has('parallel')) back += S('M44 49H82M50 49V90M76 49V90', 'pl');
  if (has('bar')) back += S('M34 -2H92', 'pl');
  if (has('strap')) back += g === 'table' ? S('M46 34H96M92 34V90', 'pl') : S(`M${P([g1x, g1y])}L72 -14`, 'bd');
  if (has('anchor')) back += S(`M114 6V62`, 'pl') + S(`M${P([g1x, g1y])}L114 32`, 'bd');
  if (has('above')) back += S(`M${P([g1x, g1y])}L72 -13`, 'bd') + S('M58 -13H86', 'pl');
  if (has('ballfoot')) back += `<circle cx="${f1x - 2}" cy="77" r="13" class="pr"/>`;
  if (has('roll')) back += `<circle cx="42" cy="82" r="8" class="pr"/>`;
  if (has('pedals')) back += S(`M${P([f1x - 5, f1y + 3])}h14M${P([f2x - 5, f2y + 3])}h14`, 'pl') + S('M44 90H86M66 90V80', 'pl');
  if (has('bike')) back += S('M38 51H54M46 51L56 77L84 77M82 90L84 77L80 40H88M56 77L44 90M36 90H92', 'pl') + '<circle cx="62" cy="77" r="6" class="pl"/>';
  if (has('rower')) back += S('M20 84H92M84 84V66', 'pl') + S(`M${P([g1x, g1y])}L88 66`, 'bd');
  if (has('cross')) back += S(`M${P([f1x - 6, f1y + 2])}h15M${P([f2x - 6, f2y + 2])}h15M34 90H96M90 90L${P([g1x, g1y])}M90 90L${P([g2x, g2y])}`, 'pl');
  if (has('tread')) back += R(26, 83, 70, 7) + S('M92 84L98 38H88', 'pl');
  if (has('tramp')) back += S(`M34 84Q60 ${t < .3 ? 88 : 83} 86 84M38 84V91M82 84V91`, 'pl');
  if (has('pad')) back += R(44, 86, 34, 5);
  if (has('rope')) back += `<ellipse cx="66" cy="${46 - 12 * t}" rx="${36}" ry="${46 - 6 * t}" class="bd"/>`;
  if (has('hoop')) front += `<ellipse cx="${60 + (hx - 60) * .5}" cy="${hy - 6}" rx="27" ry="6" class="bd"/>`;
  if (has('wheel')) front += `<circle cx="${g1x}" cy="83" r="7" class="pr"/>`;
  if (has('bandhands')) front += S(`M${P([g1x, g1y])}L${P([g2x, g2y])}`, 'bd');
  if (has('bandknee')) front += S(`M${P([(hx + f1x) / 2 + 3, 75])}L${P([(hx + f2x) / 2 - 3, 75])}`, 'bd');
  const hands = two ? [[g1x, g1y], [g2x, g2y]] : [[g1x, g1y]];
  if (g === 'db') for (const [x, y] of hands) front += S(`M${P([x - 5, y])}h10`, 'pl') + R(x - 8, y - 4, 4, 8, 'pr', 1) + R(x + 4, y - 4, 4, 8, 'pr', 1);
  if (g === 'kb') front += `<circle cx="${g1x}" cy="${g1y + 6}" r="6" class="pr"/>`;
  if (g === 'med') front += `<circle cx="${g1x + 2}" cy="${g1y}" r="7" class="pr"/>`;
  if (g === 'pack') front += R(sx - 14, sy + 2, 11, 18, 'pr', 4);
  if (g === 'ankle') front += `<circle cx="${f1x}" cy="${f1y - 5}" r="4" class="pr"/><circle cx="${f2x}" cy="${f2y - 5}" r="4" class="pr"/>`;
  if (g === 'band') for (const [x, y] of hands) back += S(`M${P([x, y])}L${P([f1x, Math.min(f1y + 1, 90)])}`, 'bd');
  if (g === 'loop') { const k = joint(hx, hy, f1x, f1y, 19.5, 1); front += `<ellipse cx="${(k[0] * 2 + hx) / 3}" cy="${(k[1] * 2 + hy) / 3}" rx="4" ry="7" class="bd"/>`; }
  if (g === 'glide') back += `<ellipse cx="${f1x}" cy="90" rx="8" ry="2" class="pr"/><ellipse cx="${f2x}" cy="90" rx="8" ry="2" class="pr"/>`;
  if (g === 'grip') front += S(`M${P([g1x - 6, 90])}v-5h12v5`, 'pl');
  if (g === 'ballback') back += '<circle cx="50" cy="77" r="13" class="pr"/>';
  const mid = `Q${P([(sx + hx) / 2, (sy + hy) / 2 + c * 1.6])} `;
  return S('M-2 91.5H122', 'gr') + back + (two ? S(leg(f2x, f2y, fr ? -1 : 1), 'b2') + S(arm(g2x, g2y, fr ? 1 : -1), 'b2') : '')
    + S(leg(f1x, f1y, 1), 'b1') + S(`M${P([hx, hy])}${mid}${P([sx, sy])}`, 'bt') + `<circle cx="${nx.toFixed(1)}" cy="${ny.toFixed(1)}" r="6.8" class="hd"/>`
    + S(arm(g1x, g1y, -1), 'ol') + S(arm(g1x, g1y, -1), 'b1') + front;
}
const figSvg = (x, t = 1, cls = '') => `<svg class="fig ${cls}" viewBox="-4 -18 128 112" data-f="${x.f}" data-g="${x.g || ''}" aria-hidden="true">${figInner(x.f, t, x.g)}</svg>`;

/* Bewegung: alle sichtbaren svg.move laufen in einer Schleife */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let last = 0;
  const tick = now => {
    requestAnimationFrame(tick);
    if (now - last < 32 || still.matches) return;
    last = now;
    for (const s of document.querySelectorAll('svg.move')) {
      const f = FIG[s.dataset.f], fast = /run|rope|highknee|climber|jack|tread|box|tramp|bike|bicycle/.test(s.dataset.f), T = f.loop ? (s.dataset.f === 'burpee' ? 3600 : 1700) : fast ? 850 : 3000;
      const u = now % T / T;
      s.innerHTML = figInner(s.dataset.f, f.loop ? u : (1 - Math.cos(u * 2 * Math.PI)) / 2, s.dataset.g);
    }
  };
  requestAnimationFrame(tick);
})();
