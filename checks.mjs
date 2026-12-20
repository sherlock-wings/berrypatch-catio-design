// Stops the build if a part does not fit its sheet, an opening hits framing, or the lumber count is short.
import * as P from './design.mjs';
export function check() {
  const bad = [], K = 0.124, hit = (a0, a1, b0, b1) => Math.min(a1, b1) - Math.max(a0, b0) > 0.01;
  for (const s of P.sheets) s.parts.forEach(([n, x, y, w, h], i) => {
    if (x + w > s.w || y + h > s.h) bad.push(`${n} runs off ${s.n}`);
    s.parts.slice(i + 1).forEach(([n2, x2, y2, w2, h2]) => {
      if (x < x2 + w2 + K && x2 < x + w + K && y < y2 + h2 + K && y2 < y + h + K) bad.push(`${n} and ${n2} too close on ${s.n}`);
    });
  });
  const { W, L } = P.D, T = P.T, near = (a, b) => Math.abs(a - b) < 0.01;
  const walls = {
    end: P.frame.filter(m => near(m.y0, T)).map(m => [m, m.x0, m.x1]),
    yard: P.frame.filter(m => near(m.x1, W - T)).map(m => [m, m.y0, m.y1]),
    house: P.frame.filter(m => near(m.x0, T)).map(m => [m, m.y0, m.y1]),
  };
  for (const [w, list] of Object.entries(walls)) for (const op of P.openings[w]) for (const [m, a0, a1] of list)
    if (hit(op.a0, op.a1, a0, a1) && hit(op.z0, op.z1, m.z0, m.z1)) bad.push(`${w} ${op.n} hits ${m.n}`);
  const all = [...P.skids, ...P.cross, ...P.frame.filter(m => !m.slope), ...P.ledges];
  all.forEach((a, i) => all.slice(i + 1).forEach(b => {
    if (hit(a.x0, a.x1, b.x0, b.x1) && hit(a.y0, a.y1, b.y0, b.y1) && hit(a.z0, a.z1, b.z0, b.z1)) bad.push(`${a.n} overlaps ${b.n}`);
  }));
  for (const m of all) { const d = Math.max(m.x1 - m.x0, m.y1 - m.y0, m.z1 - m.z0); if (Math.abs(d - m.len) > 0.07) bad.push(`${m.n}: drawn ${d}, cut list ${m.len}`); }
  for (const v of P.floorVents) for (const c of P.cross) if (hit(v.y0, v.y1, c.y0, c.y1)) bad.push('Floor vent hits crossmember');
  // 2x4 count: each ripped stick gives two 2x2 strips. Whole 2x4 parts come from full sticks.
  const pack = (lens, bins = []) => { for (const l of [...lens].sort((a, b) => b - a)) { const b = bins.find(b => b.left >= l + 0.125); b ? (b.left -= l + 0.125) : bins.push({ left: 95.5 - l }); } return bins; };
  const two = [...P.frame.filter(m => m.stock === '2x2'), P.ledges[0], P.ledges[1], P.beam, ...P.lidParts].map(m => m.len);
  const bins = pack(two), strips = bins.length, lastUsed = 95.5 - Math.min(...[bins.at(-1).left]), whole = pack([26.3125, 26.3125, 23.3125, 23.3125, 10, 10, 10, 10]).length;
  // With an odd strip count, the last stick is ripped only as far as needed; its remainder can make both end ledges.
  const ledgesFit = strips % 2 && 95.5 - lastUsed >= 47;
  const sticks = Math.ceil(strips / 2) + (ledgesFit ? 1 : whole);
  if (sticks > 9) bad.push(`Needs ${sticks} 2x4s, list has 9`);
  // Every item needs a size in its name, unless it is sold by the gallon.
  for (const [q, n] of P.materials.flatMap(g => g[1])) if (!/\d/.test(n.replace(/100%/, '')) && !/gallon/.test(q)) bad.push(`No size given for: ${n}`);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
  const total = P.materials.flatMap(g => g[1]).reduce((a, r) => a + r[3], 0);
  console.log(`Checks pass. 2x2 strips ${strips} (last uses ${lastUsed.toFixed(1)} in.), whole 2x4s ${whole}, sticks ${sticks}. Materials $${total}.`);
}
