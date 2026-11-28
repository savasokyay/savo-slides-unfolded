// @ts-check
// WP-104 (D-189, brief 12; the picture of `cars/diversify`): the table of page "Five near-twins" built from a scene (cars-div-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .dv; tokens only).
// Every part that appears or moves is registered under a key (`put`); the frames of cars-div-frames.js name the same keys.
//
// Layout (design px): heads y 6 to 82; the rows from y 84 at 34 px each (twelve end at y 492); the dashed shortlist line and its label on the row boundary; the computation (a framed box, as on pages 7 and 9) at y 530 under the table; on the right
// (x 1250 to 1672) the title of the list, k slots of 56 px and, under them, the cost box; at press 6 the two lines of D-177 fill the zone under the table (y 500 and 550, full width). The same kind of token is always at the same x: the identity (chip, silhouette, name and trim) at 8 / 46 / 112, the similarity to the target at 420,
// to the first and second choice at 668 and 770, the relative diversity at 886, the quality at 1000. The numbers are right-aligned in their own box so that 0.775 and 1.000 line up on the decimal point.
import { h, s } from './frames.js';
import { typePicto } from './pictos.js';
import { renderFormula } from './formula.js';
import { DV, dvRowY } from './cars-div-scene.js';

const NUM_W = 70;

/**
 * Build the diversify table into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./cars-div-scene.js').DvScene} S
 */
