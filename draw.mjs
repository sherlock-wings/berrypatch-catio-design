import * as P from './design.mjs';
const { D, T, F } = P;
export const inch = v => {
  const s = Math.round(v * 16), w = Math.floor(s / 16); let n = s % 16, d = 16;
  while (n && n % 2 === 0) { n /= 2; d /= 2; }
  return n ? (w ? `${w}-${n}/${d}` : `${n}/${d}`) : `${w}`;
};
const r = v => +v.toFixed(1);
class Svg {
  constructor(w, h, title) { this.w = w; this.h = h; this.title = title; this.o = []; }
  poly(pts, c) { this.o.push(`<polygon class="${c}" points="${pts.map(p => p.map(r).join()).join(' ')}"/>`); return this; }
  path(d, c) { this.o.push(`<path class="${c}" d="${d}"/>`); return this; }
  line(a, b, c) { this.o.push(`<line class="${c}" x1="${r(a[0])}" y1="${r(a[1])}" x2="${r(b[0])}" y2="${r(b[1])}"/>`); return this; }
  circ(p, rad, c) { this.o.push(`<circle class="${c}" cx="${r(p[0])}" cy="${r(p[1])}" r="${r(rad)}"/>`); return this; }
  text(p, s, c = 'tx', a = 'middle') { this.o.push(`<text class="${c}" x="${r(p[0])}" y="${r(p[1])}" text-anchor="${a}">${s}</text>`); return this; }
  note(p, q, s, a = 'start') { // leader from q (the thing) to p (the words)
    this.line(p, q, 'ld'); this.circ(q, 2.2, 'dot');
    return this.text([p[0] + (a === 'start' ? 4 : a === 'end' ? -4 : 0), p[1] + (a === 'middle' ? (q[1] < p[1] ? 15 : -4) : 5)], s, 'tx', a);
  }
  arrow(a, b, c = 'air') {
    const t = Math.atan2(b[1] - a[1], b[0] - a[0]), k = 8;
    this.line(a, b, c);
    return this.poly([b, [b[0] - k * Math.cos(t - .45), b[1] - k * Math.sin(t - .45)], [b[0] - k * Math.cos(t + .45), b[1] - k * Math.sin(t + .45)]], c + 'h');
  }
  toString() { return `<svg viewBox="0 0 ${this.w} ${this.h}" role="img" aria-label="${this.title}">${this.o.join('')}</svg>`; }
}
// Flat view: a = along, z = up, in inches.
class Flat extends Svg {
  constructor(w, h, title, ox, oy, s, flip = 0) { super(w, h, title); Object.assign(this, { ox, oy, s, flip }); }
  p(a, z) { return [this.ox + (this.flip ? this.flip - a : a) * this.s, this.oy - z * this.s]; }
  box(a0, a1, z0, z1, c) { return this.poly([this.p(a0, z0), this.p(a1, z0), this.p(a1, z1), this.p(a0, z1)], c); }
  pg(pts, c) { return this.poly(pts.map(q => this.p(...q)), c); }
  seg(a, b, c) { return this.line(this.p(...a), this.p(...b), c); }
  // Dimension chains. px = screen position of the dimension line.
  hdim(as, py, from) {
    const xs = as.map(a => [this.p(a, 0)[0], a]).sort((m, n) => m[0] - n[0]); let low = false;
    xs.forEach(([x]) => { if (from !== undefined) this.line([x, from], [x, py + Math.sign(py - from) * 4], 'ex'); this.line([x - 3, py + 3], [x + 3, py - 3], 'dm'); });
    this.line([xs[0][0], py], [xs.at(-1)[0], py], 'dm');
    for (let i = 1; i < xs.length; i++) {
      const g = xs[i][0] - xs[i - 1][0], s = inch(Math.abs(xs[i][1] - xs[i - 1][1])), tight = g < s.length * 7.5 + 4;
      low = tight && !low; this.text([(xs[i][0] + xs[i - 1][0]) / 2, py + (low ? 17 : -5)], s, 'dt');
    }
    return this;
  }
  vdim(zs, px, from, side = 1) {
    const ys = zs.map(z => [this.p(0, z)[1], z]).sort((m, n) => m[0] - n[0]);
    ys.forEach(([y]) => { if (from !== undefined) this.line([from, y], [px + Math.sign(px - from) * 4, y], 'ex'); this.line([px - 3, y + 3], [px + 3, y - 3], 'dm'); });
    this.line([px, ys[0][0]], [px, ys.at(-1)[0]], 'dm');
    for (let i = 1; i < ys.length; i++) this.text([px + side * 6, (ys[i][0] + ys[i - 1][0]) / 2 + 5], inch(ys[i - 1][1] - ys[i][1]), 'dt', side > 0 ? 'start' : 'end');
    return this;
  }
}
// 3D view from the front, yard-side corner. Nearest corner is X 30, Y 0.
class Iso extends Svg {
  constructor(w, h, title, ox, oy, s) { super(w, h, title); Object.assign(this, { ox, oy, s, items: [] }); }
  p(x, y, z) { return [this.ox + (y - (30 - x)) * .866 * this.s, this.oy - (z + (y + 30 - x) * .5) * this.s]; }
  pg(pts, c) { return this.poly(pts.map(q => this.p(...q)), c); }
  add(m, c = 'wd', [dx, dy, dz] = [0, 0, 0]) { this.items.push({ x0: m.x0 + dx, x1: m.x1 + dx, y0: m.y0 + dy, y1: m.y1 + dy, z0: m.z0 + dz, z1: m.z1 + dz, c, slope: m.slope, dz, holes: m.holes || [], dx }); return this; }
  flush() {
    const it = this.items, e = .02, n = it.length, done = new Set();
    const behind = (a, b) => a.x1 <= b.x0 + e || a.y0 >= b.y1 - e || a.z1 <= b.z0 + e;
    const must = it.map((a, i) => it.map((b, j) => j).filter(j => j !== i && behind(it[j], a) && !behind(a, it[j])));
    const visit = (i, st) => { if (done.has(i) || st.has(i)) return; st.add(i); must[i].forEach(j => visit(j, st)); done.add(i); this.draw(it[i]); };
    for (let i = 0; i < n; i++) visit(i, new Set());
    this.items = []; return this;
  }
  draw(b) {
    const { x0, x1, y0, y1, z0, z1, c, slope, dz, dx } = b;
    const a = x => slope ? P.topAt(x - dx) + dz : z1, lo = x => slope ? a(x) - (slope === true ? 1.52 : slope) : z0;
    this.pg([[x0, y0, a(x0)], [x1, y0, a(x1)], [x1, y1, a(x1)], [x0, y1, a(x0)]], c + ' f1');
    this.pg([[x0, y0, lo(x0)], [x1, y0, lo(x1)], [x1, y0, a(x1)], [x0, y0, a(x0)]], c + ' f2');
    this.pg([[x1, y0, lo(x1)], [x1, y1, lo(x1)], [x1, y1, a(x1)], [x1, y0, a(x1)]], c + ' f3');
    for (const h of b.holes) this.pg(h.f === 'end' ? [[h.a0 + dx, y0, h.z0 + dz], [h.a1 + dx, y0, h.z0 + dz], [h.a1 + dx, y0, h.z1 + dz], [h.a0 + dx, y0, h.z1 + dz]]
      : h.f === 'yard' ? [[x1, h.a0, h.z0 + dz], [x1, h.a1, h.z0 + dz], [x1, h.a1, h.z1 + dz], [x1, h.a0, h.z1 + dz]]
      : [[h.x0, h.y0, z1], [h.x1, h.y0, z1], [h.x1, h.y1, z1], [h.x0, h.y1, z1]], h.c || 'hole');
  }
  note3(p, q, s, a) { return this.note(p, this.p(...q), s, a); }
}
const W = D.W, L = D.L;
const floor = { x0: T, x1: W - T, y0: T, y1: L - T, z0: 5.03, z1: 5.5, holes: P.floorVents.map(v => ({ ...v, c: 'mesh' })) };
const kind = { win: 'glass', vent: 'mesh', cat: 'hole', door: 'ply2' };
const yardHoles = [...P.openings.yard.filter(o => o.kind !== 'door').map(o => ({ ...o, f: 'yard', c: kind[o.kind] }))];
const doorHoles = [{ ...P.door, f: 'yard', c: 'ply2' }, { ...P.doorWindow, f: 'yard', c: 'glass' }];
const doorOpening = [{ ...P.openings.yard[0], f: 'yard', c: 'hole' }];
const endHoles = g => P.openings.end.map(o => ({ ...o, f: 'end', c: g && o.kind === 'win' ? 'glass' : 'hole' }));
const bare = h => h.map(o => ({ ...o, c: 'hole' }));
const skin = {
  house: { x0: 0, x1: T, y0: 0, y1: L, z0: 3.5, z1: 44.5 },
  yard: { x0: W - T, x1: W, y0: 0, y1: L, z0: 3.5, z1: 39.5 },
  front: { x0: T, x1: W - T, y0: 0, y1: T, z0: 3.5, z1: 44.4, slope: 41 },
  back: { x0: T, x1: W - T, y0: L - T, y1: L, z0: 3.5, z1: 44.4, slope: 41 },
};
function endPanel(g, y, at, c) { // sloped top, flat bottom
  const q = (x, z) => [x, y, z];
  g.pg([q(T, 3.5), q(W - T, 3.5), q(W - T, P.topAt(W - T)), q(T, P.topAt(T))].map(([x, yy, z]) => [x + at[0], yy + at[1], z + at[2]]), c + ' f2');
}
function shell(g, { lid = true, glazed = true, pull = 0, door = true } = {}) {
  P.skids.forEach(s => g.add(s, 'pt')); P.cross.forEach(s => g.add(s, 'pt')); g.add(floor, 'ply'); g.flush();
  g.add(skin.house, 'ply'); g.flush(); endPanel(g, L - T, [0, 0, 0], 'ply');
  if (!lid) {
    [...P.frame, ...P.ledges].forEach(b => g.add(b)); g.flush();
  }
  endPanel(g, -pull * .7, [0, 0, 0], 'ply');
  for (const h of endHoles(glazed)) g.pg([[h.a0, -pull * .7, h.z0], [h.a1, -pull * .7, h.z0], [h.a1, -pull * .7, h.z1], [h.a0, -pull * .7, h.z1]], h.c);
  g.add({ ...skin.yard, holes: [...(glazed ? yardHoles : bare(yardHoles)), ...(door ? doorHoles : doorOpening)] }, 'ply', [pull, 0, 0]); g.flush();
}
function hardware(g) {
  P.handles.filter(h => h.y0 < 0).forEach(h => g.add(h)); g.flush();
  g.pg([[0.8, 0, 19.5], [10.7, 0, 19.5], [10.7, -5, 18], [0.8, -5, 18]], 'wd f1');
}
function lid(g, dz = 0) {
  const z = x => P.topAt(x) + dz, x0 = -1, x1 = 34, y0 = -3, y1 = 57;
  const fr = [[0, 0], [30, 0]];
  g.pg([[0, 0, z(0)], [30, 0, z(30)], [30, 0, z(30) + 1.5], [0, 0, z(0) + 1.5]], 'wd f2');
  g.pg([[30, 0, z(30)], [30, 54, z(30)], [30, 54, z(30) + 1.5], [30, 0, z(30) + 1.5]], 'wd f3');
  const u = x => z(x) + 1.5, t = x => z(x) + 1.95;
  g.pg([[x0, y0, u(x0)], [x1, y0, u(x1)], [x1, y0, t(x1)], [x0, y0, t(x0)]], 'roof f2');
  g.pg([[x1, y0, u(x1)], [x1, y1, u(x1)], [x1, y1, t(x1)], [x1, y0, t(x1)]], 'roof f3');
  g.pg([[x0, y0, t(x0)], [x1, y0, t(x1)], [x1, y1, t(x1)], [x0, y1, t(x0)]], 'roof f1');
}
const isoFrame = (w, h, title, s = 4.5, ox = 150, oy) => new Iso(w, h, title, ox, oy ?? h - 24, s);
export const dwg = {};
dwg.hero = () => { const g = isoFrame(440, 420, 'The finished catio seen from the front and yard side', 4.3, 145, 408); shell(g); hardware(g); lid(g); return g; };
dwg.overall = () => {
  const g = isoFrame(480, 470, 'Overall view with main sizes', 4.2, 190, 424); shell(g); hardware(g); lid(g);
  const A = (a, b, s, off, anchor = 'middle') => { const p = g.p(...a), q = g.p(...b); g.line(p, q, 'dm'); g.circ(p, 2, 'dmd'); g.circ(q, 2, 'dmd'); g.text([(p[0] + q[0]) / 2 + off[0], (p[1] + q[1]) / 2 + off[1]], s, 'dt', anchor); };
  A([0, -6, 0], [30, -6, 0], '30 wide', [-12, 22], 'end'); A([36, 0, 0], [36, 54, 0], '54 long', [12, 22], 'start');
  A([34, 61, 0], [34, 61, 41.4], '41-1/2', [7, 5], 'start');
  A([-1, -6, 0], [-1, -6, 46.6], '46-1/2', [-8, 0], 'end');
  g.text([468, 24], 'Front end and yard side', 'tx', 'end'); return g;
};
function elevation(kindName, flip) {
  const end = kindName === 'end', len = end ? W : L, s = end ? 7 : 5.6;
  const g = new Flat(480, end ? 440 : 400, `${flip ? 'Back or house' : 'Front or yard'} side with opening sizes`, end ? (flip ? 128 : 136) : 66, end ? 372 : 318, s, flip ? len : 0);
  const yd = kindName === 'yard', hs = kindName === 'house';
  if (end) P.skids.forEach(k => g.box(k.x0, k.x1, 0, 3.5, 'pt')); else g.pg([[0, 2.5], [2.5, 0], [L - 2.5, 0], [L, 2.5], [L, 3.5], [0, 3.5]], 'pt');
  const tp = end ? a => P.topAt(a) : () => (yd ? 39.5 : 44.5);
  g.pg([[0, 3.5], [len, 3.5], [len, tp(len)], [0, tp(0)]], 'ply');
  if (end) { g.pg([[0, 44.5], [30, 39.5], [30, 41], [0, 46]], 'wd'); g.pg([[-1, 46.17], [34, 40.33], [34, 40.8], [-1, 46.6]], 'roof'); }
  else { if (yd) g.box(0, L, 39.5, 41, 'wd'); g.box(-3, L + 3, yd ? 40.3 : 46, yd ? 41.4 : 46.6, 'roof'); }
  if (hs) g.box(0, L, 44.5, 46, 'wd');
  if (yd) { const d = P.door; g.box(d.a0, d.a1, d.z0, d.z1, 'ply2'); const w = P.doorWindow; g.box(w.a0, w.a1, w.z0, w.z1, 'glass'); }
  for (const o of P.openings[kindName]) if (o.kind !== 'door') g.box(o.a0, o.a1, o.z0, o.z1, kind[o.kind]);
  if (end) { P.handles.slice(0, 2).forEach(h => { g.box(h.x0, h.x1, h.z0, h.z1, 'wd'); }); g.pg([[.8, 18], [10.7, 18], [10.7, 19.5], [.8, 19.5]], 'wd'); }
  const bot = g.oy + 8, rx = Math.max(g.p(0, 0)[0], g.p(len, 0)[0]), lx = Math.min(g.p(0, 0)[0], g.p(len, 0)[0]);
  const A = P.openings[kindName];
  if (end) {
    g.hdim([0, 2.25, 9.25, 11.75, 27.75, 30], bot + 18, bot - 6); g.hdim([0, 30], bot + 56, bot - 6);
    g.vdim([0, 3.5, 8, 18, 25.5, 35.5], flip ? lx - 12 : rx + 22, flip ? lx : rx, flip ? -1 : 1);
    g.vdim([3.5, 7.5, 15.5], flip ? rx + 14 : lx - 14, flip ? rx : lx, flip ? 1 : -1); 
    g.vdim([0, 44.5], flip ? rx + 60 : lx - 60, flip ? rx : lx, flip ? 1 : -1);
    g.vdim([0, 39.5], flip ? lx - 58 : rx + 76, flip ? lx : rx, flip ? -1 : 1);
  } else if (yd) {
    g.hdim([0, 15, 39, 54], bot + 18, bot - 6); g.hdim([0, 54], bot + 50, bot - 6);
    g.hdim([0, 3, 13, 17, 37, 41, 51, 54], g.p(0, 42.5)[1] - 12);
    g.vdim([0, 3.5, 7, 21, 25.5, 35.5, 39.5], rx + 24, rx); g.vdim([35, 38], lx - 14, lx, -1);
    g.text(g.p(27, 13), 'Service door', 'tx');
  } else {
    g.hdim([0, 5, 23, 31, 49, 54], bot + 18, bot - 6); g.hdim([0, 54], bot + 50, bot - 6);
    g.vdim([0, 3.5, 39, 42, 44.5], rx + 24, rx); g.text(g.p(27, 22), 'Solid wall, two screened vents', 'tx');
  }
  return g;
}
dwg.front = () => elevation('end', 0); dwg.back = () => elevation('end', 1);
dwg.yard = () => elevation('yard', 0); dwg.house = () => elevation('house', 1);
function framing(wall) {
  const end = wall === 'end', len = end ? W : L, g = new Flat(480, end ? 400 : 350, `${wall} wall framing`, end ? 110 : 60, end ? 350 : 300, end ? 7 : 5.8);
  const pick = end ? P.frame.filter(m => Math.abs(m.y0 - T) < .01) : wall === 'yard' ? P.frame.filter(m => Math.abs(m.x1 - (W - T)) < .01) : P.frame.filter(m => Math.abs(m.x0 - T) < .01);
  for (const b of pick) {
    if (end && b.y1 > 3) { if (b.n.includes('Long')) g.box(b.x0, b.x1, b.z0, b.z1, 'wd2'); continue; }
    const [a0, a1] = end ? [b.x0, b.x1] : [b.y0, b.y1];
    if (b.slope) g.pg([[a0, P.topAt(a0) - 1.52], [a1, P.topAt(a1) - 1.52], [a1, P.topAt(a1)], [a0, P.topAt(a0)]], 'wd');
    else if (!(end && b.n.startsWith('Long'))) g.box(a0, a1, b.z0, b.z1, b.stock === '2x4' ? 'wd2' : 'wd');
  }
  g.box(end ? T : T, len - T, 5.03, 5.5, 'ply'); const rx = g.p(len, 0)[0], lx = g.p(0, 0)[0], b = g.p(0, 5)[1];
  if (end) {
    g.hdim([T, 9.75, 11.25, W - T], b + 24, b); g.vdim([7, 15.5, 17, 21, 24.5, 35.5, 37], lx - 14, lx, -1); g.vdim([7, 18, 19.5], rx + 14, rx); g.vdim([21, 24.5, 38], rx + 14, rx);
    g.text(g.p(15, 22.1), '2x4 end rail', 'tx'); g.text(g.p(20, 12), 'window', 'txm'); g.text(g.p(20, 30), 'window', 'txm'); g.text(g.p(5.8, 11), 'door', 'txm');
  } else if (wall === 'yard') {
    g.hdim([T, 13.5, 15, 39, 40.5, L - T], b + 24, b); g.vdim([5.5, 7, 21, 22.5, 25.5, 38, 39.5], rx + 14, rx); g.text(g.p(27, 13), 'service door', 'txm'); g.text(g.p(27, 30), 'window', 'txm');
  } else { g.hdim([T, 26.25, 27.75, L - T], b + 24, b); g.vdim([5.5, 7, 21, 22.5, 43, 44.5], rx + 14, rx); }
  return g;
}
dwg.frEnd = () => framing('end'); dwg.frYard = () => framing('yard'); dwg.frHouse = () => framing('house');
// Plans: along = Y left to right, house side at the top.
const plan = (title, h = 300) => { const g = new Flat(480, h, title, 60, 40, 6.2); g.p = (y, x) => [g.ox + y * g.s, g.oy + x * g.s]; return g; };
const vx = (g, xs, px, from, side = 1) => { const ys = xs.map(x => [g.p(0, x)[1], x]); ys.forEach(([y]) => { g.line([from, y], [px, y], 'ex'); g.line([px - 3, y + 3], [px + 3, y - 3], 'dm'); }); g.line([px, ys[0][0]], [px, ys.at(-1)[0]], 'dm'); for (let i = 1; i < ys.length; i++) g.text([px + side * 6, (ys[i][0] + ys[i - 1][0]) / 2 + 5], inch(ys[i][1] - ys[i - 1][1]), 'dt', side > 0 ? 'start' : 'end'); };
dwg.planLower = () => {
  const g = plan('Lower floor seen from above'); g.box(0, L, 0, W, 'wall'); g.box(1.84, L - 1.84, 1.84, W - 1.84, 'ply');
  P.skids.forEach(k => [k.x0, k.x1].forEach(x => g.seg([0, x], [L, x], 'hid')));
  P.floorVents.forEach(v => g.box(v.y0, v.y1, v.x0, v.x1, 'mesh'));
  g.box(22, 44, 2.6, 11.85, 'wd'); for (let i = 1; i < 7; i++) g.seg([22 + i * 3.13, 2.6], [22 + i * 3.13, 11.85], 'ln');
  for (const y of [0, L - 1.84]) { g.box(y, y + 1.84, 2.25, 9.25, 'hole'); g.box(y, y + 1.84, 11.75, 27.75, 'glass'); } g.box(15, 39, W - 1.84, W, 'ply2');
  g.text(g.p(33, 8.2), 'ramp, rises to the right', 'tx'); g.text(g.p(27, 26), 'service door side', 'tx'); g.text(g.p(27, -1.5), 'House side', 'txm');
  const b = g.p(0, 30)[1]; g.hdim([0, 8.5, 12.5, 25, 29, 41.5, 45.5, 54], b + 22, b); g.hdim([0, 22, 44, 54], b + 56, b);
  vx(g, [0, 2.25, 9.25, 11.75, 27.75, 30], g.p(54, 0)[0] + 12, g.p(54, 0)[0]); vx(g, [0, 10, 20, 30], 46, 60, -1); return g;
};
dwg.planUpper = () => {
  const g = plan('Second floor seen from above'); g.box(0, L, 0, W, 'wall'); g.box(1.84, L - 1.84, 1.84, W - 1.84, 'wd2');
  const f = D.floor2, n = D.notch; g.box(f.y0, 26.9375, f.x0, f.x1, 'ply');
  g.pg([[27.0625, n.x1], [n.y1, n.x1], [n.y1, f.x0], [f.y1, f.x0], [f.y1, f.x1], [27.0625, f.x1]], 'ply');
  g.box(27.0625, n.y1, 2, n.x1, 'hole'); g.box(27, 44, 2.6, 11.85, 'wd'); for (let i = 0; i < 5; i++) g.seg([28.5 + i * 3.13, 2.6], [28.5 + i * 3.13, 11.85], 'ln');
  g.seg([26.25, 1.84], [26.25, W - 1.84], 'hid'); g.seg([27.75, 1.84], [27.75, W - 1.84], 'hid');
  for (const y of [0, L - 1.84]) g.box(y, y + 1.84, 11.75, 27.75, 'glass'); g.box(17, 37, W - 1.84, W, 'glass');
  g.text(g.p(14.5, 15), 'Front panel', 'tx'); g.text(g.p(14.5, 18), '25-1/2 x 23-7/8', 'dt'); g.text(g.p(39.5, 18), 'Back panel', 'tx'); g.text(g.p(39.5, 21), '25-1/2 x 23-7/8', 'dt'); g.text(g.p(27, -1.5), 'House side', 'txm');
  const b = g.p(0, 30)[1]; g.hdim([f.y0, 27, 44, f.y1], b + 22, b); g.hdim([0, 54], b + 52, b);
  vx(g, [2.25, 12.25, 27.75], g.p(54, 0)[0] + 14, g.p(54, 0)[0]); vx(g, [0, 30], 40, 60, -1); return g;
};
function inside(g, air) {
  g.pg([[0, 2.5], [2.5, 0], [51.5, 0], [54, 2.5], [54, 3.5], [0, 3.5]], 'pt'); g.box(0, 54, 3.5, 44.5, 'in'); P.cross.forEach(c => g.box(c.y0, c.y1, 3.5, 5, 'pt'));
  g.box(0, T, 3.5, 44.5, 'wall'); g.box(54 - T, 54, 3.5, 44.5, 'wall'); g.box(T, 54 - T, 5.03, 5.5, 'ply'); P.floorVents.forEach(v => g.box(v.y0, v.y1, 4.9, 5.6, 'gap'));
  P.openings.house.forEach(o => g.box(o.a0, o.a1, o.z0, o.z1, 'mesh')); [0, 54 - T].forEach(y => g.box(y - .2, y + T + .2, 7.5, 15.5, 'gap'));
  g.box(I2, 5.34, 21, 22.5, 'wd'); g.box(48.66, 54 - I2, 21, 22.5, 'wd'); g.box(26.25, 27.75, 21, 22.5, 'wd');
  g.box(3.06, 26.94, 22.53, 23, 'ply'); g.box(27.06, 44, 22.53, 23, 'cut'); g.box(44, 50.94, 22.53, 23, 'ply');
  const c = Math.cos(Math.atan(17.5 / 22)), s = Math.sin(Math.atan(17.5 / 22)); const R = (d, t) => [22 + d * c - t * s, 5.5 + d * s + t * c];
  g.pg([R(0, 0), R(28.1, 0), R(28.1, -.75), R(.9, -.75)], 'wd'); for (let i = 0; i < 7; i++) { const d = 2 + i * 4; g.pg([R(d, 0), R(d + 1.5, 0), R(d + 1.5, .75), R(d, .75)], 'wd2'); }
}
const I2 = T + 1.5;
dwg.section = () => {
  const g = new Flat(480, 390, 'Cutaway along the length, showing floors, ramp and air flow', 56, 330, 6.4); inside(g);
  g.box(0, 54, 44.5, 46, 'wd'); g.box(-3, 57, 46, 46.6, 'roof');
  P.floorVents.forEach((v, i) => i === 0 && g.arrow(g.p(v.y0 + 2, 1), g.p(v.y0 + 2, 10))); g.arrow(g.p(33, 19), g.p(33, 28)); g.arrow(g.p(38, 21.5), g.p(38, 30)); g.arrow(g.p(14, 33), g.p(14, 40.5)); g.arrow(g.p(40, 33), g.p(40, 40.5));
  g.text(g.p(14, 18), 'Lower floor', 'tx'); g.text(g.p(17, 27), 'Second floor', 'tx'); g.text(g.p(45, 8), 'cat door', 'txm');
  const b = g.p(0, 0)[1]; g.hdim([0, 22, 44, 54], b + 24, b); g.vdim([0, 5.5, 23, 44.5], g.p(54, 0)[0] + 14, g.p(54, 0)[0]); return g;
};
function lidOpen() {
  const g = new Flat(480, 520, 'End view with the lid propped open', 80, 478, 5.9); const a = 75 - 9.46, rad = a * Math.PI / 180, c = Math.cos(rad), s = Math.sin(rad);
  g.box(-9, -3, 0, 60, 'wall'); g.text(g.p(-6, 62), 'House', 'tx');
  P.skids.forEach(k => g.box(k.x0, k.x1, 0, 3.5, 'pt')); g.pg([[0, 3.5], [30, 3.5], [30, 39.5], [0, 44.5]], 'ply');
  const R = (d, t) => [d * c - t * s, 44.5 + d * s + t * c]; g.pg([R(0, 0), R(30.4, 0), R(30.4, 1.5), R(0, 1.5)], 'wd'); g.pg([R(-1, 1.5), R(34.5, 1.5), R(34.5, 2), R(-1, 2)], 'roof');
  const s0 = 9.46 * Math.PI / 180, p = [12 * Math.cos(s0), 44.5 - 12 * Math.sin(s0) - .6], q = R(12, .6); g.seg(p, q, 'prop'); g.circ(g.p(...p), 4, 'bolt'); g.circ(g.p(...q), 4, 'bolt'); g.circ(g.p(0, 44.5), 4, 'bolt');
  g.note([230, 170], [(g.p(...p)[0] + g.p(...q)[0]) / 2, (g.p(...p)[1] + g.p(...q)[1]) / 2], 'Prop, holes 14-5/8 apart'); g.note([250, 206], g.p(...p), 'Both holes 12 from hinge'); g.note([230, 60], g.p(...R(34, 2)), 'Top about 76 high'); g.text(g.p(6.5, 45), '75°', 'dt');
  const b = g.p(0, 0)[1]; g.hdim([-3, 0, 30], b + 24, b); g.vdim([0, 39.5], g.p(30, 0)[0] + 18, g.p(30, 0)[0]); return g;
}
dwg.lidopen = lidOpen;
dwg.lid = () => {
  const g = plan('Roof lid seen from below', 320); g.oy = 46; g.ox = 56; const x0 = -1;
  g.box(-3, 57, -1, 34.5, 'ply'); g.box(0, 54, 0, 1.5, 'wd'); g.box(0, 54, 28.9, 30.4, 'wd'); [0, 17.5, 35, 52.5].forEach(y => g.box(y, y + 1.5, 1.5, 28.9, 'wd'));
  [6, 25.5, 45].forEach(y => g.box(y, y + 3, -.9, 0, 'bolt')); g.text(g.p(27, -2.4), 'House side, three hinges', 'txm'); g.text(g.p(27, 16), 'Frame seen through deck', 'tx');
  const b = g.p(0, 34.5)[1]; g.hdim([-3, 0, 54, 57], b + 22, b); g.hdim([-3, 57], b + 52, b); vx(g, [-1, 0, 30.4, 34.5], g.p(57, 0)[0] + 10, g.p(57, 0)[0]); return g;
};
dwg.ramp = () => {
  const g = new Flat(480, 190, 'Ramp, seen from above', 50, 130, 13); g.ox = 36; g.oy = 150;
  g.box(0, 28.125, 0, 9.25, 'ply'); for (let i = 0; i < 7; i++) g.box(1.5 + i * 4, 3 + i * 4, 0, 9.25, 'wd2'); [1.5, 6.5].forEach(z => g.box(27, 29.4, z, z + 1, 'bolt'));
  g.hdim([0, 28.125], g.oy + 28, g.oy + 4); g.hdim([1.5, 5.5, 9.5], 20); g.vdim([0, 9.25], 428, 424); return g;
};
function wheelView(tilt) {
  const g = new Flat(480, tilt ? 400 : 250, tilt ? 'Lift the front end and roll on the wheels' : 'Wheel kit seen from the yard side', tilt ? 60 : 16, tilt ? 350 : 200, tilt ? 5.6 : 16);
  const base = tilt ? 0 : 38, th = tilt ? 9 * Math.PI / 180 : 0, c = Math.cos(th), s = Math.sin(th), w = [58.5, 4.5]; const wz = tilt ? 4 : 4.5;
  const R = ([y, z]) => [w[0] + (y - w[0]) * c + (z - w[1]) * s - base, wz - (y - w[0]) * s + (z - w[1]) * c], q = (pts, cl) => g.pg(pts.map(R), cl);
  const st = tilt ? 0 : 38; q(tilt ? [[0, 2.5], [2.5, 0], [51.5, 0], [54, 2.5], [54, 3.5], [0, 3.5]] : [[st, 0], [51.5, 0], [54, 2.5], [54, 3.5], [st, 3.5]], 'pt');
  if (tilt) {
    q([[0, 3.5], [54, 3.5], [54, 39.5], [0, 39.5]], 'ply'); q([[14.25, 6.25], [39.75, 6.25], [39.75, 21.75], [14.25, 21.75]], 'ply2'); [[17, 37, 9, 19], [17, 37, 25.5, 35.5]].forEach(([a, b, x, y]) => q([[a, x], [b, x], [b, y], [a, y]], 'glass')); q([[-3, 39.5], [57, 39.5], [57, 41], [-3, 41]], 'roof'); q([[-1.5, 21.6], [0, 21.6], [0, 24.4], [-1.5, 24.4]], 'wd');
  } else { q([[st, 3.5], [54, 3.5], [54, 8], [st, 8]], 'ply'); }
  q([[42, .5], [54.4, .5], [60, .5 + 1.6], [60, 6], [54.3, 6], [54.3, 3.45], [42, 3.45]], tilt ? 'wd2' : 'arm'); const C = g.p(...R(w)); g.circ(C, 4 * g.s, 'whl'); g.circ(C, .5 * g.s, 'bolt'); if (!tilt) [44, 50].forEach(y => g.circ(g.p(...R([y, 2])), 6, 'bolt'));
  g.line([8, g.oy], [472, g.oy], 'gnd');
  if (tilt) { const h = g.p(...R([-1, 24.4])); g.arrow([h[0] - 8, h[1] - 4], [h[0] - 8, h[1] - 52], 'mv'); g.text([h[0] - 34, h[1] - 60], 'Lift', 'tx', 'start'); g.arrow([200, g.oy + 24], [270, g.oy + 24], 'mv'); }
  else { g.hdim([4, 6, 12, 16, 20.5], g.oy + 26, g.oy + 4); g.vdim([0, 4.5], C[0] + 78, C[0] + 68); g.note([60, 30], g.p(...R([44, 2])), '3/8 bolts and wing nuts'); g.note([215, 78], g.p(...R([52.5, 1.4])), '2x6 arm', 'middle'); }
  return g;
}
dwg.wheels = () => wheelView(false); dwg.roll = () => wheelView(true);
dwg.arm = () => { const g = new Flat(480, 200, 'Wheel arm cut from 2x6', 58, 150, 19.5); g.box(0, 18, 0, 5.5, 'hid'); g.pg([[0, 0], [12.4, 0], [18, 1.6], [18, 5.5], [12.25, 5.5], [12.25, 3], [0, 3]], 'arm'); [[2, 1.5], [8, 1.5]].forEach(p => g.circ(g.p(...p), 4, 'bolt')); g.circ(g.p(16.5, 4), 5, 'bolt');
  g.hdim([0, 2, 8, 12.25, 16.5, 18], 176, 154); g.vdim([0, 3, 5.5], 421, 411); g.vdim([0, 1.5], 46, 55, -1); g.hdim([12.25, 18], 26); return g; };
