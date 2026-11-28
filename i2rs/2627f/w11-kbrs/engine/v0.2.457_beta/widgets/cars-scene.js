// @ts-check
// WP-104 (D-189, brief 12 and the lead's orders: the pictures of `cars/utility` and `cars/similarity`, pages "Ranking by utility" and "Like this one" of the I2RS w11 deck): the PURE scene of the two views, no DOM.
// One scene shape serves both pictures, because they are one grid: rows are cars, columns are what the cars are judged on, a cell is a number and a bar, a total column adds the cells up with the weights, and the rows end in rank order.
//   utility     rows = the five cars that passed the filters, columns = dimensions of interest (economy, safety, comfort), a cell = the score 0 to 10, the total = sum of score x importance (a bar of at most 10)
//   similarity  a pinned target row (the car the buyer knows, tagged `t`) with its values, rows = the candidates, columns = attributes, a cell = the raw value over a similarity bar 0 to 1, the total = sum of weight x similarity (a bar of at most 1);
//               the candidate whose computation is written out is tagged `c` while the computation shows (the same two letters stand in the formula `sim(t, c)`)
// Every number comes from the mode's own model and decimals (table-cars.js `utilityModel`, `similarityModel`, `utilityDecimals`, `similarityDecimals`, `utilityFormula`, `similarityFormula`); nothing is computed twice, and the formula
// is written with the digits of the cells (D-174: the symbol, the same sum with the numbers and the value read the same).
import { utilityModel, similarityModel, utilityDecimals, similarityDecimals, utilityFormula, similarityFormula, TARGET_MARK, CANDIDATE_MARK } from './table-cars.js';
import { fixedNum, trimNum, valueOf } from './w11-common.js';
import { group } from './w07-common.js';

/** The height of a row, px. */
export const ROW_H = 76;
/** The y of the first row of candidates (the pinned target row sits above it in `similarity`) and of the first row of `utility`. */
export const ROWS_Y = { utility: 100, similarity: 196, target: 98 };
/** WP-104 (the user's review of w11, 2026-11-28, page 7): the column heads stand right above the table (a 40 px box ending at y 94, the text on its bottom edge) and the importance (weight) pills above THEM (34 px, from y 8), so the heads are not left floating far above the rows while the pills are not there yet (they come one press later). */
export const HEAD_Y = 54, WEIGHT_Y = 8;

/** A number as a fragment, at most `d` decimals, no trailing zeros, the decimal comma in Turkish. @param {number} x @param {number} d */
export const tnum = (x, d) => ({ en: trimNum(x, d, 'en'), tr: trimNum(x, d, 'tr') });
/** A number as a fragment with exactly `d` decimals (a column of numbers is written with one number of decimals: 7.0, not 7; 0.865 stays 0.865), the decimal comma in Turkish. @param {number} x @param {number} d */
export const fnum = (x, d) => ({ en: fixedNum(x, d, 'en'), tr: fixedNum(x, d, 'tr') });
/** A raw attribute value with its unit, as a fragment: 17,900 € (17.900 € in Turkish), 5, 5.1 L/100 km (one decimal always: 6.0, not 6, so the column of fuel uses reads alike), 90 hp. @param {string} attr @param {number} v */
export function rawText(attr, v) {
  if (attr === 'price') return { en: `${group(v, 'en')} €`, tr: `${group(v, 'tr')} €` };
  if (attr === 'fuel') return { en: `${fixedNum(v, 1, 'en')} L/100 km`, tr: `${fixedNum(v, 1, 'tr')} L/100 km` };
  if (attr === 'power') return { en: `${trimNum(v, 0, 'en')} hp`, tr: `${trimNum(v, 0, 'tr')} hp` };
  if (attr === 'boot') return { en: `${trimNum(v, 0, 'en')} L`, tr: `${trimNum(v, 0, 'tr')} L` };
  return tnum(v, 1);
}

/**
 * @typedef {object} SceneRow
 * @property {string} id @property {Record<string, string>} name @property {string} body
 * @property {Array<Record<string, string>>|null} subs the raw values over the bars (similarity), null in utility
 * @property {Array<Record<string, string>>} nums the number of each cell @property {number[]} fracs the bar of each cell, 0 to 1
 * @property {number[]} contribs weight x score of each column @property {number} total @property {Record<string, string>} totalText @property {number} rank 1 is the best
 * @typedef {object} Scene
 * @property {'utility'|'similarity'} kind @property {number} presses
 * @property {Array<{label: Record<string, string>, weight: number, weightText: Record<string, string>}>} columns
 * @property {Record<string, string>} weightLabel
 * @property {null|{id: string, name: Record<string, string>, body: string, texts: Array<Record<string, string>>, mark: Record<string, string>}} target the pinned row and its tag
 * @property {SceneRow[]} rows in the order the deck lists them; `rank` says where each ends
 * @property {number} computeIdx the row written out as a computation @property {{name: Record<string, string>, body: string}} compute @property {null|Record<string, string>} computeMark the tag of that row while the computation shows (similarity), null in utility
 * @property {Record<string, string>} formula
 * @property {number} totalMax the full length of the total bar (10 for utility, 1 for similarity) @property {Record<string, string>} totalHead @property {{use: Record<string, string>, meaning: Record<string, string>}} purpose
 * @property {boolean} weightSum whether "= 1" stands after the weights
 * @property {{target: Record<string, string>, useHead: Record<string, string>, meaningHead: Record<string, string>}} words the fixed words of the picture (the mode's `labels`)
 */

/** The formula of a view in both languages. @param {(Q: any, lang: string) => string} f @param {any} Q @returns {Record<string, string>} */
const both = (f, Q) => ({ en: f(Q, 'en'), tr: f(Q, 'tr') });

