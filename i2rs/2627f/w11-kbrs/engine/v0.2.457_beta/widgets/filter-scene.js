// @ts-check
// WP-104 (D-189, D-191, brief 12; the picture of `table-highlight/cars`, view filter: page "Retrieval is filtering" of the I2RS w11 deck, storyboard §3.6; the user chose candidate A, D-191): the PURE scene, no DOM. The catalogue as a table whose rows NEVER move: one
// column for each attribute a requirement is about, one press for each requirement (at most four) and a last one for the explained list.
//   press i (1..n)  the requirement i comes in as a chip on the right with what it did ("-3 -> 9"); every car it takes out has the cell that failed struck, goes dim and carries a cross with the word of the requirement; the big counter drops
//   press n + 1     the cars that are left are the explained list: each row is lit and carries a tick for every requirement; a chip says the buyer can add or drop a requirement (the loop of the page)
// Every number comes from the mode's own model (table-cars.js `filterModel`): the counts, the cars each requirement takes out, the survivors. Nothing is computed twice. A cell shows the car's value of the attribute, the head of the column carries the unit.
import { filterModel, F_LABELS } from './table-cars.js';           // the words of the picture are the mode's `labels` (defined in table-cars.js)
import { trimNum, fixedNum } from './w11-common.js';
import { group, frag } from './w07-common.js';

/** Design px of the 1680 x 600 box: the table's rows are 42 tall, 44 apart (twelve end at y 576); the requirements and the counter stand on the right. */
export const FL = Object.freeze({
  HEAD_Y: 8, ROW_Y: 48, PITCH: 44, ROW_H: 42, W: 1172, COL0: 300, GAP: 10, PANEL_X: 1200, PANEL_W: 460, CHIP_Y: 46, CHIP_PITCH: 70, CHIP_H: 56, CNT_Y: 372, CNT_H: 84, ADJ_Y: 520,
  // WP-104 (the user's review of w11, 2026-11-28, page 6): every requirement has a NUMBER in a circle at the right of its chip (CHIP_W wide, so the circle, NUM_BIG px, stands NUM_GAP px after it, inside the 1680 px box) and every tick carries the same number, smaller, beside it
  // (a TICK px tick, TK_GAP, a NUM_SMALL px circle; the pairs PAIR_GAP apart): n pairs are n x (TICK + TK_GAP + NUM_SMALL) + (n - 1) x PAIR_GAP = 220 px for four, MARK_W with a little air. The ticks and the crosses are the same size (TICK).
  CHIP_W: 410, NUM_BIG: 34, NUM_GAP: 14, TICK: 24, TK_GAP: 3, NUM_SMALL: 22, PAIR_GAP: 8, MARK_W: 224,
});
/** The width of the column of each attribute (22 px type). */
const COLW = Object.freeze({ price: 160, seats: 90, gearbox: 170, fuel: 170, power: 110, boot: 110, safety: 110, body: 100 });

/** The text of a cell: the car's value of the attribute (the head says the unit; a price carries its euro sign, a gearbox its word). @param {any} L the labels @param {any} c the car @param {string} attr @returns {Record<string, string>} */
export function cellText(L, c, attr) {
  const v = c[attr];
  if (attr === 'price') return { en: `${group(v, 'en')} €`, tr: `${group(v, 'tr')} €` };
  if (attr === 'fuel') return { en: fixedNum(v, 1, 'en'), tr: fixedNum(v, 1, 'tr') };
  if (attr === 'gearbox') return L[v];
  if (attr === 'body') return { en: '', tr: '' };                                                 // the silhouette of the identity column says it; the cell is a mark of its own
  return { en: trimNum(v, 0, 'en'), tr: trimNum(v, 0, 'tr') };
}