export const sheetSvg = s => { const k = 440 / s.w, g = new Flat(460, s.h * k + 16, `Cut layout for ${s.n}`, 10, s.h * k + 8, k); g.box(0, s.w, 0, s.h, 'waste'); const c = s.n.includes('acrylic') ? 'glass' : 'ply';
  for (const [n, x, y, w, h] of s.parts) { const [p0, p1] = [s.h - y, s.h - y - h]; g.box(x, x + w, p1, p0, c); const m = g.p(x + w / 2, (p0 + p1) / 2), nar = w * k < n.length * 7 + 4, sz = `${inch(w)} x ${inch(h)}`;
    if (h * k < 60 && w * k < 80) g.text([m[0], m[1] + 5], n, 'tx'); else if (nar && w * k < 80) { if (h * k > 60) { g.text([m[0], m[1] - 3], n, 'tx'); g.text([m[0], m[1] + 14], `${inch(w)} x`, 'dt'); g.text([m[0], m[1] + 29], inch(h), 'dt'); } else g.text([m[0], m[1] + 5], n, 'tx'); } else if (w * k < sz.length * 7.4) { g.text([m[0], m[1] - 3], n, 'tx'); g.text([m[0], m[1] + 14], `${inch(w)} x`, 'dt'); g.text([m[0], m[1] + 29], inch(h), 'dt'); } else { g.text([m[0], m[1] - 3], n, 'tx'); g.text([m[0], m[1] + 14], sz, 'dt'); } } return g; };