/** The utility scene. @param {any} Q the params of the mode (`cars`) @returns {Scene} */
export function utilityScene(Q) {
  const u = Q.utility, m = utilityModel(Q), by = new Map(Q.catalog.map((/** @type {any} */ c) => [c.id, c])), L = Q.labels, d = utilityDecimals(Q);
  const rank = new Map(m.order.map((id, i) => [id, i + 1]));
  /** @type {SceneRow[]} */
  const rows = u.cars.map((/** @type {any} */ c, /** @type {number} */ i) => {
    const car = /** @type {any} */ (by.get(c.id)), row = m.rows[i];
    return { id: c.id, name: car.name, body: car.body, subs: null, nums: c.values.map((/** @type {number} */ v) => fnum(v, d.score)), fracs: c.values.map((/** @type {number} */ v) => v / 10), contribs: row.contributions, total: row.total, totalText: fnum(row.total, d.total), rank: /** @type {number} */ (rank.get(c.id)) };
  });
  const ci = u.cars.findIndex((/** @type {any} */ c) => c.id === u.computeFor);
  return {
    kind: 'utility', presses: 5, columns: u.dims.map((/** @type {any} */ x) => ({ label: x.label, weight: x.weight, weightText: fnum(x.weight, d.weight) })), weightLabel: L.importance, target: null, rows, computeIdx: ci,
    compute: { name: rows[ci].name, body: rows[ci].body }, computeMark: null, formula: both(utilityFormula, Q), totalMax: 10, totalHead: L.utility, purpose: u.purpose, weightSum: false,
    words: { target: L.target, useHead: L.useHead, meaningHead: L.meaningHead },
  };
}

/** The similarity scene. @param {any} Q the params of the mode (`cars`) @returns {Scene} */
export function similarityScene(Q) {
  const s = Q.similarity, m = similarityModel(Q), by = new Map(Q.catalog.map((/** @type {any} */ c) => [c.id, c])), L = Q.labels, d = similarityDecimals(Q);
  const rank = new Map(m.order.map((id, i) => [id, i + 1]));
  const target = /** @type {any} */ (by.get(s.target));
  /** @type {SceneRow[]} */
  const rows = s.candidates.map((/** @type {string} */ id) => {
    const car = /** @type {any} */ (by.get(id)), row = /** @type {any} */ (m.rows.find((r) => r.id === id));
    return {
      id, name: car.name, body: car.body, subs: s.attrs.map((/** @type {any} */ a) => rawText(a.attr, valueOf(car, a.attr))), nums: row.sims.map((/** @type {number} */ x) => fnum(x, d.sim)), fracs: row.sims,
      contribs: row.sims.map((/** @type {number} */ x, /** @type {number} */ j) => x * s.attrs[j].weight), total: row.total, totalText: fnum(row.total, d.total), rank: /** @type {number} */ (rank.get(id)),
    };
  });
  const ci = s.candidates.indexOf(s.computeFor);
  return {
    kind: 'similarity', presses: 6, columns: s.attrs.map((/** @type {any} */ a) => ({ label: a.label, weight: a.weight, weightText: fnum(a.weight, d.weight) })), weightLabel: L.weight,
    target: { id: target.id, name: target.name, body: target.body, texts: s.attrs.map((/** @type {any} */ a) => rawText(a.attr, valueOf(target, a.attr))), mark: { en: TARGET_MARK, tr: TARGET_MARK } },
    rows, computeIdx: ci, compute: { name: rows[ci].name, body: rows[ci].body }, computeMark: { en: CANDIDATE_MARK, tr: CANDIDATE_MARK }, formula: both(similarityFormula, Q), totalMax: 1, totalHead: L.similarity, purpose: s.purpose, weightSum: true,
    words: { target: L.target, useHead: L.useHead, meaningHead: L.meaningHead },
  };
}

/** The scene of the view at hand. @param {any} P the params of table-highlight (or of the mode: with a `cars` key) @returns {Scene} */
export function carsScene(P) {
  const Q = P.cars;
  return Q.view === 'similarity' ? similarityScene(Q) : utilityScene(Q);
}

/** How far row i travels when the rows take their rank order, px (positive: down): (rank - 1 - i) rows. @param {Scene} S @param {number} i */
export const shiftOf = (S, i) => (S.rows[i].rank - 1 - i) * ROW_H;
/** The y of row i before the ranking. @param {Scene} S @param {number} i */
export const rowY = (S, i) => (S.kind === 'similarity' ? ROWS_Y.similarity : ROWS_Y.utility) + i * ROW_H;

/**
 * The columns' geometry (design px of the 1680 x 600 box): the x and width of each column, where the total column starts, the length of its bar (the full length is `totalMax`), and where its number stands.
 * Three columns are 230 wide, four are 205; the gap is 20. The number of a cell has its own width (`numW`: 56 px for a score, 78 px for a similarity of three decimals, "1.000" at 28 px bold) and the bar takes the rest of the column.
 * @param {number} n the number of columns @param {number} [numW] the width of the number of a cell
 */
export function geometry(n, numW = 56) {
  const w = n === 3 ? 230 : 205, x = Array.from({ length: n }, (_, j) => 410 + j * (w + 20));
  const end = x[n - 1] + w, totalX = end + 40, trackW = 1680 - totalX - 110;
  return { w, x, end, totalX, trackW, valueX: totalX + trackW + 12, numW, barPx: w - numW - 10 };
}
/** The width of the number of a cell in a view: a similarity has three decimals. @param {'utility'|'similarity'} kind */
export const numWidth = (kind) => (kind === 'similarity' ? 78 : 56);
