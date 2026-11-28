// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/budget`, page "Zero results" of the I2RS w11 deck, storyboard §3.8; the user chose the budget bars, D-191): the PURE scene, no DOM. Two scenes, four presses:
//   scene 1 (presses 1 to 3): every set of options is a bar on ONE scale, a dashed line marks the budget, what passes it is hatched red (the page is about options that clash together, Junker 2004, Example 1)
//     press 1 the five options stack in order (a segment per option, its name and price), the running totals above the cuts (500, 1,000, ...), the hatched overflow, the verdict "4,900 > 3,000" and the counter "0 results"
//     press 2 the conflicts: the minimal sets of options that cannot be had together (here the four pairs with the luxury version), each as a bar with its sum and a cross
//     press 3 the repairs: the minimal sets to give up (green, ticked): what is kept packs to the left and fits under the line, what is given up stays beside it, dashed; "the system offers, the buyer chooses"
//   scene 2 (press 4) the reverse case, many results: the first scene leaves; "9 cars left", one row per attribute with the answers as a split of the cars (a stacked bar of counts) and the entropy of the split in bits; the attribute that splits
//     them most evenly is ringed ("ask this next"), and its entropy is written as a computation (symbol = fractions = value, D-174)
// Every number comes from the mode's own model (chart-budget.js `budgetModel`); nothing is computed twice.
import { budgetModel } from './chart-budget.js';
import { fixedNum } from './w11-common.js';
import { group } from './w07-common.js';

/**
 * Design px of the 1680 x 600 box. OFFER_W and OFFER_AIR (WP-104, the user's last review of w11, page 8): "the system offers, the buyer chooses" stands right-aligned in a box OFFER_W wide that ends OFFER_AIR px before the budget
 * line (it started at x 700 and the English sentence, 343 px, crossed the dashed line at x 1021): the air to the line is the same in both languages, and the box is wide enough that the text never reaches the heading of the repairs.
 */
export const BG = Object.freeze({ BX: 390, BAR_W: 1030, RIGHT: 1450, NAME_W: 380, H1_Y: 0, ROW1_Y: 46, ROW1_H: 86, H2_Y: 150, ROWS_Y: 186, ROWS_BOTTOM: 592, RE_ATTR_Y: 110, RE_PITCH: 92, FM_Y: 516, OFFER_W: 600, OFFER_AIR: 28 });

/**
 * @typedef {object} Seg one option on a bar: its x and width on the common scale, its price and its place in the options
 * @property {number} i @property {number} x @property {number} w @property {number} price
 * @typedef {object} SetRow a bar of a set of options: the segments, the sum, where it ends and whether it fits under the budget
 * @property {string} label the left label (names or "give up: ...") @property {Seg[]} segs @property {Seg[]} gone the given-up segments of a repair, dashed beside the kept ones @property {number} sum @property {number} end @property {boolean} ok
 * @typedef {object} ReAttr one attribute of the reverse case
 * @property {Record<string, string>} label @property {number[]} counts @property {Array<{x: number, w: number}>} segs the answers' places on the stacked bar @property {number} bits @property {number} frac the bar of its entropy, 0 to 1 @property {boolean} best
 * @typedef {object} BudgetScene
 * @property {number} presses @property {number} n the number of options @property {Array<{label: Record<string, string>, price: number, seg: Seg, total: number, totalX: number, hub: boolean}>} options @property {number} k px per unit @property {number} lim the x of the budget line
 * @property {number} budget @property {number} total @property {number} overflowW the width of the hatched overflow of the all-options bar @property {SetRow[]} conflicts @property {SetRow[]} repairs @property {number} h3Y the y of the heading of the repairs @property {number} pitch the pitch of the set rows
 * @property {{total: number, attrs: ReAttr[], bestIdx: number, maxBits: number, formula: Record<string, string>}} reverse
 */

/** The entropy computation of one attribute as formula mark-up in a language: H = -sum p log2 p with the fractions count / total, the value in bits with three decimals. @param {number[]} counts @param {string} lang */
export function entropyFormula(counts, lang) {
  const n = counts.reduce((s, c) => s + c, 0), H = counts.reduce((h, c) => h - (c / n) * Math.log2(c / n), 0);
  const terms = counts.map((c) => `frac(${c}|${n}) log_2 frac(${c}|${n})`).join(' + ');
  return `H = −Σ_i p_i log_2 p_i = −(${terms}) = ${fixedNum(H, 3, lang)}`;
}