// Step drawings
dwg.rip = () => { const g = new Iso(480, 200, 'Rip each 2x4 into two 2x2s', 150, 190, 5.2);
  const b = (x0, x1, y0, c = 'wd') => g.add({ x0, x1, y0, y1: y0 + 34, z0: 0, z1: 1.5 }, c); g.s = 5; g.oy = 170; g.ox = 45; b(30, 33.5, 0); g.flush(); g.ox = 290; b(30, 31.5, 0); b(34, 35.5, 0); g.flush();
  g.text([115, 30], 'One 2x4', 'tx'); g.text([340, 30], 'Two 2x2s, 1-1/2 x 1-1/2', 'tx'); g.arrow([212, 125], [262, 125], 'mv'); return g; };
dwg.base = () => { const g = isoFrame(480, 380, 'Skids, crossmembers and floor', 4.6, 150, 350); P.skids.forEach(s => g.add(s, 'pt')); g.flush(); P.cross.forEach(s => g.add(s, 'pt', [0, 0, 8])); g.flush(); g.add(floor, 'ply', [0, 0, 22]); g.flush();
  g.note3([330, 40], [20, 46, 27.5], 'Lower floor, vents cut', 'middle'); g.note3([340, 300], [28.5, 34, 12.5], '4 crossmembers'); g.note3([290, 345], [27, 14, 2], '2 skids'); return g; };
