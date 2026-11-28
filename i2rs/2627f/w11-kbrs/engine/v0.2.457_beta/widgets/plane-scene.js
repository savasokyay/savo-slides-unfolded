// @ts-check
// WP-104 (D-189, D-191, D-192, brief 12; the pictures of `chart-draw/plane`: pages "Critiquing" and "Compound critiques" of the I2RS w11 deck, storyboard §3.12 and §3.13): the PURE scenes, no DOM. Both pages have the same two zones (the user chose B on
// top and A below, D-191, and they advance together, D-192): a zone of cards or tables on top, the price x power plane under it. Type 22 px like the other pages, 20 px for the ticks and the axis titles.
//   critique (page 12, five presses)  top: cards K, B, C, G (silhouette and name, the values with their units and no row labels; the attribute a critique changed is marked on the card that changed it and is an extra row only when it is not an axis) with the
//     button, the arrow and the change between them; below: every car as a dot, the walk as arrows numbered by the button pressed, the cars of the walk lettered (D-192: only those)
//     1 the shown car (a card) with the buttons stacked beside it; the plane with every car, the shown car ringed   2 the critiques one after the other, card + arrow + number together   3 the replacing critique (a dashed loop: the dot stays) and the legend
//     of the two kinds   4 the gold sentence   5 the evidence box of the real log
//   compound (page 13, six presses)  top: the fixed buttons (left) and the compound critiques mined from the cars left (right), each with the share of the cars it reaches and their letters; below: the plane
//     1 the fixed buttons, the shown car ringed with a cross-hair   2 the cars left, each button's share and cars   3 the mined critiques with their shares, the numbers of the critiques on every car they reach   4 the mined critiques become buttons (blue)
//     5 the plane re-plotted on the trade-off axes, the corner no car reaches hatched   6 the evidence of the real study, a panel over the zone it dims
// WHERE THINGS STAND IS COMPUTED, never typed: the axes' domains come from the cars, the legs bend where a straight leg would run through a dot, a badge, a letter, the loop, the legend and the evidence box each stand on the free place nearest to their corner
// (plane-geometry.js; the deck's catalogue has a car in the corner that is empty for the default one). The same params always give the same places. `planeLayoutProblems` refuses data that leaves no free place.
// Every number comes from the mode's own model (plane-model.js); nothing is computed twice.
import { critiqueModel, compoundModel, carOf } from './plane-model.js';
import { axisDomain, project, circle, rect, clearance, legCurve, sampleCurve, quadAt, placeLabel, findFreeBox } from './plane-geometry.js';
import { rawText } from './cars-scene.js';
import { group, pct } from './w07-common.js';
import { trimNum, frag, fixedNum } from './w11-common.js';

/** Design px of the 1680 x 600 box. */
export const PL = Object.freeze({
  CARD: { w: 270, gap: 200, h: 122 }, P12: { x: 80, y: 150, w: 1560, h: 342 }, P13: { x: 80, y: 256, w: 1560, h: 236 },
  R_DOT: 7, R_ROUTE: 11, R_RING: 18, R_BADGE: 15, R_TAG: 14, TAG_DY: 28, TAG_PITCH: 30,
  GOLD: { y: 558, h: 42 }, LEGEND: { w: 640, h: 96 }, EV12: { w: 620, h: 160 },
  T13: { lw: 600, rx: 640, rw: 1040, y0: 40, pitch: 48, h: 42, bar: 70, pct: 62 }, EV13: { w: 1100, h: 196 },
});

/** The default words of the pictures (the mode's `labels`): the attributes' names, the two kinds of critique, the two titles of page 13. */
export const D_PLABELS = {
  price: frag('price', 'fiyat'), power: frag('power', 'güç'), boot: frag('boot', 'bagaj'), fuel: frag('fuel use', 'yakıt tüketimi'), seats: frag('seats', 'koltuk'), safety: frag('safety', 'güvenlik'),
  directional: frag('directional critique: the dot moves along an axis', 'yönlü değişiklik isteği: nokta bir eksen boyunca gider'),
  replacingKind: frag('replacing critique: the dot stays', 'değiştirici değişiklik isteği: nokta yerinde kalır'),
  fixedTitle: frag('fixed buttons', 'sabit düğmeler'), minedTitle: frag('dynamic buttons, mined from the cars left', 'dinamik düğmeler, kalan arabalardan çıkarılmış'),
};
/** The unit written after an axis title. */
const UNIT = Object.freeze({ price: '€', power: 'hp', boot: 'L', fuel: 'L/100 km', seats: '', safety: '' });