/** The budget scene. @param {any} P the params of chart-draw (with `budget`) @returns {BudgetScene} */
export function budgetScene(P) {
  const Q = P.budget, m = budgetModel(P), n = Q.options.length, prices = Q.options.map((/** @type {any} */ o) => o.price), k = BG.BAR_W / m.total;
  const hub = m.conflicts[0]?.find((/** @type {number} */ i) => m.conflicts.every((/** @type {number[]} */ c) => c.includes(i))) ?? -1;
  /** @param {number[]} idx @param {number} [from] the first x in units */
  const segsOf = (idx, from = 0) => { let cum = from; return idx.map((i) => { const s = { i, x: BG.BX + cum * k, w: prices[i] * k, price: prices[i] }; cum += prices[i]; return s; }); };
  let run = 0;
  const options = Q.options.map((/** @type {any} */ o, /** @type {number} */ i) => { const seg = { i, x: BG.BX + run * k, w: o.price * k, price: o.price }; run += o.price; return { label: o.label, price: o.price, seg, total: m.bounds[i], totalX: BG.BX + m.bounds[i] * k, hub: i === hub }; });
  const lim = BG.BX + Q.budget * k;
  const name = (/** @type {number} */ i) => Q.options[i].label;
  /** @param {number[]} idx @param {Record<string, string>} label */
  const setRow = (idx, label) => { const segs = segsOf(idx), sum = idx.reduce((s, i) => s + prices[i], 0); return { label, segs, gone: [], sum, end: BG.BX + sum * k, ok: sum <= Q.budget }; };
  const conflicts = m.conflicts.map((/** @type {number[]} */ c) => {
    const others = hub >= 0 ? c.filter((i) => i !== hub) : c, hubFirst = hub >= 0 ? [hub, ...others] : c;
    const label = Object.fromEntries(['en', 'tr'].map((lang) => [lang, `+ ${others.map((i) => name(i)[lang] ?? name(i).en).join(' + ')}`]));
    return setRow(hubFirst, label);
  });
  const reps = [...m.repairs].sort((a, b) => a.drop.length - b.drop.length);
  const repairs = reps.map((r) => {
    const keptSegs = segsOf(r.keep), kept = r.keep.reduce((s, i) => s + prices[i], 0), goneSegs = segsOf(r.drop, kept);
    const dropNames = r.drop.length === 1 ? name(r.drop[0]) : { en: `the other ${r.drop.length} options`, tr: `diğer ${r.drop.length} seçenek` };
    return { label: dropNames, segs: keptSegs, gone: goneSegs, sum: r.keptTotal, end: BG.BX + r.keptTotal * k, ok: r.keptTotal <= Q.budget };
  });
  const rows = conflicts.length + repairs.length, pitch = Math.min(54, Math.floor((BG.ROWS_BOTTOM - BG.ROWS_Y - 46) / Math.max(1, rows)));
  const h3Y = BG.ROWS_Y + conflicts.length * pitch + 6;
  const rv = Q.reverse, maxBits = Math.max(...rv.attributes.map((/** @type {any} */ a) => Math.log2(a.counts.length)));
  /** @type {ReAttr[]} */
  const attrs = rv.attributes.map((/** @type {any} */ a, /** @type {number} */ j) => {
    let cum = 0;
    const segs = a.counts.map((/** @type {number} */ c) => { const s = { x: 270 + (cum / rv.total) * 730, w: (c / rv.total) * 730 }; cum += c; return s; });
    return { label: a.label, counts: a.counts, segs, bits: m.entropy[j], frac: m.entropy[j] / maxBits, best: j === m.best };
  });
  return {
    presses: 4, n, options, k, lim, budget: Q.budget, total: m.total, overflowW: m.overflow * k, conflicts, repairs, h3Y, pitch,
    reverse: { total: rv.total, attrs, bestIdx: m.best, maxBits, formula: { en: entropyFormula(rv.attributes[m.best].counts, 'en'), tr: entropyFormula(rv.attributes[m.best].counts, 'tr') } },
  };
}
/** The y of the first set row of a block (conflicts or repairs) and the row's pitch. @param {BudgetScene} S @param {'conflict'|'repair'} kind @param {number} r */
export const setRowY = (S, kind, r) => (kind === 'conflict' ? BG.ROWS_Y : S.h3Y + 40) + r * S.pitch;
/** The text of a price as a fragment (2,600 or 2.600). @param {number} v */
export const priceText = (v) => ({ en: group(v, 'en'), tr: group(v, 'tr') });