dwg.frame = () => { const g = isoFrame(480, 450, 'Wall framing standing on the base', 4.6, 150, 425); P.skids.forEach(s => g.add(s, 'pt')); P.cross.forEach(s => g.add(s, 'pt')); g.add(floor, 'ply'); g.flush(); P.frame.forEach(b => g.add(b, b.stock === '2x4' ? 'wd2' : 'wd')); g.flush();
  g.note3([30, 60], [1, 0.5, 40], 'House posts, 36', 'start'); g.note3([310, 400], [30, 12, 5.5], 'Bottom plates'); g.note3([48, 400], [20, 0, 22], '2x4 end rail', 'middle'); return g; };
dwg.skins = () => { const g = isoFrame(480, 470, 'Wall panels going on', 4, 175, 405); const pull = 14; P.skids.forEach(s => g.add(s, 'pt')); P.cross.forEach(s => g.add(s, 'pt')); g.add(floor, 'ply'); g.flush(); g.add(skin.house, 'ply'); g.flush(); endPanel(g, L - T, [0, 0, 0], 'ply'); P.frame.forEach(b => g.add(b)); g.flush();
  endPanel(g, -pull, [0, 0, 0], 'ply ghost'); for (const h of P.openings.end) g.pg([[h.a0, -pull, h.z0], [h.a1, -pull, h.z0], [h.a1, -pull, h.z1], [h.a0, -pull, h.z1]], 'hole ghost');
  g.add({ ...skin.yard, holes: [...bare(yardHoles), ...doorOpening] }, 'ply ghost', [pull, 0, 0]); g.flush(); g.text([60, 460], '1. End panels', 'tx', 'start'); g.text([330, 440], '2. Long panels', 'tx', 'start'); return g; };