/** @param {any} L the labels @param {string} attr the attribute's name as a fragment with its unit: "price, €" @returns {Record<string, string>} */
const axisTitle = (L, attr) => Object.fromEntries(['en', 'tr'].map((lang) => [lang, `${L[attr][lang] ?? L[attr].en}${/** @type {any} */ (UNIT)[attr] ? `, ${/** @type {any} */ (UNIT)[attr]}` : ''}`]));
/** A signed change of an attribute with its unit: −1,500 €, +15 hp, +0.3 L/100 km. @param {string} attr @param {number} d */
function deltaText(attr, d) {
  const mk = (/** @type {'en'|'tr'} */ lang) => {
    const mag = Math.abs(d), sign = d > 0 ? '+' : '−';
    const n = attr === 'price' ? group(mag, lang) : attr === 'fuel' ? fixedNum(mag, 1, lang) : trimNum(mag, 1, lang);
    const unit = /** @type {any} */ (UNIT)[attr];
    return `${sign}${n}${unit ? ` ${unit}` : ''}`;
  };
  return { en: mk('en'), tr: mk('tr') };
}
/** The width of a text in design px, the longer language, 22 px bold: measured 9.2 to 9.6 px a character, 10 with room. @param {Record<string, string>} f @param {number} [pad] */
export const textW = (f, pad = 8) => Math.ceil(Math.max(...Object.values(f).map((t) => t.length)) * 10) + pad;
/** The width of a car's letter badge. @param {string} id */
export const letterW = (id) => 14 + 12 * id.length;

/** @param {number} cx @param {number} cy @param {number} ux @param {number} uy the unit direction the head points to @param {number} [len] @returns {string} the path of an arrow head with its tip at (cx, cy) */
export function headPath(cx, cy, ux, uy, len = 14) {
  const a = Math.atan2(uy, ux), w = Math.PI / 7, p = (/** @type {number} */ t) => `${(cx - len * Math.cos(a + t)).toFixed(1)} ${(cy - len * Math.sin(a + t)).toFixed(1)}`;
  return `M${cx.toFixed(1)} ${cy.toFixed(1)}L${p(-w)}L${p(w)}Z`;
}

/** The ticks of an axis as {v, p (pixel), text}. @param {{ticks: number[]}} dom @param {(v: number) => number} proj @param {string} attr */
const tickList = (dom, proj, attr) => dom.ticks.map((v) => ({ v, p: proj(v), text: { en: attr === 'price' ? group(v, 'en') : trimNum(v, 1, 'en'), tr: attr === 'price' ? group(v, 'tr') : trimNum(v, 1, 'tr') } }));

/**
 * The plane's frame: domains over `cars` on the two axes, the pixel functions, the ticks and the axis titles.
 * @param {{x: number, y: number, w: number, h: number}} area @param {any[]} cars @param {{x: string, y: string}} axes @param {any} L
 */
export function planeFrame(area, cars, axes, L) {
  const dx = axisDomain(cars.map((c) => c[axes.x])), dy = axisDomain(cars.map((c) => c[axes.y]));
  const X = project(dx, area.x, area.x + area.w), Y = project(dy, area.y + area.h, area.y);
  return { area, axes, xTicks: tickList(dx, X, axes.x), yTicks: tickList(dy, Y, axes.y), xTitle: axisTitle(L, axes.x), yTitle: axisTitle(L, axes.y), X, Y };
}

