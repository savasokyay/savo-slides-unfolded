// @ts-check
// WP-104 (D-189, brief 12; the picture of `compare/ledger`): the DOM of page 15 built from a scene (ledger-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .lw; tokens only).
// Every part that appears is registered under a key (`put`); the frames of ledger-frames.js name the same keys. A cost card carries a cross and a remedy card a tick (a kind is never colour alone, D-068).
import { h, s } from './frames.js';
import { LW } from './ledger-scene.js';

/** A box with the given class at (x, y) of the given size (design px). @param {Document} doc @param {string} cls @param {number} x @param {number} y @param {number} w @param {number} hh */
const boxAt = (doc, cls, x, y, w, hh) => { const e = h(doc, 'div', cls); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; return e; };
/** A cross or a tick mark. @param {Document} doc @param {'cross'|'tick'} kind */
const mark = (doc, kind) => {
  const sv = s(doc, 'svg', { class: 'lw-mark', width: '28', height: '28', viewBox: '0 0 28 28', 'aria-hidden': 'true', focusable: 'false' });
  sv.append(s(doc, 'path', { d: kind === 'cross' ? 'M6 6L22 22M22 6L6 22' : 'M5 15L12 22L24 7', class: kind === 'cross' ? 'lw-cross' : 'lw-tick' }));
  return sv;
};

/**
 * Build the ledger picture into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./ledger-scene.js').LedgerScene} S
 */
export function buildLedger(sc, S) {
  const { doc, put, say } = sc;
  // ---- press 1: the gains ----
  put('gh', say(h(doc, 'div', 'lw-head'), S.gainsHead), `left:0;top:${LW.GAINS_Y + 6}px`);
  S.gains.forEach((g, i) => {
    const chip = boxAt(doc, 'lw-gain', g.x, LW.GAINS_Y, g.w, LW.GAIN_H);
    chip.append(mark(doc, 'tick'), say(h(doc, 'span', 'lw-gtext'), g.text));
    put(`gc:${i}`, chip, '');
  });
  // ---- the headings of the two columns, then a row per press ----
  put('hc', say(h(doc, 'div', 'lw-head'), S.costsHead), `left:${LW.COST.x}px;top:${LW.HEAD_Y}px`);
  put('hf', say(h(doc, 'div', 'lw-head'), S.fixesHead), `left:${LW.FIX.x}px;top:${LW.HEAD_Y}px`);
  S.rows.forEach((r, i) => {
    const cost = boxAt(doc, 'lw-card lw-card-cost', LW.COST.x, r.y, LW.COST.w, LW.CARD_H);
    cost.append(mark(doc, 'cross'), say(h(doc, 'span', 'lw-ctext'), r.cost));
    put(`cc:${i}`, cost, '');
    const ar = s(doc, 'svg', { class: 'lw-svg', width: String(LW.ARROW_W), height: '28', viewBox: `0 0 ${LW.ARROW_W} 28`, 'aria-hidden': 'true', focusable: 'false' });
    ar.append(s(doc, 'path', { d: `M4 14H${LW.ARROW_W - 18}`, class: 'lw-line' }), s(doc, 'path', { d: `M${LW.ARROW_W - 3} 14L${LW.ARROW_W - 19} 5V23Z`, class: 'lw-head-a' }));
    ar.style.cssText = `left:${LW.ARROW_X}px;top:${r.y + LW.CARD_H / 2 - 14}px`;
    put(`ar:${i}`, ar, '');
    const fix = boxAt(doc, 'lw-card lw-card-fix', LW.FIX.x, r.y, LW.FIX.w, LW.CARD_H);
    fix.append(mark(doc, 'tick'), say(h(doc, 'span', 'lw-ctext'), r.fix));
    put(`fc:${i}`, fix, '');
    if (r.costNote) put(`cn:${i}`, say(h(doc, 'div', 'lw-note'), r.costNote), `left:${LW.COST.x + 4}px;top:${r.y + LW.NOTE_DY}px;width:${LW.COST.w - 8}px`);
    if (r.fixNote) put(`fn:${i}`, say(h(doc, 'div', 'lw-note'), r.fixNote), `left:${LW.FIX.x + 4}px;top:${r.y + LW.NOTE_DY}px;width:${LW.FIX.w - 8}px`);
  });
}