export function buildDiversify(sc, S) {
  const { doc, box, put, add, say } = sc, W = S.words, n = S.rows.length;
  /** A number as a fragment of its own. @param {number} x */
  const numFrag = (x) => ({ en: String(x), tr: String(x) });
  /** A round chip with a number. @param {number} x @param {string} [cls] */
  const chip = (x, cls = '') => say(h(doc, 'span', `dv-pick ${cls}`.trim()), numFrag(x));
  /** The silhouette of a body type with the car's name and trim. @param {import('./cars-div-scene.js').DvRow} r */
  const identity = (r) => {
    const id = h(doc, 'div', 'dv-id');
    id.append(typePicto(doc, r.body), say(h(doc, 'span', 'dv-name'), r.name), say(h(doc, 'span', 'dv-trim'), r.trim));
    return id;
  };
  /** A number in its own right-aligned box. @param {Record<string, string>} text */
  const num = (text) => { const b = say(h(doc, 'b', 'dv-num'), text); b.style.width = `${NUM_W}px`; return b; };
  /** A bar that grows from the left, 0 to 1, with a key for its fill. @param {string} key @param {number} frac */
  const bar = (key, frac) => {
    const track = h(doc, 'i', 'dv-track', { 'data-gfx': 'border' });
    put(key, h(doc, 'i', 'dv-fill', { 'data-gfx': 'fill' }), `width:${(frac * 100).toFixed(2)}%`, track);
    return track;
  };

  // ---- the heads ----
  put('hd:s', say(h(doc, 'div', 'dv-hd dv-hd-ink'), W.simTarget), box(DV.S_X - 6, 6, 200, 70));
  put('hd:c', say(h(doc, 'div', 'dv-hd dv-hd-ink'), W.simChoices), box(DV.C1_X - 14, 6, 192, 48));
  put('hc:1', chip(1, 'dv-pick-a'), box(DV.C1_X + 26, 54, 28, 28));
  put('hc:2', chip(2, 'dv-pick-a'), box(DV.C2_X + 26, 54, 28, 28));
  put('hd:d', say(h(doc, 'div', 'dv-hd dv-hd-ink'), W.relDiversity), box(DV.D_X - 14, 6, 112, 76));
  put('hd:q', say(h(doc, 'div', 'dv-hd', { 'data-role': 'term' }), W.quality), box(DV.Q_X, 6, 188, 76));       // the new term: the role carries the colour, so no colour on .dv-hd

  // ---- the five near-twins: one frame round the five most similar rows, its label on the top border ----
  const twins = put('tw', h(doc, 'div', 'dv-twins', { 'data-gfx': 'border', 'aria-hidden': 'true' }), box(2, dvRowY(0) - 2, DV.TABLE_W - 4, S.twins.count * DV.ROW_H + 4));
  add(say(h(doc, 'span', 'dv-twins-l'), W.twins), '', twins);

  // ---- the rows ----
  S.rows.forEach((r, i) => {
    const row = put(`r:${i}`, h(doc, 'div', 'dv-row'), box(0, dvRowY(i), DV.TABLE_W, DV.ROW_H));       // WP-104 (the user's review of w11, page 11): the row (its line) is a part of its own, so it comes WITH its car and state 0 is empty
    const g = put(`g:${i}`, h(doc, 'div', 'dv-g'), `left:0;top:0;width:${DV.TABLE_W}px;height:${DV.ROW_H}px`, row);
    if (r.pick) put(`pk:${i}`, chip(r.pick, 'dv-pick-a'), box(8, (DV.ROW_H - 28) / 2, 28, 28), g);
    put(`id:${i}`, identity(r), box(DV.ID_X, 0, 360, DV.ROW_H), g);
    const sm = put(`sm:${i}`, h(doc, 'div', 'dv-cell'), box(DV.S_X, 0, 200, DV.ROW_H), g);
    sm.append(num(r.simText), bar(`fs:${i}`, r.frac));
    /** A cell with only a number. @param {string} key @param {Record<string, string>} text @param {number} x */
    const numCell = (key, text, x) => { const c = put(key, h(doc, 'div', 'dv-cell'), box(x, 0, NUM_W + 10, DV.ROW_H), g); c.append(num(text)); };
    /** The quality cell: a number and a bar. @param {string} key @param {string} fillKey @param {import('./cars-div-scene.js').Cell} c */
    const qCell = (key, fillKey, c) => { const cell = put(key, h(doc, 'div', 'dv-cell'), box(DV.Q_X, 0, 200, DV.ROW_H), g); cell.append(num(c.q), bar(fillKey, c.fq)); };
    if (r.r2) { numCell(`c1:${i}`, r.r2.toC[0], DV.C1_X); numCell(`d2:${i}`, r.r2.rel, DV.D_X); qCell(`q2:${i}`, `fq2:${i}`, r.r2); }
    if (r.r3) { numCell(`c2:${i}`, r.r3.toC[1], DV.C2_X); numCell(`d3:${i}`, r.r3.rel, DV.D_X); qCell(`q3:${i}`, `fq3:${i}`, r.r3); }
  });

  // ---- the shortlist: a dashed line where it cuts (none when it keeps every car) and its label ----
  const cutY = S.cut < n ? dvRowY(S.cut) - 1 : dvRowY(n) + 4;
  if (S.cut < n) put('cut', h(doc, 'div', 'dv-cut', { 'aria-hidden': 'true' }), box(0, cutY, DV.TABLE_W, 0));
  put('sl', say(h(doc, 'div', 'dv-cutl'), S.shortLabel), box(700, cutY + 5, 200, 26));      // under the line (on the first row it cuts, whose cells to the right of the similarity are empty), or under the last row when nothing is cut

  // ---- the rings and the computations of rounds 2 and 3 ----
  /** @param {string} ringKey @param {string} fmKey @param {number} pos @param {Record<string, string>} formula */
  const compute = (ringKey, fmKey, pos, formula) => {
    put(ringKey, h(doc, 'div', 'cg-hl', { 'aria-hidden': 'true', 'data-gfx': 'border' }), box(2, dvRowY(pos) - 2, DV.TABLE_W - 4, DV.ROW_H + 4));
    const fm = h(doc, 'div', 'cg-fm', { 'data-gfx': 'border' });
    const car = h(doc, 'div', 'cg-fm-car');
    const r = S.rows[pos];
    car.append(typePicto(doc, r.body), say(h(doc, 'span', 'cg-name'), r.name), say(h(doc, 'span', 'dv-trim'), r.trim));
    const f = say(h(doc, 'div', 'cg-fm-f'), formula);
    renderFormula(doc, f);                                                       // D-174: symbol = numbers = value, written by the shared formula module
    fm.append(car, f);
    put(fmKey, fm, `left:64px;top:${DV.FM_Y}px;height:66px`);
  };
  compute('hl2', 'fm2', S.c2, S.f2);
  compute('hl3', 'fm3', S.c3, S.f3);

  // ---- the list on the right: a title, k dashed places, the cars as they are chosen ----
  put('lt', say(h(doc, 'div', 'dv-lt'), W.list), box(DV.LIST_X, 6, DV.LIST_W, 28));
  for (let j = 0; j < S.k; j++) {
    const at = box(DV.LIST_X, DV.SLOT_Y + j * DV.SLOT_PITCH, DV.LIST_W, DV.SLOT_H);
    put(`sp:${j}`, h(doc, 'div', 'dv-slot-ph', { 'aria-hidden': 'true' }), at);
    const r = /** @type {import('./cars-div-scene.js').DvRow} */ (S.rows.find((x) => x.pick === j + 1));
    const slot = h(doc, 'div', 'dv-slot', { 'data-gfx': 'border' });
    slot.append(chip(j + 1, 'dv-pick-s'), typePicto(doc, r.body), say(h(doc, 'span', 'dv-name'), r.name), say(h(doc, 'span', 'dv-trim'), r.trim));
    put(`slot:${j}`, slot, at);
  }

  // ---- the cost box (press 6): the cost in red with a cross, its remedy in green with a tick; the context in small type ----
  const costY = DV.SLOT_Y + S.k * DV.SLOT_PITCH + 12;
  const cost = h(doc, 'div', 'dv-cost', { 'data-gfx': 'border' });
  /** @param {'neg'|'pos'} role @param {Record<string, string>} text */
  const line = (role, text) => {
    const r = h(doc, 'div', 'dv-cost-r');
    const mark = s(doc, 'svg', { class: `dv-mark dv-mark-${role}`, viewBox: '0 0 28 28', 'aria-hidden': 'true', focusable: 'false' });
    mark.append(s(doc, 'path', { d: role === 'neg' ? 'M6 6L22 22M22 6L6 22' : 'M5 15L12 22L24 7' }));
    r.append(mark, say(h(doc, 'span', '', { 'data-role': role }), text));
    return r;
  };
  cost.append(line('neg', S.cost.label), line('pos', S.cost.remedy));
  if (S.cost.context) cost.append(say(h(doc, 'div', 'dv-cost-c'), S.cost.context));
  put('cost', cost, `left:${DV.LIST_X}px;top:${costY}px;width:${DV.LIST_W}px`);       // as tall as its text

  // ---- the two lines of D-177 (press 6): what the measure is for, what it means in a recommender; the classes of pages 7 and 9 (.cg-pu) ----
  /** @param {string} key @param {Record<string, string>} head @param {Record<string, string>} text @param {number} y */
  const purpose = (key, head, text, y) => {
    const el = h(doc, 'div', 'cg-pu');
    el.append(say(h(doc, 'span', 'cg-pu-h'), head), say(h(doc, 'span', 'cg-pu-t'), text));
    put(key, el, box(DV.ID_X, y, 1672 - DV.ID_X, 44));
  };
  purpose('pu1', W.useHead, S.purpose.use, DV.PU_Y);
  purpose('pu2', W.meaningHead, S.purpose.meaning, DV.PU_Y + DV.PU_PITCH);
}