dwg.ledges = () => { const g = isoFrame(480, 450, 'Ledges inside and handles outside', 4.6, 150, 425); P.skids.forEach(s => g.add(s, 'pt')); P.cross.forEach(s => g.add(s, 'pt')); g.add(floor, 'ply'); P.frame.forEach(b => g.add(b, 'fade')); P.ledges.forEach(b => g.add(b, 'hi')); P.handles.forEach(b => g.add(b, 'hi')); g.flush();
  g.note3([300, 410], [26.5, 20, 22.5], 'Ledges, tops at 22-1/2'); g.note3([40, 420], [22, -1.5, 22], 'Handles', 'middle'); g.text([470, 22], 'Walls left off to show inside', 'txm', 'end'); return g; };
dwg.paint = () => { const g = isoFrame(480, 430, 'The painted box before windows and lid', 4.5, 150, 412); shell(g, { lid: false, glazed: false, door: false }); hardware(g); return g; };
dwg.flap = () => { const g = new Svg(480, 300, 'Cat flap swinging, held open, and held closed'); const k = 11;
  ['Swinging', 'Held open', 'Held closed'].forEach((t, i) => { const ox = 70 + i * 158, oy = 250, p = (x, z) => [ox + x * k, oy - (z - 5) * k]; const b = (a, c, d, e, cl) => g.poly([p(a, d), p(c, d), p(c, e), p(a, e)], cl);
    b(-T, 0, 5, 7.5, 'ply'); b(-T, 0, 15.5, 21, 'ply'); b(0, 1.5, 5.5, 7, 'wd'); b(0, 1.5, 15.5, 17, 'wd'); b(0, 7, 5, 5.5, 'ply'); g.poly([p(-T, 19.5), p(-5, 18), p(-5, 17.4), p(-T, 18.8)], 'wd');
    const piv = p(.75, 15.25), end = a => [piv[0] + 7.25 * k * Math.sin(a), piv[1] + 7.25 * k * Math.cos(a)];
    if (i === 0) { g.line(piv, end(0), 'flap'); g.line(piv, end(.75), 'flapg'); g.line(piv, end(-.75), 'flapg'); }
    if (i === 1) { const e = end(1.5); g.line(piv, e, 'flap'); b(1.5, 5, 21, 22.5, 'wd'); g.line(e, p(5, 21.3), 'cord'); g.circ(e, 3.5, 'bolt'); g.text(p(2.2, 18.2), 'cord', 'txm', 'start'); g.text(p(5.5, 21.2), 'ledge', 'txm', 'start'); }
    if (i === 2) { g.line(piv, end(0), 'flap'); b(-T - .5, -T, 6.5, 16.5, 'hi'); b(-T - .8, -T, 16.2, 17.2, 'bolt'); b(-T - .8, -T, 5.8, 6.8, 'bolt'); }
    g.circ(piv, 3.5, 'bolt'); g.text(p(1, 2.6), t, 'txb'); });
  g.text([12, 18], 'Side view. Outside is on the left of each door.', 'tx', 'start'); return g; };