/** The evidence's bars as text and fractions of the biggest (the text carries the number). @param {any} E @returns {Array<{label: Record<string, string>, text: Record<string, string>, frac: number}>} */
export function evidenceBars(E) {
  const top = Math.max(...E.bars.map((/** @type {any} */ b) => b.value));
  return E.bars.map((/** @type {any} */ b) => ({
    label: b.label, frac: b.value / top,
    text: E.scale === 'share' ? pct(b.value, 1) : { en: `${trimNum(b.value, 1, 'en')}${E.unit ? ` ${E.unit}` : ''}`, tr: `${trimNum(b.value, 1, 'tr')}${E.unit ? ` ${E.unit}` : ''}` },
  }));
}

/**
 * @typedef {object} CritiqueScene
 * @property {'critique'} kind @property {number} presses @property {ReturnType<typeof planeFrame>} plane
 * @property {Array<{id: string, x: number, y: number, route: number}>} dots every catalogue car, `route` its place in the walk (-1 when it is not in it)
 * @property {Array<{id: string, x: number, y: number, w: number, h: number}>} letters the cars of the walk, in the order of the walk
 * @property {Array<{id: string, name: Record<string, string>, body: string, x: number, rows: Array<{attr: string, text: Record<string, string>, changed: boolean}>}>} cards
 * @property {Array<{step: number, button: number, num: number, label: Record<string, string>, ax: number, bx: number, y: number, chip: Record<string, string>, d: string, head: string, bend: number, badge: {x: number, y: number}}>} legs
 * @property {Array<{num: number, label: Record<string, string>, x: number, y: number, w: number, h: number}>} stack the buttons stacked beside the first card
 * @property {{x: number, y: number, r: number}} ring @property {{d: string, head: string, caption: Record<string, string>, captionRect: {x: number, y: number, w: number, h: number}, dir: number[]}} loop
 * @property {{box: {x: number, y: number, w: number, h: number}|null, directional: Record<string, string>, replacing: Record<string, string>, example: Record<string, string>}} legend
 * @property {Record<string, string>} gold @property {{box: {x: number, y: number, w: number, h: number}|null, title: Record<string, string>, context: Record<string, string>, bars: ReturnType<typeof evidenceBars>}} evidence
 */

/** The cards' x. @param {number} i */
const cardX = (i) => i * (PL.CARD.w + PL.CARD.gap);

