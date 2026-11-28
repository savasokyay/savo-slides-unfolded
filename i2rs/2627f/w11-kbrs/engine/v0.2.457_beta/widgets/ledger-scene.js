// @ts-check
// WP-104 (D-189, D-190, brief 12; the picture of `compare/ledger`: page 15 "limits" "The cost of knowledge" of the I2RS w11 deck, storyboard §3.15, binding-proposal.md §4.6): the PURE scene, no DOM. What a knowledge-based recommender gains and what it costs, with the remedy
// beside every cost (D-181: a concern comes with its remedy, and the remedy is a green statement, D-169). `1 + rows` presses (five for the four costs of the page):
//   press 1      the gains as a strip of chips on top (each ticked)
//   press 2 ..   one row per press: a cost card (crossed, red) -> an arrow -> its remedy card (ticked, green); under either card an optional line of fact (a number the source gives)
// The rows are free-standing cards, so the alignment of a cost and its remedy does not depend on both texts staying on one line. A kind is never colour alone (D-068): a cost carries a cross, a remedy a tick, a gain a tick; the headings say Costs and What helps. The mode draws the text it
// is given and computes only what the model says (the presses, how many costs have a remedy, how many lines of fact are shown).
import { ledgerModel } from './compare-ledger.js';

/** Design px of the 1680 x 600 box: the gains y 0 to 54, the headings y 84, the rows from y 124 (a card 66 tall, its line of fact under it, 114 apart); the cost cards x 0 to 760, the arrows x 780 to 940, the remedy cards x 960 to 1680. */
export const LW = Object.freeze({ GAINS_Y: 3, GAIN_H: 48, GAIN_X0: 190, GAIN_GAP: 16, HEAD_Y: 84, ROW_Y0: 124, ROW_PITCH: 114, CARD_H: 66, NOTE_DY: 70, NOTE_H: 26, COST: { x: 0, w: 760 }, FIX: { x: 960, w: 720 }, ARROW_X: 780, ARROW_W: 160, MAX_ROWS: 4 });
/** The width of a gain chip: its longer text (bold 22 px, measured 10.3 px a character, 11 with room) + a tick (26), the gap (8) and the padding (36). @param {Record<string, string>} f */
const chipW = (f) => Math.ceil(Math.max(...Object.values(f).map((t) => t.length)) * 11) + 26 + 8 + 36;

/**
 * @typedef {object} LedgerScene
 * @property {'ledger'} kind @property {number} presses @property {Record<string, string>} gainsHead @property {Array<{text: Record<string, string>, x: number, w: number}>} gains
 * @property {Record<string, string>} costsHead @property {Record<string, string>} fixesHead
 * @property {Array<{cost: Record<string, string>, fix: Record<string, string>, costNote: Record<string, string>|null, fixNote: Record<string, string>|null, y: number}>} rows
 */

/** A note, or null when it is missing or empty (the two are the same: none). @param {any} f @returns {Record<string, string>|null} */
const noteOf = (f) => (typeof f?.en === 'string' && f.en.trim() ? f : null);

/** The ledger scene. @param {any} P the params of compare (with `ledger`) @returns {LedgerScene} */
export function ledgerScene(P) {
  const Q = P.ledger, m = ledgerModel(P);
  let x = LW.GAIN_X0;
  const gains = Q.gains.map((/** @type {Record<string, string>} */ g) => { const w = chipW(g), c = { text: g, x, w }; x += w + LW.GAIN_GAP; return c; });
  const rows = Q.rows.map((/** @type {any} */ r, /** @type {number} */ i) => ({ cost: r.cost, fix: r.fix, costNote: noteOf(r.costNote), fixNote: noteOf(r.fixNote), y: LW.ROW_Y0 + i * LW.ROW_PITCH }));
  return { kind: 'ledger', presses: m.presses, gainsHead: Q.heads.gains, gains, costsHead: Q.heads.costs, fixesHead: Q.heads.fixes, rows };
}

/** What the layout needs of the params that the schema cannot say: at most four rows (the zone under the headings holds four; the schema allows five) and the strip of gains inside the width. Pure. @param {any} P @returns {Array<{path: string, detail: string}>} */
export function ledgerLayoutProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  if (P.ledger.rows.length > LW.MAX_ROWS) out.push({ path: '$.ledger.rows', detail: `has ${P.ledger.rows.length} rows: the page holds ${LW.MAX_ROWS} (a card and its line of fact are 114 px, the zone ends at 580)` });
  const S = ledgerScene(P), last = S.gains[S.gains.length - 1];
  if (last.x + last.w > 1680) out.push({ path: '$.ledger.gains', detail: `are chips ${Math.round(last.x + last.w)} px wide: the strip holds 1,680` });
  return out;
}
