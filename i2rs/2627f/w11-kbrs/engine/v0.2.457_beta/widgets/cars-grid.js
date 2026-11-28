// @ts-check
// WP-104 (D-189, brief 12; the pictures of `cars/utility` and `cars/similarity`): the grid both pictures share, built from a scene (cars-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css
// (tokens only). Every part that appears or moves is registered under a key (`put`), the frames of cars-frames.js name the same keys.
//
// Layout (design px; the box is scaled once to the room the widget has): the weight pills y 8 to 42 and, right above the table, the column heads y 54 to 94 (WP-104: the heads touch the table, the pills stand over them), the rows from y 100 (utility) or 196 under the pinned target row (similarity) at 76 px each; the computation (a framed box)
// and then the two purpose lines fill the zone under the rows (y 496 to 592). Alignment: the id column starts at x 64 in every row, the first column at x 410, the same kind of token always at the same x (the raw values left-aligned at the
// column's own x, the scores right-aligned in a 56 px number column, the totals at one x). The tags `t` (target row) and `c` (the row whose computation shows) stand at x 8, where the rank badges of the other presses stand: they never show together.
import { h } from './frames.js';
import { typePicto } from './pictos.js';
import { renderFormula } from './formula.js';
import { ROW_H, ROWS_Y, HEAD_Y, WEIGHT_Y, geometry, numWidth, rowY } from './cars-scene.js';

/** The zone under the rows: the computation box and the first purpose line start here. */
export const ZONE_Y = 496;

/**
 * Build the grid into `sc` (a scene of w07-common.js).
 * @param {any} _ctx the widget context (the scene already holds it) @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./cars-scene.js').Scene} S
 */
