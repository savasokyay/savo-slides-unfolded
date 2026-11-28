// @ts-check
// WP-104 (D-189, briefs 11 and 12; page 8 `empty-set` of the I2RS w11 deck, storyboard §3.8; design in prototypes/w11-modes/binding-proposal.md §4.5): the mode `budget` of chart-draw. Zero results is a conflict between requests (Junker 2004,
// Example 1, pp. 167-168; Felfernig et al. 2015, pp. 174-178): the options of a car cost more than the budget. Four presses:
//   1 the option chips stack onto the budget bar in order with a running total; what passes the budget is red and hatched; the counter says 0 results
//   2 the conflicts: every minimal set of options that cannot be had together (a pair, here), each with its sum
//   3 the repairs: the minimal sets of options to give up, drawn green with what is left; the system offers them, the choice is the buyer's
//   4 the reverse case, many results: the system suggests the next question to ask, the attribute whose answers split the remaining cars most evenly (entropy in bits; Shimazu 2001, p. 1445)
// The widths of the chips are proportional to the prices. Junker's numbers carry no unit (D-188 S6). SCHEMA FIRST (brief 12): schema, step count (four), rules (`budgetProblems`), the pure model (`budgetModel`: the running totals, the minimal conflicts
// and repairs, the entropies) and examples; the picture is drawn by budget-draw.js. Nothing derived is a param. Tests: tests/js/w11-budget.test.mjs and w11-budget-draw.test.mjs.
//
// By hand, the example (Junker 2004, Example 1, as storyboard §3.8 records it): roof racks 500, CD-player 500, one additional seat 800, metal color 500, special luxury version 2,600; budget 3,000.
//   running totals 500, 1,000, 1,800, 2,300, 4,900 ("the lower bound of 4900 exceeds 3000"); every pair with the luxury version is over the budget (3,100 3,100 3,400 3,100) and no other pair is (800 + 500 = 1,300 at most), and neither is any set without it
//   (2,300), so the minimal conflicts are the four pairs {i, 5}; the minimal repairs (the sets to give up that hit every conflict) are {5} (leaves 2,300) and {1, 2, 3, 4} (leaves 2,600).
//   reverse: 12 cars; seats 3 / 6 / 3 = 1.5 bits; fuel use 6 / 4 / 2 = 1.459 bits; gearbox 8 / 4 = 0.918 bits: ask for the seats.
import { frag, FRAGMENT, labelsSchema, near, entropyBits, fragFormulaProblems } from './w11-common.js';

const opt = (/** @type {string} */ en, /** @type {string} */ tr, /** @type {number} */ price) => ({ label: frag(en, tr), price });
const D_OPTIONS = [opt('roof racks', 'tavan taşıyıcı', 500), opt('CD-player', 'CD çalar', 500), opt('one additional seat', 'bir ek koltuk', 800), opt('metal color', 'metalik renk', 500), opt('special luxury version', 'özel lüks sürüm', 2600)];
/** The fixed words of the picture (budget-draw.js): the headings of the three groups of bars, the budget label, the counter, "the system offers, the buyer chooses", and the words of the reverse case. */
const D_LABELS = {
  all: frag('all options together', 'seçeneklerin hepsi birlikte'), conflicts: frag('conflicts: sets that do not fit together', 'çelişkiler: birlikte sığmayan kümeler'), repairs: frag('repairs: give up one set, the rest fits', 'onarımlar: bir kümeden vazgeç, kalan sığar'),
  giveUp: frag('give up', 'vazgeç'), budget: frag('budget', 'bütçe'), offer: frag('the system offers, the buyer chooses', 'sistem önerir, alıcı seçer'), results: frag('results', 'sonuç'),
  carsLeft: frag('cars left', 'araba kaldı'), split: frag('how the answers split the cars', 'yanıtların arabaları bölüşü'), entropy: frag('entropy, bits', 'entropi, bit'), ask: frag('ask this next', 'sıradaki soru bu'),
};
const D_REVERSE = { total: 12, attributes: [{ label: frag('seats', 'koltuk'), counts: [3, 6, 3] }, { label: frag('gearbox', 'vites'), counts: [8, 4] }, { label: frag('fuel use', 'yakıt tüketimi'), counts: [6, 4, 2] }] };

/** The params of the mode `budget`, merged into chart-draw's schema (the registry carries the whole); the param key is `budget`. */
export const budgetSchema = {
  type: 'object', additionalProperties: false, title: 'the budget and repair mode (mode budget)',
  description: '`options` are three to six requests with a `price`, in the order they stack on the budget bar (the page: the buyer chose a station wagon; the chips are Junker\'s five options); `budget` is the limit. The prices have no unit (the source states none). The running totals, the minimal conflicts (the smallest sets of options that cannot be had together) and the minimal repairs (the smallest sets to give up) are computed, and so are the entropies of `reverse`: the reverse case of press 4 has `total` cars left and `attributes`, each with the `counts` its answers split them into (they add up to `total`); the one that splits them most evenly is suggested. Four presses.',
  default: { options: D_OPTIONS, budget: 3000, reverse: D_REVERSE, labels: D_LABELS },
  properties: {
    labels: labelsSchema(D_LABELS),
    options: { type: 'array', minItems: 3, maxItems: 6, default: D_OPTIONS, items: { type: 'object', required: ['label', 'price'], additionalProperties: false, properties: { label: FRAGMENT, price: { type: 'number', minimum: 1 } } } },
    budget: { type: 'number', minimum: 1, default: 3000 },
    reverse: { type: 'object', required: ['total', 'attributes'], additionalProperties: false, default: D_REVERSE, properties: { total: { type: 'integer', minimum: 2, maximum: 99 }, attributes: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'object', required: ['label', 'counts'], additionalProperties: false, properties: { label: FRAGMENT, counts: { type: 'array', minItems: 2, maxItems: 5, items: { type: 'integer', minimum: 1 } } } } } } },
  },
};
export const budgetExamples = [{ mode: 'budget' }];
export const budgetPresses = 4;

