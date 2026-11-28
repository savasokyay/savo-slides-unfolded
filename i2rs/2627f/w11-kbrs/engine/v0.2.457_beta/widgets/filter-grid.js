// @ts-check
// WP-104 (D-189, brief 12; the picture of `table-highlight/cars`, view filter): the table of page "Retrieval is filtering" built from a scene (filter-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .fl; tokens only).
// Every part that appears or moves is registered under a key (`put`); the frames of filter-frames.js name the same keys. A row is one group (`rw:i`) so it dims as one; what a press adds to a row (the strike line, the cross, the lit layer, the ticks) lives inside it.
// Layout (design px): the title and the heads y 8; the rows from y 48, 42 tall, 44 apart (twelve end at y 576); the silhouette at x 8, the name at x 86, the cells from x 300, the cross / word / ticks after the last column; the requirements on the right (x 1180, 480 wide).
import { h, s } from './frames.js';
import { typePicto } from './pictos.js';
import { FL } from './filter-scene.js';

/** @param {Element} parent @param {string} tag @param {Record<string, string|number>} attrs */
const el = (parent, tag, attrs) => { const e = s(parent.ownerDocument, tag, Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, String(v)]))); parent.append(e); return e; };
/**
 * WP-104 (the user's review of w11, page 6): a number in a circle, drawn as a vector (a circle and the digit as text in the page's own font; no icon font): the same shape in two sizes, the requirement's at the right of its chip and, smaller, beside each tick it
 * stands for. The digits are language-independent, so they are written as they are.
 * @param {Document} doc @param {number} no @param {string} cls @param {number} px the size of the circle, design px
 */
const numBadge = (doc, no, cls, px) => {
  const sv = s(doc, 'svg', { class: cls, width: String(px), height: String(px), viewBox: '0 0 32 32', 'aria-hidden': 'true', focusable: 'false' });
  el(sv, 'circle', { cx: 16, cy: 16, r: 14.5, class: 'fq-num-ring' });
  const d = el(sv, 'text', { x: 16, y: 22.6, class: 'fq-num-d' });
  d.textContent = String(no);
  return sv;
};
/** A box with the given class at (x, y) of the given size (design px). @param {Document} doc @param {string} cls @param {number} x @param {number} y @param {number} w @param {number} hh */
const boxAt = (doc, cls, x, y, w, hh) => { const e = h(doc, 'div', cls); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; return e; };

/**
 * Build the filter table into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./filter-scene.js').FilterScene} S
 */
export function buildFilter(sc, S) {
  const { doc, put, add, say } = sc, n = S.n;
  // ---- the title, the heads ----
  add(say(h(doc, 'div', 'fq-title'), S.words.title), 'left:0;top:0');
  for (const c of S.cols) add(say(h(doc, 'div', 'fq-head'), c.head), `left:${c.x}px;top:${FL.HEAD_Y - 4}px;width:${c.w}px;height:42px`);
  // ---- the rows: silhouette, name, the cells; a removed row also holds the strike line, the cross and its word; a survivor the lit layer and the ticks ----
  S.rows.forEach((r, i) => {
    const row = boxAt(doc, 'fq-row', 0, r.y, FL.W, FL.ROW_H);
    if (r.out < 0) put(`hl:${i}`, boxAt(doc, 'fq-lit', 0, 0, FL.W, FL.ROW_H), '', row);
    const sil = h(doc, 'div', 'fq-sil');
    sil.append(typePicto(doc, r.body));
    row.append(sil, say(h(doc, 'div', 'fq-name'), r.name));
    S.cols.forEach((c, j) => {
      const cell = h(doc, 'div', 'fq-cell'), val = say(h(doc, 'span', 'fq-val'), r.cells[j]);
      cell.style.cssText = `left:${c.x}px;width:${c.w}px;top:0;height:${FL.ROW_H}px`;
      cell.append(val);
      if (r.out >= 0 && j === r.strike) put(`st:${i}`, h(doc, 'i', 'fq-strike'), '', val);       // the line lies over the text of the cell that failed, as long as the text
      if (c.attr === 'body') { const b = h(doc, 'div', 'fq-sil fq-sil-cell'); b.append(typePicto(doc, r.body)); cell.append(b); }
      row.append(cell);
    });
    if (r.out >= 0) {
      const xm = h(doc, 'div', 'fq-mark');
      const sv = s(doc, 'svg', { class: 'fq-svg', width: String(FL.TICK), height: String(FL.TICK), viewBox: '0 0 28 28', 'aria-hidden': 'true', focusable: 'false' });       // WP-104: the cross is the size of the tick
      el(sv, 'path', { d: 'M6 6L22 22M22 6L6 22', class: 'fq-cross' });
      xm.append(sv, say(h(doc, 'span', 'fq-reason'), /** @type {any} */ (r.reason)));
      put(`xm:${i}`, xm, `left:${S.markX}px;top:${(FL.ROW_H - 28) / 2}px`, row);
    } else {
      const tk = h(doc, 'div', 'fq-ticks');
      for (let j = 0; j < n; j++) {
        const sv = s(doc, 'svg', { class: 'fq-svg', width: String(FL.TICK), height: String(FL.TICK), viewBox: '0 0 28 28', 'aria-hidden': 'true', focusable: 'false' });
        el(sv, 'path', { d: 'M5 15L12 22L24 7', class: 'fq-tick' });
        const pair = h(doc, 'span', 'fq-tk');                                                          // WP-104: the tick of requirement j+1 and that number, smaller, beside it
        pair.append(sv, numBadge(doc, j + 1, 'fq-num fq-num-tk', FL.NUM_SMALL));
        tk.append(pair);
      }
      put(`tk:${i}`, tk, `left:${S.markX}px;top:${(FL.ROW_H - 28) / 2}px`, row);
    }
    put(`rw:${i}`, row, '');
  });
  // ---- the requirements on the right, each with its effect ----
  add(say(h(doc, 'div', 'fq-title'), S.words.requirements), `left:${FL.PANEL_X}px;top:0`);
  S.chips.forEach((c, j) => {
    const chip = boxAt(doc, 'fq-chip', FL.PANEL_X, c.y, FL.CHIP_W, FL.CHIP_H);
    chip.append(say(h(doc, 'span', 'fq-chip-l'), c.label), say(h(doc, 'span', 'fq-chip-n'), c.text), numBadge(doc, c.no, 'fq-num fq-num-chip', FL.NUM_BIG));        // WP-104: the number stands outside the chip at its right (css .fq-num-chip), and arrives with it
    put(`ch:${j}`, chip, '');
  });
  // ---- the big counter: one layer per number, the label under it; the last press adds the chip of the loop ----
  S.counts.forEach((c, j) => put(`cn:${j}`, say(h(doc, 'div', 'fq-count'), c), `left:${FL.PANEL_X}px;top:${FL.CNT_Y}px;width:${FL.PANEL_W}px;height:${FL.CNT_H}px`));
  add(say(h(doc, 'div', 'fq-sub'), S.words.carsLeft), `left:${FL.PANEL_X}px;top:${FL.CNT_Y + FL.CNT_H + 4}px;width:${FL.PANEL_W}px`);
  put('adj', say(h(doc, 'div', 'fq-adj'), S.words.adjust), `left:${FL.PANEL_X}px;top:${FL.ADJ_Y}px;width:${FL.CHIP_W}px;height:48px`);                  // WP-104: as wide as the chips (the numbers hang to their right)
}
