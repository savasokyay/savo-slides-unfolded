// @ts-check
// WP-104 (D-189, D-191, D-192, brief 12; the picture of `chart-draw/plane`, view compound: page 13 "Fewer, bigger steps" of the I2RS w11 deck, storyboard §3.13; "Compound critiques ..." is the name of its evidence box): the PURE scene of page 13 and the layout rules of both pages, no DOM. The tables on top (the fixed
// buttons left, the compound critiques mined from the cars left right, each with the share of the cars it reaches and their letters) and the plane under them (price x power, then re-plotted on the trade-off axes, the corner no car reaches hatched).
//   1 the fixed buttons (names only), the plane with the shown car ringed and a cross-hair through it   2 the cars left appear as dots; each fixed button shows its share and the cars it reaches   3 the mined critiques with their shares; the numbers of the
//   critiques stand on every car they reach   4 the mined critiques become buttons (blue; the numbers turn blue)   5 the plane is re-plotted on the trade-off axes (the same dots move), the corner of more power with less fuel use hatched, no car left
//   6 the evidence of the real study (D-193, the user's choice C): the plane leaves (its story ended in press 5), the two tables glide down and the tables and the evidence panel stand as one group, centred on the screen both ways; nothing lies over anything
//     (the approved top-left corner of the re-plotted plane is not free in the deck's catalogue: Car D stands there)
// Every number comes from the mode's own model (plane-model.js); where things stand is computed (plane-geometry.js), the same params always give the same places.
import { compoundModel, carOf } from './plane-model.js';
import { circle, rect, placeLabel } from './plane-geometry.js';
import { PL, textW, letterW, planeFrame, evidenceBars, critiqueScene } from './plane-scene.js';
import { pct } from './w07-common.js';

/** The text of a share: 0 %, 25 %, 37.5 %. @param {number} x */
const shareText = (x) => pct(x, Number.isInteger(+(x * 100).toFixed(6)) ? 0 : 1);
/** The width of one car's letter pill in a table. @param {string} id */
const pillW = (id) => Math.max(36, 14 + 12 * id.length);
/** The width of a strip of pills. @param {string[]} ids */
const stripWidth = (ids) => ids.reduce((s, id) => s + pillW(id), 0) + Math.max(0, ids.length - 1) * 4;

/**
 * One table of buttons: the rows with their share and the cars they reach, the columns laid out from the right (letters, share, bar).
 * @param {number} x0 @param {number} w @param {any[]} list the buttons @param {string[][]} reach @param {number} n the cars left @param {boolean} numbered
 */
function tableOf(x0, w, list, reach, n, numbered) {
  const T = PL.T13, strip = Math.max(0, ...reach.map(stripWidth)), lettersX = w - 14 - strip, pctX = lettersX - 12 - T.pct, barX = pctX - 8 - T.bar, labelX = numbered ? 54 : 14;
  return {
    x: x0, w, strip, lettersX, pctX, barX, labelX, labelW: barX - 12 - labelX,
    rows: list.map((/** @type {any} */ f, /** @type {number} */ i) => ({ label: f.label, y: T.y0 + i * T.pitch, h: T.h, ids: reach[i], pillW: reach[i].map(pillW), frac: reach[i].length / n, text: shareText(reach[i].length / n) })),
  };
}

/**
 * @typedef {object} CompoundScene
 * @property {'compound'} kind @property {number} presses @property {ReturnType<typeof planeFrame>} plane1 the first plane (the axes of the mode) @property {ReturnType<typeof planeFrame>} plane2 the trade-off plane
 * @property {Array<{id: string, cur: boolean, x1: number, y1: number, x2: number, y2: number}>} dots the shown car first, then the cars left, in both planes
 * @property {Array<{id: string, x1: number, y1: number, x2: number, y2: number, w: number, h: number}>} letters in both planes (the order of `dots`)
 * @property {Array<{car: number, num: number, x: number, y: number}>} tags the numbers of the mined critiques on every car they reach (plane 1)
 * @property {{x: number, y: number, dx: number, dy: number, r: number}} ring @property {{x: number, y: number}} cross
 * @property {{box: {x: number, y: number, w: number, h: number}, chip: {x: number, y: number, w: number, h: number}, label: Record<string, string>}|null} hatch
 * @property {ReturnType<typeof tableOf>} fixed @property {ReturnType<typeof tableOf>} mined @property {Record<string, string>} fixedTitle @property {Record<string, string>} minedTitle
 * @property {number} shift how far the tables glide down in press 6, so that they and the panel are one group centred on the screen @property {{box: {x: number, y: number, w: number, h: number}, title: Record<string, string>, context: Record<string, string>, bars: ReturnType<typeof evidenceBars>}} evidence
 */