// ---- the pure model ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The indexes of a bit mask, ascending. @param {number} mask @param {number} n @returns {number[]} */
const members = (mask, n) => Array.from({ length: n }, (_, i) => i).filter((i) => (mask >> i) & 1);
/**
 * The numbers of the page, all computed. `conflicts`: the minimal sets of options (indexes) whose prices add up above the budget; `repairs`: the minimal sets to give up that hit every conflict, with what is kept and its total; `entropy`: the bits of each
 * reverse attribute, `best` the index of the biggest, `tie` whether the biggest is not unique.
 * @param {any} P the params of chart-draw @returns {{bounds: number[], total: number, overflow: number, conflicts: number[][], conflictSums: number[], repairs: Array<{drop: number[], keep: number[], keptTotal: number}>, entropy: number[], best: number, tie: boolean}}
 */
export function budgetModel(P) {
  const Q = P.budget, prices = Q.options.map((/** @type {any} */ o) => o.price), n = prices.length, all = (1 << n) - 1;
  const sum = (/** @type {number} */ mask) => members(mask, n).reduce((s, i) => s + prices[i], 0);
  const bounds = prices.map((/** @type {number} */ _p, /** @type {number} */ i) => sum((1 << (i + 1)) - 1));
  /** @type {number[]} */ const conflictMasks = [];
  for (let m = 1; m <= all; m++) if (sum(m) > Q.budget && members(m, n).every((i) => sum(m & ~(1 << i)) <= Q.budget)) conflictMasks.push(m);
  const hits = (/** @type {number} */ r) => conflictMasks.every((c) => (c & r) !== 0);
  /** @type {number[]} */ const repairMasks = [];
  for (let r = 1; r <= all; r++) if (hits(r) && members(r, n).every((i) => !hits(r & ~(1 << i)))) repairMasks.push(r);
  const entropy = Q.reverse.attributes.map((/** @type {any} */ a) => entropyBits(a.counts));
  const top = Math.max(...entropy);
  return {
    bounds, total: bounds[n - 1], overflow: Math.max(0, bounds[n - 1] - Q.budget),
    conflicts: conflictMasks.map((m) => members(m, n)), conflictSums: conflictMasks.map(sum),
    repairs: repairMasks.map((r) => ({ drop: members(r, n), keep: members(all & ~r, n), keptTotal: sum(all & ~r) })),
    entropy, best: entropy.indexOf(top), tie: entropy.filter((/** @type {number} */ h) => near(h, top)).length > 1,
  };
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine). Pure.
 * @param {any} P the params of chart-draw @returns {Array<{path: string, detail: string}>}
 */
export function budgetProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const bad = (/** @type {string} */ path, /** @type {string} */ detail) => { out.push({ path, detail }); };
  const Q = P.budget;
  Q.options.forEach((/** @type {any} */ o, /** @type {number} */ i) => {
    if (o.price > Q.budget) bad(`$.budget.options[${i}].price`, `is ${o.price}, above the budget ${Q.budget}: one option alone is over it, the page is about options that clash together`);
    fragFormulaProblems(o.label, `$.budget.options[${i}].label`, out);
  });
  Q.reverse.attributes.forEach((/** @type {any} */ a, /** @type {number} */ i) => {
    const s = a.counts.reduce((/** @type {number} */ t, /** @type {number} */ c) => t + c, 0);
    if (s !== Q.reverse.total) bad(`$.budget.reverse.attributes[${i}].counts`, `add up to ${s}, not to the ${Q.reverse.total} cars left`);
  });
  if (out.length === 0) {
    const m = budgetModel(P);
    if (m.total <= Q.budget) bad('$.budget.options', `cost ${m.total} together, within the budget ${Q.budget}: the page starts with no result`);
    else {
      if (m.conflicts.length > 6) bad('$.budget.options', `have ${m.conflicts.length} minimal conflicts: more than the picture can show (6)`);
      if (m.repairs.length > 3) bad('$.budget.options', `have ${m.repairs.length} minimal repairs: more than the picture can show (3)`);
      if (m.conflicts.length <= 6 && m.repairs.length <= 3 && m.conflicts.length + m.repairs.length > 8) bad('$.budget.options', `have ${m.conflicts.length} conflicts and ${m.repairs.length} repairs: the picture has room for 8 bars together (one row each, 22 px type)`);
    }
    if (m.tie) bad('$.budget.reverse.attributes', 'have two attributes with the same biggest entropy: the suggestion would be a coin toss');
  }
  return out;
}