dwg.inside = () => { const g = isoFrame(480, 470, 'Beam, floor panels and ramp drop in', 4.6, 150, 445); P.skids.forEach(s => g.add(s, 'pt')); g.add(floor, 'ply'); P.ledges.forEach(b => g.add(b, 'wd2')); g.flush();
  const v = (y, z) => [[2.6, y, z], [11.85, y, z]]; const a = v(22, 5.5), b = v(44, 23); g.pg([a[0], a[1], b[1], b[0]], 'hi f1'); for (let i = 1; i < 8; i++) { const t = i / 7.6; g.line(g.p(2.6, 22 + 22 * t, 5.5 + 17.5 * t), g.p(11.85, 22 + 22 * t, 5.5 + 17.5 * t), 'ln'); }
  g.add(P.beam, 'hi', [0, 0, 6]); g.flush(); const z = 46, f = D.floor2, n = D.notch; g.pg([[n.x1, 27.06, z], [n.x1, 44, z], [f.x0, 44, z], [f.x0, f.y1, z], [f.x1, f.y1, z], [f.x1, 27.06, z]], 'ply f1'); g.pg([[f.x0, f.y0, z], [f.x1, f.y0, z], [f.x1, 26.94, z], [f.x0, 26.94, z]], 'ply f1');
  g.text(g.p(15, 15, z - 1), 'Front panel', 'tx'); g.text(g.p(20, 39, z - 1), 'Back panel', 'tx'); g.note3([350, 250], [28, 27, 28], 'Beam'); g.note3([60, 160], [4, 30, 12], 'Ramp', 'middle'); g.text([470, 460], 'Walls left off to show inside', 'txm', 'end'); return g; };
