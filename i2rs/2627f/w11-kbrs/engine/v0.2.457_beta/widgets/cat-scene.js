// @ts-check
// WP-104 (D-189, D-191, brief 12; the picture of `chart-draw/local-sim`, view categorical: page 10b "categorical" of the I2RS w11 deck, storyboard §3.10): the PURE scene, no DOM. A categorical attribute has no scale, so how close two values are comes from a hierarchy of the
// domain. One matrix of body types (the wanted one down the side, the offered one along the top) that is read in two steps, and a line each for what the measure is for and what it means in a recommender (D-177):
//   press 1  EIB (equal is better): the matrix has 1 on the diagonal and 0 everywhere else; the example pair (the wanted station wagon, the offered sedan) is ringed and computed: EIB(station wagon, sedan) = 0
//   press 2  the branches of the domain's tree stand over the columns (low body: hatchback, sedan, station wagon; high body: SUV), the zeros turn into partial similarities and a pair inside one branch is more alike than one across; the example is now 0.6
//   press 3  the two lines of D-177 (when the mode has them)
// The rows and columns are in the order of the tree (the members of the first branch, then the second), so a branch is a block of the matrix. Every number comes from the mode's own params and model (chart-localsim.js `localSimModel`); the partial similarities are
// content (the mode checks only that they follow the tree), so the picture writes them as given and invents none. A cell is never told by colour alone (D-068): a near pair is tinted AND has a value above 0, a far one has a lower value, the diagonal is tinted AND is 1.
import { trimNum, frag } from './w11-common.js';

/**
 * Design px of the 1680 x 600 box: the matrix on the left (row heads 330 wide, the cells from x 330), the branches over the columns (y 62), the heads y 112 to 220, the rows from y 228 (76 tall); the formula and the two lines on the right (x 960).
 * CORNER_Y: the top of the corner label ("offered →, wanted ↓", WP-104, the user's last review of w11), which stands in the empty corner of the matrix (x 0 to 320, left of the column heads and over the row heads), on the baseline of the column heads' names:
 * Chrome lays a 22 px line out with its baseline 20 px under the line's top (whole-pixel metrics, measured), the names' baseline is at 210.8, so a top of 191 puts the label's baseline at 211.0.
 */
export const CQ = Object.freeze({ TITLE_Y: 0, BR_Y: 62, HEAD_Y: 112, HEAD_H: 108, ROW_Y: 228, ROW_H: 76, ROWHEAD_W: 330, X0: 330, CELLMAX: 150, MATRIX_W: 580, RIGHT_X: 960, RIGHT_W: 720, RULE_Y: 112, F_Y: 214, USE_Y: 318, MEANING_Y: 432, NOTE_H: 96, CORNER_Y: 191 });

/** The default words of the picture (the mode's `labels`, next to `target` and `candidate`). */
export const C_LABELS = {
  eibTitle: frag('EIB (equal is better)', 'EIB (eşit olan daha iyi)'), eibRule: frag('1 if the two are the same body type, otherwise 0', 'iki kasa tipi aynıysa 1, değilse 0'),
  treeRule: frag('a pair in one branch is more alike than a pair across branches', 'aynı daldaki bir çift, farklı dallardaki bir çiftten daha çok benzer'),
  wanted: frag('wanted', 'istenen'), offered: frag('offered', 'sunulan'),
};

/** A number as a fragment, at most two decimals. @param {number} v */
const num = (v) => ({ en: trimNum(v, 2, 'en'), tr: trimNum(v, 2, 'tr') });

/**
 * @typedef {object} CatScene
 * @property {'categorical'} kind @property {number} presses @property {number} n @property {number} cw the width of a column (a cell is 6 px less)
 * @property {Array<{id: string, name: Record<string, string>, group: number}>} order the types in the order of the tree @property {Array<{label: Record<string, string>, c0: number, c1: number, x0: number, x1: number}>} groups
 * @property {Array<{i: number, j: number, x: number, y: number, w: number, h: number, diag: boolean, near: boolean, zero: Record<string, string>, part: Record<string, string>}>} cells row-major, n x n
 * @property {{i: number, j: number, x: number, y: number, w: number, h: number}} ex the example pair's cell @property {{x: number, y: number, w: number, h: number}} wantedRow @property {{x: number, y: number, w: number, h: number}} offeredCol
 * @property {Record<string, string>} f1 the computation of press 1 @property {Record<string, string>} f2 the computation of press 2
 * @property {{title: Record<string, string>, eibRule: Record<string, string>, treeRule: Record<string, string>, wanted: Record<string, string>, offered: Record<string, string>}} words
 * @property {{use: Record<string, string>, meaning: Record<string, string>}|null} purpose
 */

