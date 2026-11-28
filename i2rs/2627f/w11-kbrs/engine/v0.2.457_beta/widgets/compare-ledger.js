// @ts-check
// WP-104 (D-189, briefs 11 and 12; page 15 `limits` "The cost of knowledge" of the I2RS w11 deck, storyboard §3.15; design in prototypes/w11-modes/binding-proposal.md §4.6, U-B, the user's decision D-190): the mode `ledger` of compare. What a knowledge-based
// recommender gains and what it costs, with the remedy beside every cost (D-181: a concern comes with its remedy, and the remedy is a green statement, D-169). One view, `1 + rows` presses (five for the four costs of the page):
//   1       the gains as a strip of chips on top (no cold start, explanations, control for the buyer)
//   2 .. n  one row per press: a cost card (crossed, red) -> an arrow -> its remedy card (ticked, green); under either card an optional line of fact (a number the source gives: what the system cost to build, what a tool saved)
// The rows are free-standing cards, so the row alignment of the cost and its remedy does not depend on both texts staying on one line (the weak point of the mode `columns` for this page, binding-proposal.md R1). The mode draws the text it is given and makes no
// claim of its own; the picture of the kind (cross, tick, arrow, strip) belongs to the mode, not to the params. SCHEMA FIRST (brief 12): schema, step count, rules (`ledgerProblems`), the pure model (`ledgerModel`) and examples; the picture is drawn by ledger-draw.js
// (ledger-scene.js, ledger-frames.js, ledger-grid.js). Tests: tests/js/w11-ledger.test.mjs and w11-ledger-draw.test.mjs.
//
// By hand, the example (the page's four costs; the numbers are the storyboard's: Felfernig et al. 2015, p. 162 for the bottleneck; Felfernig et al. 2007, pp. 1696 and 1698 for VITA, "about 1.5 person-years" and a debugging time cut by about half): three gains, four rows,
// 1 + 4 = 5 presses, four remedies, two lines of fact (the first row's cost and remedy). The deck's own texts come from the content-agent; the default texts here are valid example text for the schema.
import { frag, FRAGMENT, labelsSchema, fragFormulaProblems } from './w11-common.js';

const D_GAINS = [frag('no cold start', 'soğuk başlangıç yok'), frag('explanations', 'açıklanabilirlik'), frag('control for the buyer', 'alıcıya denetim')];
const D_ROWS = [
  { cost: frag('knowledge acquisition bottleneck', 'bilgi edinme darboğazı'), fix: frag('tools to test and diagnose the knowledge base', 'bilgi tabanını sınama ve tanılama araçları'), costNote: frag('about 1.5 person-years to develop and set up one system (VITA)', 'bir sistemi geliştirmek ve kurmak yaklaşık 1,5 kişi-yıl (VITA)'), fixNote: frag('debugging time cut by about half', 'hata ayıklama süresi yaklaşık yarıya indi') },
  { cost: frag('brittleness: the catalogue and the rules change', 'kırılganlık: katalog ve kurallar değişir'), fix: frag('diagnosis and testing, learning from logs', 'tanılama ve sınama, günlüklerden öğrenme') },
  { cost: frag('no signal from a community', 'topluluk sinyali yok'), fix: frag('a hybrid: the knowledge base filters, collaborative filtering ranks', 'hibrit: bilgi tabanı süzer, işbirlikçi filtreleme sıralar') },
  { cost: frag('effort in every session', 'her oturumda çaba'), fix: frag('compound and dynamic critiques, a persistent profile, weights learned from past sessions', 'bileşik ve dinamik değişiklik istekleri, kalıcı profil, geçmiş oturumlardan öğrenilen ağırlıklar') },
];
const D_HEADS = { gains: frag('Gains', 'Kazanımlar'), costs: frag('Costs', 'Maliyetler'), fixes: frag('What helps', 'Ne yardım eder') };
const ROW = {
  type: 'object', required: ['cost', 'fix'], additionalProperties: false,
  properties: { cost: FRAGMENT, fix: FRAGMENT, costNote: FRAGMENT, fixNote: FRAGMENT },
};

/** The params of the mode `ledger`, merged into compare's schema (the registry carries the whole); the param key is `ledger`. */
export const ledgerSchema = {
  type: 'object', additionalProperties: false, title: 'gains, costs and remedies (mode ledger)',
  description: '`gains` are two to four short texts shown as a strip of chips in press 1; `rows` are two to five costs, one press each (so the mode has 1 plus that many presses): a `cost` card (crossed, red) with its `fix` card beside it (ticked, green: a cost never comes without its remedy, D-181), and under either card an optional line of fact (`costNote`, `fixNote`: a number the source gives; an empty or missing text shows none); `heads` are the three short headings. Texts are fragments (`en`, `tr`); the mode draws the text it is given and makes no claim of its own. A text may hold `frac(NUM|DEN)`, `sqrt(BODY)` and `{A+}` (engine/widgets/formula.js); one that does not parse is refused.',
  default: { gains: D_GAINS, rows: D_ROWS, heads: D_HEADS },
  properties: {
    gains: { type: 'array', minItems: 2, maxItems: 4, default: D_GAINS, items: FRAGMENT },
    rows: { type: 'array', minItems: 2, maxItems: 5, default: D_ROWS, items: ROW },
    heads: labelsSchema(D_HEADS),
  },
};
export const ledgerExamples = [{ mode: 'ledger' }];
/** The presses: one for the gains and one per cost row. @param {any} P the params of compare (or of the mode) */
export const ledgerPressesOf = (P) => ((P?.ledger ?? P)?.rows?.length ?? D_ROWS.length) + 1;

// ---- the pure model ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The text of a fragment without surrounding blanks, or '' (a missing text and an empty one are the same: none). @param {any} f */
const text = (f) => (typeof f?.en === 'string' ? f.en.trim() : '');
/**
 * The numbers of the page, all computed: the presses, how many costs there are, how many of them have a remedy and how many lines of fact are shown.
 * @param {any} P the params of compare @returns {{presses: number, costs: number, remedied: number, facts: number}}
 */
export function ledgerModel(P) {
  const rows = /** @type {any[]} */ (P.ledger.rows);
  return { presses: rows.length + 1, costs: rows.length, remedied: rows.filter((r) => text(r.fix)).length, facts: rows.reduce((n, r) => n + (text(r.costNote) ? 1 : 0) + (text(r.fixNote) ? 1 : 0), 0) };
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine). Pure.
 * @param {any} P the params of compare @returns {Array<{path: string, detail: string}>}
 */
export function ledgerProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const bad = (/** @type {string} */ path, /** @type {string} */ detail) => { out.push({ path, detail }); };
  const Q = P.ledger;
  Q.gains.forEach((/** @type {any} */ g, /** @type {number} */ i) => {
    if (!text(g)) bad(`$.ledger.gains[${i}].en`, 'is empty: a gain chip needs its text');
    fragFormulaProblems(g, `$.ledger.gains[${i}]`, out);
  });
  Q.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => {
    if (!text(r.cost)) bad(`$.ledger.rows[${i}].cost.en`, 'is empty: a row is a cost');
    if (!text(r.fix)) bad(`$.ledger.rows[${i}].fix.en`, 'is empty: a cost comes with its remedy (D-181)');
    for (const key of ['cost', 'fix', 'costNote', 'fixNote']) if (r[key]) fragFormulaProblems(r[key], `$.ledger.rows[${i}].${key}`, out);
  });
  for (const key of Object.keys(Q.heads)) if (!text(Q.heads[key])) bad(`$.ledger.heads.${key}.en`, 'is empty: a heading needs its text');
  return out;
}