/** The critique scene. @param {any} P the params of chart-draw (with `plane`) @returns {CritiqueScene} */
export function critiqueScene(P, pv = 1) {
  const Q = P.plane, K = Q.critique, m = critiqueModel(Q), A = Q.axes, L = Q.labels, cars = Q.catalog, area = PL.P12;
  const plane = planeFrame(area, cars, A, L), { X, Y } = plane;
  const routeAt = new Map(m.route.map((/** @type {string} */ id, /** @type {number} */ i) => [id, i]));
  const dots = cars.map((/** @type {any} */ c) => ({ id: c.id, x: X(c[A.x]), y: Y(c[A.y]), route: routeAt.has(c.id) ? /** @type {number} */ (routeAt.get(c.id)) : -1 }));
  const dotShape = (/** @type {any} */ d) => circle(d.x, d.y, d.route >= 0 ? PL.R_ROUTE : PL.R_DOT);
  const at = (/** @type {string} */ id) => /** @type {any} */ (dots.find((d) => d.id === id));
  // ---- the legs: straight unless a straight leg would run through a dot; the arrow stops a little before each dot ----
  /** @type {any[]} */ const legsGeo = [], samples = [];
  m.steps.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
    const a = at(s.from), b = at(s.to), pa = [a.x, a.y], pb = [b.x, b.y];
    const others = dots.filter((d) => d.id !== s.from && d.id !== s.to).map(dotShape);
    const cv = legCurve(pa, pb, others, { dotGap: 16, want: 22, prefer: [0, pv] });
    const t0 = [cv.c[0] - pa[0], cv.c[1] - pa[1]], t1 = [pb[0] - cv.c[0], pb[1] - cv.c[1]], l0 = Math.hypot(t0[0], t0[1]), l1 = Math.hypot(t1[0], t1[1]), stop = PL.R_ROUTE + 4;
    const sa = [pa[0] + (t0[0] / l0) * stop, pa[1] + (t0[1] / l0) * stop], sb = [pb[0] - (t1[0] / l1) * stop, pb[1] - (t1[1] / l1) * stop];
    const head = headPath(sb[0], sb[1], t1[0] / l1, t1[1] / l1);
    const d = `M${sa[0].toFixed(1)} ${sa[1].toFixed(1)}Q${cv.c[0].toFixed(1)} ${cv.c[1].toFixed(1)} ${sb[0].toFixed(1)} ${sb[1].toFixed(1)}`;
    legsGeo.push({ s, i, pa, pb, c: cv.c, sag: cv.sag, side: cv.side, d, head });
    samples.push(...sampleCurve(sa, cv.c, sb, 5));
  });
  // ---- the badges: beside the middle of each leg, on the side with more room (a bent leg: outside its bend) ----
  /** @type {any[]} */ const badges = [];
  legsGeo.forEach((g) => {
    const dx = g.pb[0] - g.pa[0], dy = g.pb[1] - g.pa[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, ap = quadAt(g.pa, g.c, g.pb, 0.5);
    const others = [...dots.map(dotShape), ...samples, ...badges.map((b) => circle(b.x, b.y, PL.R_BADGE))];
    const cand = (g.side !== 0 ? [g.side] : [1, -1]).map((side) => { const x = ap[0] + nx * side * (PL.R_BADGE + 12), y = ap[1] + ny * side * (PL.R_BADGE + 12); return { x, y, down: ny * side * pv, clear: clearance(circle(x, y, PL.R_BADGE), others) }; });
    const roomy = cand.filter((c) => c.clear >= 14);                                       // the legend stands top left, so a badge with room goes below its leg; with no room on one side it takes the roomier one
    const pick = roomy.length ? roomy.reduce((a, c) => (c.down > a.down ? c : a)) : cand.reduce((a, c) => (c.clear > a.clear ? c : a));
    badges.push({ x: pick.x, y: pick.y, clear: pick.clear });
  });
  // ---- the replacing critique at the car the walk ends at: a dashed loop and its caption on the side with room (up, down, right, left; the first with 22 px to spare) ----
  const last = at(m.route[m.route.length - 1]), cap = K.replacing.label, capW = textW(cap, 10), capH = 28;
  const obstacles = [...dots.filter((d) => d.id !== last.id).map(dotShape), ...samples, ...badges.map((b) => circle(b.x, b.y, PL.R_BADGE))];
  const loopOptions = [[0, -1], [0, 1], [1, 0], [-1, 0]].map(([ux, uy]) => {
    const lx = -uy, ly = ux, pt = (/** @type {number} */ lat, /** @type {number} */ fwd) => [last.x + ux * fwd + lx * lat, last.y + uy * fwd + ly * lat];
    const p0 = pt(-6, 13), c1 = pt(-36, 56), c2 = pt(36, 56), p1 = pt(6, 13);
    const capRect = rect(ux === 0 ? last.x - capW / 2 : ux > 0 ? last.x + 62 : last.x - 62 - capW, uy === 0 ? last.y - capH / 2 : uy > 0 ? last.y + 62 : last.y - 62 - capH, capW, capH);
    const shapes = [...[0.15, 0.35, 0.5, 0.65, 0.85].map((t) => { const u = 1 - t, p = [u ** 3 * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t ** 3 * p1[0], u ** 3 * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t ** 3 * p1[1]]; return circle(p[0], p[1], 6); }), capRect];
    const tx = p1[0] - c2[0], ty = p1[1] - c2[1], tl = Math.hypot(tx, ty);
    return { dir: [ux, uy], d: `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`, head: headPath(p1[0], p1[1], tx / tl, ty / tl, 12), capRect, shapes, clear: Math.min(...shapes.map((s) => clearance(s, obstacles))) };
  });
  const loop = loopOptions.find((o) => o.clear >= 22) ?? loopOptions.reduce((a, c) => (c.clear > a.clear ? c : a));
  // ---- the letters of the cars of the walk: the first of eight places with room (the loop and its caption are in the way too) ----
  /** @type {any[]} */ const letters = [];
  m.route.forEach((/** @type {string} */ id) => {
    const d = at(id), w = letterW(id), h = 28;
    const others = [...dots.filter((q) => q.id !== id).map(dotShape), ...samples, ...badges.map((b) => circle(b.x, b.y, PL.R_BADGE)), ...loop.shapes, ...letters.map((l) => rect(l.x, l.y, l.w, l.h))];
    const p = placeLabel(d.x, d.y, id === m.route[0] ? PL.R_RING : PL.R_ROUTE, w, h, others);       // the shown car wears the ring of press 1, so its letter stands outside that
    letters.push({ id, x: p.rect.x, y: p.rect.y, w, h });
  });
  // ---- the legend (press 3) and the evidence box (press 5): the free place nearest to their corner ----
  const all = [...dots.map(dotShape), ...samples, ...badges.map((b) => circle(b.x, b.y, PL.R_BADGE)), ...letters.map((l) => rect(l.x, l.y, l.w, l.h)), ...loop.shapes];
  const evBox = findFreeBox(area, PL.EV12.w, PL.EV12.h, 'br', all, { want: 14 });                       // the evidence first: its corner is the one the deck's cars leave least room in
  const legendBox = findFreeBox(area, PL.LEGEND.w, PL.LEGEND.h, 'tl', evBox ? [...all, evBox] : all, { want: 14 });
  // ---- the cards and what stands between them ----
  const baseAttrs = [A.x, A.y];
  const cardsOut = m.route.map((/** @type {string} */ id, /** @type {number} */ i) => {
    const c = carOf(Q, id), changed = i > 0 ? K.buttons[K.path[i - 1].button].attr : '';
    const attrs = changed && !baseAttrs.includes(changed) ? [...baseAttrs, changed] : baseAttrs;
    return { id, name: c.name, body: c.body, x: cardX(i), rows: attrs.map((/** @type {string} */ a) => ({ attr: a, text: rawText(a, c[a]), changed: a === changed })) };
  });
  const cy = PL.CARD.h / 2;
  const legsOut = legsGeo.map((g, i) => {
    const b = K.buttons[g.s.button], x1 = cardX(i + 1), ax = x1 - PL.CARD.gap + 8, bx = x1 - 8, from = carOf(Q, g.s.from), to = carOf(Q, g.s.to);
    return { step: i + 1, button: g.s.button, num: g.s.button + 1, label: b.label, ax, bx, y: cy, chip: deltaText(b.attr, to[b.attr] - from[b.attr]), d: g.d, head: g.head, bend: g.sag, badge: { x: badges[i].x, y: badges[i].y } };
  });
  const nb = K.buttons.length, hb = Math.min(36, Math.floor((PL.CARD.h - (nb - 1) * 4) / nb));
  const stack = K.buttons.map((/** @type {any} */ b, /** @type {number} */ j) => ({ num: j + 1, label: b.label, x: PL.CARD.w + 10, y: j * (hb + 4), w: PL.CARD.gap - 20, h: hb }));
  if (pv === 1 && !(legendBox && evBox)) { const alt = critiqueScene(P, -1); if (alt.legend.box && alt.evidence.box) return alt; }       // the legs bent the other way may leave room for both boxes
  return {
    kind: 'critique', presses: 5, plane, dots, letters, obstacles: all, cards: cardsOut, legs: legsOut, stack, ring: { x: at(m.route[0]).x, y: at(m.route[0]).y, r: PL.R_RING },
    loop: { d: loop.d, head: loop.head, caption: cap, captionRect: loop.capRect, dir: loop.dir },
    legend: { box: legendBox, directional: L.directional, replacing: L.replacingKind, example: K.replacing.example },
    gold: K.gold, evidence: { box: evBox, title: K.evidence.title, context: K.evidence.context, bars: evidenceBars(K.evidence) },
  };
}