/**
 * @typedef {object} FilterRow
 * @property {string} id @property {Record<string, string>} name @property {string} body @property {number} y @property {Array<Record<string, string>>} cells one per column
 * @property {number} out the requirement (0-based) that takes the car out, -1 when it stays @property {number} rank its place among the cars the same requirement takes out (the survivors: among themselves) @property {number} strike the column of the cell that failed (-1 when the car stays)
 * @property {Record<string, string>|null} reason the word of the requirement that took it out
 * @typedef {object} FilterScene
 * @property {'filter'} kind @property {number} presses @property {number} n the requirements
 * @property {Array<{attr: string, x: number, w: number, head: Record<string, string>}>} cols @property {FilterRow[]} rows
 * @property {Array<{label: Record<string, string>, y: number, text: Record<string, string>, no: number}>} chips the requirements on the right, each with its effect and its number (1 to n, WP-104)
 * @property {Array<Record<string, string>>} counts the big counter, one text for the catalogue and one after each requirement @property {number} markX where the cross, the word and the ticks stand
 * @property {{title: Record<string, string>, requirements: Record<string, string>, carsLeft: Record<string, string>, adjust: Record<string, string>}} words
 */

/** The filter scene. @param {any} P the params of table-highlight (with `cars`) @returns {FilterScene} */
export function filterScene(P) {
  const Q = P.cars, F = Q.filter, L = Q.labels, m = filterModel(Q), n = F.constraints.length;
  // one column for every attribute a requirement is about, in the order the requirements come
  const attrs = [...new Set(F.constraints.map((/** @type {any} */ k) => k.attr))];
  let x = FL.COL0;
  const cols = attrs.map((attr) => { const w = /** @type {any} */ (COLW)[attr] ?? 110, c = { attr, x, w, head: L[attr] }; x += w + FL.GAP; return c; });
  const outAt = new Map(); m.steps.forEach((s, i) => s.out.forEach((id) => outAt.set(id, i)));
  /** @type {FilterRow[]} */ const rows = Q.catalog.map((/** @type {any} */ c, /** @type {number} */ i) => {
    const out = outAt.has(c.id) ? /** @type {number} */ (outAt.get(c.id)) : -1;
    const failing = out >= 0 ? F.constraints[out].attr : '';
    return { id: c.id, name: c.name, body: c.body, y: FL.ROW_Y + i * FL.PITCH, cells: cols.map((k) => cellText(L, c, k.attr)), out, strike: out >= 0 ? attrs.indexOf(failing) : -1, rank: 0, reason: out >= 0 ? L[`reason${failing[0].toUpperCase()}${failing.slice(1)}`] : null };
  });
  rows.forEach((r, i) => { r.rank = rows.slice(0, i).filter((q) => q.out === r.out).length; });          // the place of a car among those the same requirement takes out (or among the survivors)
  const chips = F.constraints.map((/** @type {any} */ k, /** @type {number} */ i) => {
    const gone = m.counts[i] - m.counts[i + 1];
    return { label: k.label, y: FL.CHIP_Y + i * FL.CHIP_PITCH, text: { en: `−${gone} → ${m.counts[i + 1]}`, tr: `−${gone} → ${m.counts[i + 1]}` }, no: i + 1 };
  });
  return {
    kind: 'filter', presses: n + 1, n, cols, rows, chips, counts: m.counts.map((c) => ({ en: String(c), tr: String(c) })), markX: x + 10,
    words: { title: L.catalogue, requirements: L.requirements, carsLeft: L.carsLeft, adjust: L.adjust },
  };
}

/** What the layout needs of the params that the schema cannot say: the columns and the mark column fit left of the requirements. Pure. @param {any} P @returns {Array<{path: string, detail: string}>} */
export function filterLayoutProblems(P) {
  const S = filterScene(P);
  return S.markX + FL.MARK_W > FL.PANEL_X - 12 ? [{ path: '$.cars.filter.constraints', detail: `are about attributes whose columns are ${Math.round(S.markX - FL.COL0)} px wide: with the cross, the word and the numbered ticks the table would reach the requirements (use at most four attributes of about 140 px)` }] : [];
}
