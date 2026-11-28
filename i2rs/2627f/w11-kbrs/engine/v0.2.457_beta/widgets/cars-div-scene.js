// @ts-check
// WP-104 (D-189, brief 12; the picture of `cars/diversify`, page "Five near-twins" of the I2RS w11 deck, storyboard §3.11): the PURE scene, no DOM. One table, the candidates in the order of their similarity to the target, that GROWS by columns as the
// greedy selection goes on (Smyth and McClave 2001; McCarthy et al. 2005, p. 536: quality = similarity x relative diversity, relative diversity = the mean of 1 - similarity to the cars chosen so far; the first choice is the most similar):
//   press 1 the candidates with their similarity to the target; a frame round the five most similar: one model in five trims
//   press 2 the shortlist: the candidates beyond it go grey behind a dashed line (the label says how many are kept)
//   press 3 choice 1: the most similar car goes to the list on the right
//   press 4 choice 2: the columns "similarity to the choices" (one so far), "relative diversity" and "quality" for every car left; the computation of the winner (symbol = numbers = value, D-174); it goes to the list
//   press 5 choice 3: a second column of similarities to the choices, the diversity and quality recomputed; the computation of the winner; it goes to the list, and any further choice (up to five) after it
//   press 6 the cost box: what the diversity cost in a real trial (red) and its remedy (green, D-181); then the two lines of D-177 (what the measure is for, what it means in a recommender) fill the zone under the table, which the computations of
//           presses 4 and 5 have left (the same lines and the same classes as pages 7 and 9)
// Every number comes from the mode's own model (table-cars.js `diversifyModel`, `diversifyFormula`), written with three decimals like page 9's; nothing is computed twice. The similarity to the choices is a column of its own because the computation uses it: what
// a formula counts is on the page before it (the lead's rule), and the formula's terms are cells of its row.
import { diversifyModel, diversifyFormula, SIM_DECIMALS } from './table-cars.js';
import { fnum } from './cars-scene.js';

/** Design px of the 1680 x 600 box. The table's rows are 34 px (twelve candidates end at y 492); the computation sits in the zone under them. */
export const DV = Object.freeze({
  ROW_H: 34, ROWS_Y: 84, FM_Y: 530, PU_Y: 500, PU_PITCH: 50,
  ID_X: 46, S_X: 420, C1_X: 668, C2_X: 770, D_X: 886, Q_X: 1000, TABLE_W: 1226, LIST_X: 1250, LIST_W: 422, SLOT_H: 56, SLOT_PITCH: 62, SLOT_Y: 40,
});
/** The press of each part. The choices from the third on all arrive in press 5. */
export const PRESS_DV = Object.freeze({ rows: 1, shortlist: 2, pick1: 3, round2: 4, round3: 5, cost: 6 });
/** The press in which the j-th choice (1-based) arrives. @param {number} j */
export const pickPress = (j) => (j <= 1 ? PRESS_DV.pick1 : j === 2 ? PRESS_DV.round2 : PRESS_DV.round3);

/**
 * @typedef {object} Cell the numbers of one round for one car: the similarities to the choices so far, the relative diversity, the quality and its bar (0 to 1: the quality over the best quality of the round)
 * @property {Array<Record<string, string>>} toC @property {Record<string, string>} rel @property {Record<string, string>} q @property {number} fq
 * @typedef {object} DvRow
 * @property {number} i the candidate's index in the params @property {string} id @property {Record<string, string>} name @property {Record<string, string>} trim @property {string} body
 * @property {Record<string, string>} simText the similarity to the target @property {number} frac its bar, 0 to 1 @property {boolean} short whether the shortlist keeps it
 * @property {number} pick the number of the choice it becomes (1, 2, ...), 0 when it is not chosen @property {Cell|null} r2 round 2's numbers, null when it is a choice already or beyond the shortlist @property {Cell|null} r3 round 3's
 * @typedef {object} DvScene
 * @property {'diversify'} kind @property {number} presses @property {DvRow[]} rows in the order of the similarity to the target, the table's order @property {number} k the length of the list @property {number} cut the number of rows the shortlist keeps (all of them: no dashed line)
 * @property {{count: number, model: string}} twins @property {number} c2 the row position that round 2 picks (and its computation is written for) @property {number} c3 the same for round 3
 * @property {Record<string, string>} f2 round 2's computation @property {Record<string, string>} f3 round 3's @property {Record<string, string>} shortLabel "shortlist: 9 / 12"
 * @property {{label: Record<string, string>, remedy: Record<string, string>, context: Record<string, string>|null}} cost @property {{use: Record<string, string>, meaning: Record<string, string>}} purpose the two lines of D-177
 * @property {Record<string, Record<string, string>>} words the mode's `labels` (with the two heads of the one line)
 */

/** A formula in both languages. @param {number} round @param {any} Q @returns {Record<string, string>} */
const both = (round, Q) => ({ en: diversifyFormula(Q, round, 'en'), tr: diversifyFormula(Q, round, 'tr') });

/** The diversify scene. @param {any} Q the params of the mode (`cars`) @returns {DvScene} */
export function diversifyScene(Q) {
  const d = Q.diversify, m = diversifyModel(Q), L = Q.labels, by = new Map(Q.catalog.map((/** @type {any} */ c) => [c.id, c]));
  const order = m.byTarget.map((r) => r.i), picks = m.rounds.map((r) => r.pick);
  const sim = (/** @type {number} */ a, /** @type {number} */ b) => fnum(d.sim[a][b], SIM_DECIMALS);
  /** The numbers of round `round` per candidate index. @param {number} round */
  const cells = (round) => {
    const chosen = picks.slice(0, round - 1), top = Math.max(...m.rounds[round - 1].rows.map((r) => r.quality));       // the quality bars of a round are scaled to its best, whose bar is full (the numbers are written beside them)
    return new Map(m.rounds[round - 1].rows.map((r) => [r.i, { toC: chosen.map((j) => sim(r.i, j)), rel: fnum(/** @type {number} */ (r.relDiv), SIM_DECIMALS), q: fnum(r.quality, SIM_DECIMALS), fq: r.quality / top }]));
  };
  const c2 = cells(2), c3 = cells(3), shortlist = m.shortlist.length;
  /** @type {DvRow[]} */
  const rows = order.map((i, pos) => {
    const c = d.candidates[i], car = /** @type {any} */ (by.get(c.id));
    return { i, id: c.id, name: c.name, trim: c.trim, body: car?.body ?? 'sedan', simText: fnum(d.targetSim[i], SIM_DECIMALS), frac: d.targetSim[i], short: pos < shortlist, pick: picks.indexOf(i) + 1, r2: c2.get(i) ?? null, r3: c3.get(i) ?? null };
  });
  const text = (/** @type {Record<string, string>|undefined} */ f) => f ?? null;
  return {
    kind: 'diversify', presses: 6, rows, k: d.k, cut: shortlist < rows.length ? shortlist : rows.length,
    twins: { count: 5, model: d.candidates[order[0]].model }, c2: order.indexOf(picks[1]), c3: order.indexOf(picks[2]), f2: both(2, Q), f3: both(3, Q),
    shortLabel: Object.fromEntries(['en', 'tr'].map((lang) => [lang, `${L.shortlist[lang] ?? L.shortlist.en}: ${shortlist} / ${rows.length}`])),
    cost: { label: d.cost.label, remedy: d.cost.remedy, context: text(d.cost.context) }, purpose: d.purpose, words: L,
  };
}
/** The y of the row at position `pos`. @param {number} pos */
export const dvRowY = (pos) => DV.ROWS_Y + pos * DV.ROW_H;
