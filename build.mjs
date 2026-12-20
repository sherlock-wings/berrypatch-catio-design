import { writeFileSync } from 'node:fs';
import * as P from './design.mjs';
import { dwg, sheetSvg, inch } from './draw.mjs';
import { check } from './checks.mjs';
check();
const { T, D, REV } = P;
const total = P.materials.flatMap(g => g[1]).reduce((a, r) => a + r[3], 0);
const fig = (k, cap, cls = '') => `<figure class="${cls}">${typeof k === 'string' ? dwg[k]() : k}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
const table = (head, rows) => `<div class="tw"><table><thead><tr>${head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
let id = 0;
const mats = P.materials.map(([g, rows]) => `<div class="keep"><h3>${g}</h3><table class="mat"><thead><tr><th scope="col"><span class="vh">Bought</span></th><th scope="col">Quantity</th><th scope="col">Item</th><th scope="col" class="n">Est.</th></tr></thead><tbody>${rows.map(([q, n, u, c]) => `<tr><td><input type="checkbox" id="m${++id}" aria-label="Bought: ${n.replace(/"/g, '')}"></td><td>${q}</td><td><label for="m${id}">${n}</label><small>${u}</small></td><td class="n">$${c}</td></tr>`).join('')}</tbody></table></div>`).join('');
const openRows = (w, edge) => P.openings[w].map(o => [o.n, `${inch(o.a1 - o.a0)} x ${inch(o.z1 - o.z0)}`, inch(o.a0 - edge), inch(o.z0 - D.skinZ)]);
const cuts = new Map(); const addCut = (n, len, stock) => { const k = n + len + stock; cuts.has(k) ? cuts.get(k)[0]++ : cuts.set(k, [1, n, inch(len), stock]); };
[...P.skids, ...P.cross, ...P.frame, ...P.ledges, P.beam, ...P.handles].forEach(m => addCut(m.n, m.len, m.stock)); P.lidParts.forEach(m => addCut(m.n, m.len, m.stock));
[['Wheel arm', 18, '2x6 treated', 2], ['Ramp', 28.125, '1x10', 1], ['Ramp tread', 9.25, '1x2', 7], ['Cat door hood', 9.875, '1x10, ripped 5 wide', 2], ['Lid prop', 16.125, '1x2', 2], ['Floor stiffener', 17, '1x2', 1], ['Door frame, long', 23.5, '1x2', 2], ['Door frame, short', 10.5, '1x2', 2], ['Flap rod', 8.625, '3/16 rod', 2]].forEach(([n, l, s, q]) => cuts.set(n, [q, n, inch(l), s]));
const sec = (i, t, body) => `<section id="${i}" role="tabpanel" aria-labelledby="t-${i}"><h2>${t}</h2>${body}</section>`;
const tabs = [['materials', 'Materials'], ['tools', 'Tools'], ['design', 'Design'], ['build', 'Build steps']];
const part = (t, p, ...f) => `<div class="part"><h3>${t}</h3>${p ? `<p>${p}</p>` : ''}${f.join('')}</div>`;
const design = [
  part('The whole box', 'Body 30 x 54, with a 35 x 60 roof that drains away from the house. About 215 lb complete, or 170 lb with the lid, second floor and ramp out.', fig('overall')),
  part('Inside, cut along the length', 'Looking toward the house wall. Blue arrows show air rising from the floor vents to the high vents. There is 17 in. of clear height below and 15 to 20 in. above.', fig('section')),
  part('Lower floor, from above', '15/32 plywood, 29-5/16 x 53-5/16, fixed to the base. Dashed lines are the skids below. Hatched areas are 4 x 10 vents.', fig('planLower')),
  part('Second floor, from above', 'Two loose panels rest on ledges and a lift-out beam (dashed). The ramp opening is 10 wide x 17 long, cut from the back panel.', fig('planUpper')),
  part('Front end', 'House side is on the left. Window panes overlap each opening by 1 in., except 15/16 in. top and bottom.', fig('front')),
  part('Back end', 'Mirror image of the front. House side is on the right.', fig('back')),
  part('Openings in both end panels', 'Cut from the panel edges, not from the ground. Each end panel is 29-5/16 wide, 40-15/16 tall on the house edge and 36-1/16 on the yard edge.', table(['Opening', 'Width x height', 'From house edge', 'From bottom edge'], openRows('end', T))),
  part('Yard side', 'The service door panel is 25-1/2 x 15-1/2 and overlaps its 24 x 14 opening by 3/4 in. all round.', fig('yard')),
  part('Openings in the yard wall and service door', 'The yard panel is 54 x 36.', table(['Opening', 'Width x height', 'From front edge', 'From bottom edge'], openRows('yard', 0)), table(['Opening', 'Width x height', 'From door front edge', 'From door bottom edge'], [['Window in door', '20 x 10', inch(17 - P.door.a0), inch(9 - P.door.z0)]])),
  part('House side', 'Seen from the house, so the front end is on the right. Leave a 3 in. gap to the house wall.', fig('house'), table(['Opening', 'Width x height', 'From front edge', 'From bottom edge'], openRows('house', 0))),
  part('End wall framing', 'Same at both ends. Numbers run from member edge to member edge.', fig('frEnd')),
  part('Yard wall framing', '', fig('frYard')),
  part('House wall framing', '', fig('frHouse')),
  part('Roof lid', 'Deck 60 x 35-1/2 on a 2x2 frame. Sizes are measured along the slope.', fig('lid')),
  part('Roof lid, open', '', fig('lidopen')),
  part('Ramp', '1x10 with seven 1x2 treads, 4 in. apart. Two corner braces hook over the second floor. It sits at about 38 degrees.', fig('ramp')),
  part('Wheel kit', 'Back end only, removable. The yard wall is cut short in this view. Horizontal sizes start at the front of the arm, 12 in. in from the back wall.', fig('wheels')),
  part('Wheel arm', 'Make two from 2x6. The dashed outline is the full board.', fig('arm')),
  part('Cat flaps', 'Each flap is 6-3/4 x 7-1/4 clear acrylic. The 9 x 10 cover blocks it in both directions. Check that no cat is inside before fitting a cover.', fig('flap')),
  ...P.sheets.map((s, i) => part(`Cut layout: ${s.n}`, `${s.w} x ${s.h} sheet. ${i === 4 ? 'Panes are 11-7/8 tall to allow for saw cuts.' : 'Parts are at least 1/8 apart for saw cuts.'}`, fig(sheetSvg(s), i === 2 ? 'Each cover is 9 x 10.' : ''))),
  part('Cut list', 'Inches. 2x2 means 1-1/2 x 1-1/2, ripped from 2x4s.', table(['Quantity', 'Part', 'Length', 'Cut from'], [...cuts.values()])),
].join('');
const build = P.steps.map((s, i) => `<article class="step"><h3><b>${i + 1}</b>${s.t}</h3><p class="use">You need: ${s.use}.</p><div class="sb">${fig(s.d)}<ul>${s.body.map(b => `<li>${b}</li>`).join('')}</ul></div></article>`).join('');
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Catio build plan</title><link rel="stylesheet" href="style.css"></head><body>
<header><div class="hd"><div><h1>Catio build plan</h1><p>A two-floor weatherproof shelter for three or four outdoor cats. It sits on skids, rolls on removable wheels, and opens from the top and the yard side.</p><p class="rev">Revision ${REV.number}, ${REV.date}. All sizes are in inches.</p><button type="button" id="pdf">Save as PDF</button></div>${fig('hero', '')}</div></header>
<nav role="tablist" aria-label="Plan sections">${tabs.map(([i, t]) => `<a role="tab" id="t-${i}" href="#${i}" aria-controls="${i}">${t}</a>`).join('')}</nav><main>
${sec('materials', 'Materials', `<p>Estimated total: <strong>$${total} before tax</strong>. Prices are estimates, so check them at the store. Skip any screws, glue or sealant you already have.</p>${mats}<p class="keep"><strong>Optional, not in the total:</strong> ${P.optional}</p>`)}
${sec('tools', 'Tools', `<div class="tools">${P.tools.map(([g, l]) => `<div class="keep"><h3>${g}</h3><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('')}</div>`)}
${sec('design', 'Design', `<div class="keep lead"><p><strong>Please review before buying.</strong> These sizes are calculated, not from a tested build. Change anything you would do differently.</p><p>Front means the left end when you face the yard side. Red numbers are sizes. Heights are from the ground unless noted.</p></div>${design}`)}
${sec('build', 'Build steps', build)}
</main><script src="app.js"></script></body></html>`;
// keep fractions such as 2-1/2 on one line
const out = html.replace(/>([^<]+)</g, (a, t) => /\d-\d+\/\d/.test(t) && !a.includes('font') ? '>' + t.replace(/\d+-\d+\/\d+/g, m => m.replace('-', '\u2060-\u2060')) + '<' : a);
writeFileSync('public/index.html', out); console.log('Wrote public/index.html', (html.length / 1024).toFixed(0) + ' KB');