/** The compound scene. @param {any} P the params of chart-draw (with `plane`) @returns {CompoundScene} */
export function compoundScene(P) {
  const Q = P.plane, C = Q.compound, m = compoundModel(Q), L = Q.labels, A = Q.axes, TA = C.tradeoff.axes, area = PL.P13;
  const cur = carOf(Q, C.current), rem = C.remaining.map((/** @type {string} */ id) => carOf(Q, id)), shown = [cur, ...rem], n = rem.length;
  const plane1 = planeFrame(area, shown, A, L), plane2 = planeFrame(area, shown, TA, L);
  const dots = shown.map((c, i) => ({ id: c.id, cur: i === 0, x1: plane1.X(c[A.x]), y1: plane1.Y(c[A.y]), x2: plane2.X(c[TA.x]), y2: plane2.Y(c[TA.y]) }));
  const dotR = (/** @type {any} */ d) => (d.cur ? PL.R_ROUTE : PL.R_DOT);
  // ---- the numbers of the mined critiques on every car they reach: a row of circles under the dot (plane 1) ----
  /** @type {Array<{car: number, num: number, x: number, y: number}>} */ const tags = [];
  dots.forEach((d, ci) => {
    const nums = m.mined.map((x, i) => (x.ids.includes(d.id) ? i + 1 : 0)).filter(Boolean);
    nums.forEach((num, q) => tags.push({ car: ci, num, x: d.x1 + (q - (nums.length - 1) / 2) * PL.TAG_PITCH, y: d.y1 + PL.TAG_DY }));
  });
  // ---- the corner no car reaches (plane 2): from the shown car to the plane's corner the two directions point to, with its words ----
  const dirOf = (/** @type {string} */ attr) => C.tradeoff.empty.find((/** @type {any} */ d) => d.attr === attr);
  const dx = dirOf(TA.x), dy = dirOf(TA.y), cd = dots[0];
  /** @type {CompoundScene['hatch']} */ let hatch = null;
  if (dx && dy) {
    const hx = dx.sign > 0 ? cd.x2 : area.x, hw = dx.sign > 0 ? area.x + area.w - cd.x2 : cd.x2 - area.x;
    const hy = dy.sign > 0 ? area.y : cd.y2, hh = dy.sign > 0 ? cd.y2 - area.y : area.y + area.h - cd.y2;      // more of an attribute is up (the y axis grows upwards): a plus on y is the part above the car
    // the words go in a pill that wraps to as many lines as the hatch is wide enough for (the text is measured, 9.6 px a character at 22 px; the pill keeps 20 px to the hatch's edges and 28 px of padding)
    const need = textW(C.tradeoff.label, 0), room = Math.max(120, hw - 20), lines = Math.max(1, Math.ceil(need / (room - 28))), cw = Math.min(room, Math.ceil(need / lines) + 44), ch = lines * 27 + 18;
    hatch = { box: { x: hx, y: hy, w: hw, h: hh }, chip: { x: hx + (hw - cw) / 2, y: hy + (hh - ch) / 2, w: cw, h: ch }, label: C.tradeoff.label };
  }
  // ---- the letters, placed in each plane on their own (the tags are in the way in the one, the hatch's words in the other) ----
  /** @type {any[]} */ const letters = [];
  dots.forEach((d, i) => {
    const w = letterW(d.id), h = 28;
    const o1 = [...dots.filter((_q, j) => j !== i).map((q) => circle(q.x1, q.y1, dotR(q))), ...tags.map((t) => circle(t.x, t.y, PL.R_TAG)), ...letters.map((l) => rect(l.x1, l.y1, l.w, l.h))];
    const o2 = [...dots.filter((_q, j) => j !== i).map((q) => circle(q.x2, q.y2, dotR(q))), ...(hatch ? [rect(hatch.chip.x, hatch.chip.y, hatch.chip.w, hatch.chip.h)] : []), ...letters.map((l) => rect(l.x2, l.y2, l.w, l.h))];
    const p1 = placeLabel(d.x1, d.y1, dotR(d), w, h, o1), p2 = placeLabel(d.x2, d.y2, dotR(d), w, h, o2);
    letters.push({ id: d.id, x1: p1.rect.x, y1: p1.rect.y, x2: p2.rect.x, y2: p2.rect.y, w, h });
  });
  // ---- the two tables ----
  const T = PL.T13, fixed = tableOf(0, T.lw, C.fixed, m.fixedReach, n, false), mined = tableOf(T.rx, T.rw, C.mined, m.mined.map((x) => x.ids), n, true);
  // ---- the evidence panel: the tables (232 tall), 40 px and the panel are one group, centred on the screen both ways (the tables glide down by `shift`) ----
  const E = C.evidence, nb = E.bars.length, h = 8 + 28 + 8 + nb * 36 + 8 + 44 + 10, shift = Math.round((600 - (232 + 40 + h)) / 2);
  const evBox = { x: (1680 - PL.EV13.w) / 2, y: shift + 232 + 40, w: PL.EV13.w, h };
  return {
    kind: 'compound', presses: 6, plane1, plane2, dots, letters, tags, shift,
    ring: { x: cd.x1, y: cd.y1, dx: cd.x2 - cd.x1, dy: cd.y2 - cd.y1, r: 13 }, cross: { x: cd.x1, y: cd.y1 }, hatch,
    fixed, mined, fixedTitle: L.fixedTitle, minedTitle: L.minedTitle, evidence: { box: evBox, title: E.title, context: E.context, bars: evidenceBars(E) },
  };
}