/** The categorical scene. @param {any} P the params of chart-draw (with `localSim`) @returns {CatScene} */
export function categoricalScene(P) {
  const Q = P.localSim, C = Q.categorical, L = Q.labels, ids = C.types.map((/** @type {any} */ t) => t.id), byId = new Map(C.types.map((/** @type {any} */ t) => [t.id, t]));
  const order = C.tree.groups.flatMap((/** @type {any} */ g, /** @type {number} */ gi) => g.members.map((/** @type {string} */ id) => ({ id, name: /** @type {any} */ (byId.get(id)).name, group: gi })));
  const n = order.length, cw = Math.min(CQ.CELLMAX, Math.floor(CQ.MATRIX_W / n));
  const part = (/** @type {string} */ a, /** @type {string} */ b) => C.partial[ids.indexOf(a)][ids.indexOf(b)];
  const cells = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = order[i], b = order[j];
    cells.push({ i, j, x: CQ.X0 + j * cw, y: CQ.ROW_Y + i * CQ.ROW_H, w: cw - 6, h: CQ.ROW_H - 6, diag: i === j, near: i !== j && a.group === b.group, zero: { en: i === j ? '1' : '0', tr: i === j ? '1' : '0' }, part: num(part(a.id, b.id)) });
  }
  const groups = C.tree.groups.map((/** @type {any} */ g, /** @type {number} */ gi) => {
    const js = order.map((o, j) => (o.group === gi ? j : -1)).filter((j) => j >= 0);
    return { label: g.label, c0: js[0], c1: js[js.length - 1], x0: CQ.X0 + js[0] * cw + 4, x1: CQ.X0 + (js[js.length - 1] + 1) * cw - 10 };
  });
  const iw = order.findIndex((o) => o.id === C.want), jo = order.findIndex((o) => o.id === C.offer);
  const wantName = /** @type {any} */ (byId.get(C.want)).name, offerName = /** @type {any} */ (byId.get(C.offer)).name;
  const both = (/** @type {(lang: string) => string} */ f) => ({ en: f('en'), tr: f('tr') });
  const eib = localEib(C);
  return {
    kind: 'categorical', presses: 2 + (C.purpose?.use?.en?.trim() ? 1 : 0), n, cw, order, groups, cells,
    ex: { i: iw, j: jo, x: CQ.X0 + jo * cw, y: CQ.ROW_Y + iw * CQ.ROW_H, w: cw - 6, h: CQ.ROW_H - 6 },
    wantedRow: { x: 0, y: CQ.ROW_Y + iw * CQ.ROW_H, w: CQ.ROWHEAD_W - 10, h: CQ.ROW_H - 6 }, offeredCol: { x: CQ.X0 + jo * cw, y: CQ.HEAD_Y, w: cw - 6, h: CQ.HEAD_H },
    f1: both((lang) => `EIB(${wantName[lang] ?? wantName.en}, ${offerName[lang] ?? offerName.en}) = ${eib}`),
    f2: both((lang) => `sim(${wantName[lang] ?? wantName.en}, ${offerName[lang] ?? offerName.en}) = ${num(part(C.want, C.offer))[/** @type {'en'} */ (lang)]}`),
    words: { title: L.eibTitle, eibRule: L.eibRule, treeRule: L.treeRule, wanted: L.wanted, offered: L.offered },
    purpose: C.purpose?.use?.en?.trim() ? { use: C.purpose.use, meaning: C.purpose.meaning } : null,
  };
}
/** EIB of the example pair: 1 for the same type, otherwise 0 (the mode's own `localSimModel` says the same; the formula is the definition). @param {any} C */
const localEib = (C) => (C.want === C.offer ? 1 : 0);

/** What the layout needs of the params that the schema cannot say: the matrix and its heads fit left of the formula column. Pure. @param {any} P @returns {Array<{path: string, detail: string}>} */
export function categoricalLayoutProblems(P) {
  const S = categoricalScene(P);
  return CQ.X0 + S.n * S.cw > CQ.RIGHT_X - 30 ? [{ path: '$.localSim.categorical.types', detail: `are ${S.n} types of ${S.cw} px: the matrix would run into the formula column` }] : [];
}