export function buildGrid(_ctx, sc, S) {
  const { doc, box, put, add, say } = sc;
  const G = geometry(S.columns.length, numWidth(S.kind)), inner = G.trackW - 4;
  const chipW = Math.min(G.w, 176);

  S.columns.forEach((c, j) => {
    put(`hd:${j}`, say(h(doc, 'div', 'cg-hd cg-hd-ink'), c.label), box(G.x[j], HEAD_Y, G.w, 40));
    const chip = h(doc, 'div', 'cg-w', { 'aria-hidden': 'true' });
    chip.append(say(h(doc, 'span', 'cg-w-l'), S.weightLabel), say(h(doc, 'b', 'cg-w-n'), c.weightText));
    put(`w:${j}`, chip, box(G.x[j] + (G.w - chipW) / 2, WEIGHT_Y, chipW, 34));
  });
  if (S.weightSum) put('wsum', say(h(doc, 'div', 'cg-wsum'), { en: '= 1', tr: '= 1' }), box(G.end + 2, WEIGHT_Y, 38, 34));

  if (S.target) {                                                              // the pinned target row of `similarity`: the car the buyer knows, its values and its tag `t`
    const tg = put('tg', h(doc, 'div', 'cg-target', { 'data-gfx': 'border' }), box(0, ROWS_Y.target, 1680, ROW_H));
    put('lt', say(h(doc, 'span', 'cg-mark'), S.target.mark), box(8, (ROW_H - 40) / 2, 40, 40), tg);
    const id = h(doc, 'div', 'cg-id');
    const t = h(doc, 'div', 'cg-id-t');
    t.append(say(h(doc, 'span', 'cg-name'), S.target.name), say(h(doc, 'span', 'cg-tag'), S.words.target));
    id.append(typePicto(doc, S.target.body), t);
    add(id, box(64, 0, 330, ROW_H), tg);
    S.target.texts.forEach((x, j) => add(say(h(doc, 'div', 'cg-tval'), x), box(G.x[j], 0, G.w, ROW_H), tg));
  }

  S.rows.forEach((r, i) => {
    const row = put(`r:${i}`, h(doc, 'div', 'cg-row'), box(0, rowY(S, i), 1680, ROW_H));
    const g = put(`g:${i}`, h(doc, 'div', 'cg-g'), `left:0;top:0;width:1680px;height:${ROW_H}px`, row);
    const id = h(doc, 'div', 'cg-id');
    id.append(typePicto(doc, r.body), say(h(doc, 'span', 'cg-name'), r.name));
    put(`id:${i}`, id, box(64, 0, 330, ROW_H), g);
    const two = !!r.subs;
    S.columns.forEach((_c, j) => {
      if (r.subs) put(`sub:${i}:${j}`, say(h(doc, 'div', 'cg-sub'), r.subs[j]), box(G.x[j], 5, G.w, 28), g);
      const cell = put(`cell:${i}:${j}`, h(doc, 'div', 'cg-cell'), box(G.x[j], two ? 36 : 0, G.w, two ? 30 : ROW_H), g);
      const num = say(h(doc, 'b', 'cg-num'), r.nums[j]);
      num.style.width = `${G.numW}px`;
      cell.append(num);
      const track = h(doc, 'i', 'cg-track', { 'data-gfx': 'border' });
      track.style.width = `${G.barPx}px`;
      put(`fill:${i}:${j}`, h(doc, 'i', 'cg-fill', { 'data-gfx': 'fill' }), `width:${(r.fracs[j] * 100).toFixed(2)}%`, track);
      cell.append(track);
    });
    const bar = put(`bar:${i}`, h(doc, 'div', 'cg-total', { 'data-gfx': 'border' }), box(G.totalX, (ROW_H - 34) / 2, G.trackW, 34), g);
    r.contribs.forEach((c, j) => { const seg = h(doc, 'i', `cg-seg cg-seg-${j}`, { 'data-gfx': 'fill' }); seg.style.width = `${((c / S.totalMax) * inner).toFixed(2)}px`; bar.append(seg); });
    put(`tv:${i}`, say(h(doc, 'b', 'cg-tv'), r.totalText), box(G.valueX, 0, 1680 - G.valueX, ROW_H), g);
    put(`rk:${i}`, say(h(doc, 'span', `cg-rank${r.rank === 1 ? ' cg-rank-1' : ''}`), { en: String(r.rank), tr: String(r.rank) }), box(8, (ROW_H - 40) / 2, 40, 40), g);
    if (S.computeMark && i === S.computeIdx) put('lc', say(h(doc, 'span', 'cg-mark'), S.computeMark), box(8, (ROW_H - 40) / 2, 40, 40), g);   // the tag `c` of the row the computation is written for
  });

  put('th', say(h(doc, 'div', 'cg-hd', { 'data-role': 'term' }), S.totalHead), box(G.totalX, HEAD_Y, G.trackW, 40));         // the new term: the total column's head (the role carries the colour, so no colour on .cg-hd)
  put('hl', h(doc, 'div', 'cg-hl', { 'aria-hidden': 'true', 'data-gfx': 'border' }), box(50, rowY(S, S.computeIdx) - 3, 1626, ROW_H + 6));

  const fm = h(doc, 'div', 'cg-fm', { 'data-gfx': 'border' });
  const car = h(doc, 'div', 'cg-fm-car');
  car.append(typePicto(doc, S.compute.body), say(h(doc, 'span', 'cg-name'), S.compute.name));
  const f = say(h(doc, 'div', 'cg-fm-f'), S.formula);
  renderFormula(doc, f);                                                       // D-174: symbol = numbers = value, written by the shared formula module
  fm.append(car, f);
  put('fm', fm, `left:64px;top:${ZONE_Y + 4}px;height:68px`);                  // the box is as wide as its content (css: width max-content)

  /** @param {string} key @param {Record<string, string>} head @param {Record<string, string>} text @param {number} y */
  const purpose = (key, head, text, y) => {
    const el = h(doc, 'div', 'cg-pu');
    el.append(say(h(doc, 'span', 'cg-pu-h'), head), say(h(doc, 'span', 'cg-pu-t'), text));
    put(key, el, box(64, y, 1552, 44));
  };
  purpose('pu1', S.words.useHead, S.purpose.use, ZONE_Y);
  purpose('pu2', S.words.meaningHead, S.purpose.meaning, ZONE_Y + 52);
}