/**
 * What the layout of the pictures needs of the params that the schema and `planeProblems` cannot say: a free place for the legend and the evidence box of page 12, the two directions of the empty corner on the trade-off axes and at most six cars a
 * button reaches (the strip of letters holds six). Pure. Call it only when the params passed the other rules (the ids exist).
 * @param {any} P the params of chart-draw (with `plane` and its `labels`) @returns {Array<{path: string, detail: string}>}
 */
export function planeLayoutProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const Q = P.plane;
  if (Q.view === 'critique') {
    const S = critiqueScene(P);
    if (!S.evidence.box) out.push({ path: '$.plane.critique.evidence', detail: `has no free place on the plane (${PL.EV12.w} x ${PL.EV12.h} px, 14 px from every car, letter and arrow): remove cars from the catalogue or change the axes` });
    if (!S.legend.box) out.push({ path: '$.plane.critique.replacing', detail: `leaves no free place for the legend of the two kinds of critique (${PL.LEGEND.w} x ${PL.LEGEND.h} px): remove cars from the catalogue or change the axes` });
  } else {
    const c = Q.compound, T = c.tradeoff, attrs = T.empty.map((/** @type {any} */ d) => d.attr);
    if (!(attrs.length === 2 && attrs.includes(T.axes.x) && attrs.includes(T.axes.y))) out.push({ path: '$.plane.compound.tradeoff.empty', detail: `has the attributes ${attrs.join(' and ')}: the hatched corner is drawn on the trade-off axes (${T.axes.x} and ${T.axes.y}), so it takes exactly one direction on each` });
    const m = compoundModel(Q);
    m.fixedReach.forEach((/** @type {string[]} */ ids, /** @type {number} */ i) => { if (ids.length > 6) out.push({ path: `$.plane.compound.fixed[${i}]`, detail: `reaches ${ids.length} cars: the strip of letters holds six` }); });
    m.mined.forEach((/** @type {any} */ x, /** @type {number} */ i) => { if (x.ids.length > 6) out.push({ path: `$.plane.compound.mined[${i}]`, detail: `reaches ${x.ids.length} cars: the strip of letters holds six` }); });
  }
  return out;
}
