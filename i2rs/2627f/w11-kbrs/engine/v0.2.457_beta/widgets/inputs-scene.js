// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view inputs: page 5 "kb-inputs" of the I2RS w11 deck, storyboard §3.5; design in prototypes/w11-modes/binding-proposal.md §4.4): the PURE scene, no DOM. A knowledge-based recommender takes three inputs
// (Felfernig et al. 2015, Definition 5.1): what the buyer says, the catalogue and the rules of the domain; together they become ONE query. Three cards side by side and the query under them:
//   press 1  the buyer: a few attributes (household, budget, use, ...)      press 2  the catalogue: a small table of cars and the attributes that matter
//   press 3  a rule lights: "if long trips then fuel use <= 6.0 L/100 km"; the buyer's attribute that triggers it lights with it
//   press 4  the three flow into the query (an arrow from each card), and the query stands under them as one sentence
// Every number and word comes from the mode's own params; the picture computes nothing (the query is a sentence the content gives, its shape is Felfernig's filter condition). A cell shows the car's value of the attribute, the head carries the unit.
import { cellText } from './filter-scene.js';
import { frag } from './w07-common.js';

/** Design px of the 1680 x 600 box: three cards y 0 to 360 (buyer x 0 to 470, catalogue x 520 to 1160, rules x 1210 to 1680), the query bar y 450 to 540. */
export const QI = Object.freeze({ CARD_Y: 0, CARD_H: 360, BUYER: { x: 0, w: 470 }, CAT: { x: 520, w: 640 }, RULES: { x: 1210, w: 470 }, TITLE_Y: 12, ROW_Y: 62, ROW_PITCH: 66, T_HEAD_Y: 62, T_ROW_Y: 100, T_PITCH: 46, T_ROW_H: 42, ARROW_Y: 372, ARROW_H: 70, QUERY_Y: 450, QUERY_H: 96, NAME_W: 100 });
/** The width of the column of each attribute in the mini table (22 px type). */
const COLW = Object.freeze({ price: 118, seats: 66, gearbox: 130, fuel: 100, power: 80, boot: 80, safety: 66, body: 66 });   // fuel 100: its header "fuel use, L/100 km" wraps in two lines of at most 86 px (the tour of 2026-11-08 found it running out of its column in one line, 7 px from the card edge)

/** The default words of the pictures of `queries` (the mode's `labels`). */
export const Q_LABELS = {
  buyer: frag('the buyer', 'alıcı'), catalogue: frag('the catalogue', 'katalog'), rules: frag('the rules', 'kurallar'), query: frag('the query', 'sorgu'), if: frag('if', 'eğer'), then: frag('then', 'ise'),
  price: frag('price', 'fiyat'), seats: frag('seats', 'koltuk'), gearbox: frag('gearbox', 'vites'), fuel: frag('fuel use, L/100 km', 'yakıt, L/100 km'), power: frag('power, hp', 'güç, hp'), boot: frag('boot, L', 'bagaj, L'), safety: frag('safety', 'güvenlik'), body: frag('body', 'gövde'),
  manual: frag('manual', 'manuel'), automatic: frag('automatic', 'otomatik'), nearest: frag('nearest rings first', 'en yakın halka içte'),
  first: frag('first session', 'ilk oturum'), firstSub: frag('default weights', 'varsayılan ağırlıklar'), second: frag('second session', 'ikinci oturum'), secondSub: frag('weights learned from the first', 'birinciden öğrenilen ağırlıklar'),
  questions: frag('questions', 'soru'), stepsTitle: frag('what a persistent model can personalise', 'kalıcı bir modelin kişiselleştirebildikleri'),
};

/**
 * @typedef {object} InputsScene
 * @property {'inputs'} kind @property {number} presses
 * @property {{x: number, w: number}} buyer @property {{x: number, w: number}} catalogue @property {{x: number, w: number}} rules the three cards
 * @property {Array<{label: Record<string, string>, value: Record<string, string>, y: number, lit: boolean}>} user the buyer's attributes; `lit` for the one that triggers the rule
 * @property {Array<{attr: string, x: number, w: number, head: Record<string, string>}>} cols @property {Array<{id: string, name: Record<string, string>, y: number, cells: Array<Record<string, string>>}>} rows
 * @property {{if: Record<string, string>, then: Record<string, string>, ifWord: Record<string, string>, thenWord: Record<string, string>}} rule
 * @property {Record<string, string>} query @property {number[]} arrowX the x of the three arrows
 * @property {{buyer: Record<string, string>, catalogue: Record<string, string>, rules: Record<string, string>, query: Record<string, string>}} words
 */

/** The inputs scene. @param {any} P the params of pipeline (with `queries`) @returns {InputsScene} */
export function inputsScene(P) {
  const Q = P.queries, I = Q.inputs, L = Q.labels, by = new Map(Q.catalog.map((/** @type {any} */ c) => [c.id, c]));
  let x = QI.NAME_W + 16;
  const cols = I.cols.map((/** @type {string} */ attr) => { const w = /** @type {any} */ (COLW)[attr] ?? 90, c = { attr, x, w, head: L[attr] }; x += w + 8; return c; });
  const rows = I.rows.map((/** @type {string} */ id, /** @type {number} */ i) => { const c = /** @type {any} */ (by.get(id)); return { id, name: c.name, y: QI.T_ROW_Y + i * QI.T_PITCH, cells: cols.map((/** @type {any} */ k) => cellText(L, c, k.attr)) }; });
  const user = I.user.map((/** @type {any} */ u, /** @type {number} */ i) => ({ label: u.label, value: u.value, y: QI.ROW_Y + i * QI.ROW_PITCH, lit: u.value.en === I.rule.if.en }));
  const mid = (/** @type {{x: number, w: number}} */ c) => c.x + c.w / 2;
  return {
    kind: 'inputs', presses: 4, buyer: QI.BUYER, catalogue: QI.CAT, rules: QI.RULES, user, cols, rows,
    rule: { if: I.rule.if, then: I.rule.then, ifWord: L.if, thenWord: L.then }, query: I.query, arrowX: [mid(QI.BUYER), mid(QI.CAT), mid(QI.RULES)],
    words: { buyer: L.buyer, catalogue: L.catalogue, rules: L.rules, query: L.query },
  };
}

/**
 * What the layout needs of the params that the schema cannot say: the mini table fits its card (the columns and the names), and the rule is triggered by something the buyer said (an attribute whose value is the rule's `if`). Pure.
 * @param {any} P @returns {Array<{path: string, detail: string}>}
 */
export function inputsLayoutProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const S = inputsScene(P), last = S.cols[S.cols.length - 1];
  if (last.x + last.w > QI.CAT.w - 16) out.push({ path: '$.queries.inputs.cols', detail: `are columns ${Math.round(last.x + last.w)} px wide: the catalogue card holds ${QI.CAT.w - 16}` });
  if (!S.user.some((u) => u.lit)) out.push({ path: '$.queries.inputs.rule.if', detail: 'is not the value of any attribute of the buyer: the page shows the buyer\'s own words lighting the rule' });
  return out;
}
