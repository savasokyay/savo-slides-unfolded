// @ts-check
// WP-108 (D-198, D-199; the I2AI closing deck, AIMA chapters 28 and 29; previews prototypes/i2ai-ch28-29/strip.js `stripA` and more.js `aheadA`, binding order binding-proposal.md section 15): the mode `strip` of compare. A strip of cards on a time line, in two views:
//   tradeoffs (page 7 "Powerful tools, side effects", three presses)  1 the technologies come in one after the other, each card with its benefit above (a green chip with a tick) and its side effect below (a red dashed chip with a cross); 2 artificial intelligence joins as the last
//             card, with its benefit and the harms the textbook lists; 3 the duty (promote the positive, avoid or reduce the negative) and the gold sentence
//   ahead     (page 25 "The future", two presses)  the strip of page 7 is back with other technologies (state 0: four cards, no chips); 1 artificial intelligence joins, with the chip "but it may be different"; 2 three chips: the positive effects, the side effects that fell on the
//             disadvantaged most (red) and the investment in reducing the negative (green). Turing's sentence is not on this page (D-199): it stays in the closing.
// SCHEMA FIRST: schema, step counts (three, two), rules (`stripProblems`, texts and the room they have), the pure model (`slotLayout`: where the cards stand) and examples; the pictures are drawn by strip-draw.js. Texts are fragments (`en`, `tr`); the positions are computed.
// Tests: tests/js/i2ai15-strip.test.mjs.
// By hand: n slots share the 1560 px from x = 60: three slots are 420 wide at x = 60, 620, 1180; four are 330 wide at x = 60, 470, 880, 1290; five are 280 wide at x = 60, 380, 700, 1020, 1340. In the view tradeoffs the gold sentence has the room left of the last card:
// last x - 60 - 60 = 1060 (three slots) or 1170 (four).
import { frag, FRAGMENT, textOf, fitProblem, fragFormulaProblems } from './i2ai15-common.js';
import { ICON_NAMES } from './pictos.js';

/** The press count of every view. */
export const PRESSES = Object.freeze({ tradeoffs: 3, ahead: 2 });
export const VIEWS = Object.freeze(Object.keys(PRESSES));
/** Where the cards stand: the width of a card and its left edge, by the number of slots (design px, the technologies and artificial intelligence). */
export const SLOTS = Object.freeze({ 3: { w: 420, xs: [60, 620, 1180] }, 4: { w: 330, xs: [60, 470, 880, 1290] }, 5: { w: 280, xs: [60, 380, 700, 1020, 1340] } });
/** The card and its slot: `slotLayout(n)` for n = 3, 4 or 5 slots. @param {number} n */
export const slotLayout = (n) => /** @type {Record<number, {w: number, xs: number[]}>} */ (SLOTS)[n];
const ICON = { type: 'string', enum: [...ICON_NAMES] };

// ---- tradeoffs (page 7) -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_TRADEOFFS = {
  cards: [
    { icon: 'gear', name: frag('internal combustion engine', 'içten yanmalı motor'), gain: frag('mobility and power', 'hareket ve güç'), cost: frag('air pollution and climate change', 'hava kirliliği ve iklim') },
    { icon: 'atom', name: frag('nuclear fission', 'nükleer fisyon'), gain: frag('energy', 'enerji'), cost: frag('Chernobyl and weapons', 'Çernobil ve silahlar') },
  ],
  ai: {
    icon: 'machine', name: frag('artificial intelligence', 'yapay zekâ'), gain: frag('many uses, many users', 'birçok kullanım, birçok kullanıcı'),
    costs: [frag('lethal autonomous weapons', 'ölümcül otonom silahlar'), frag('surveillance and privacy', 'gözetim ve mahremiyet'), frag('unfair bias', 'haksız yanlılık')],
  },
  duty: frag('promote the positive; avoid or reduce the negative', 'olumluyu büyüt; olumsuzu önle ya da azalt'),
  gold: frag('Everyone who builds AI, and every organisation, is responsible for it.', 'Yapay zekâyı kuran herkes ve her kurum bundan sorumludur.'),
};
const TRADEOFFS_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_TRADEOFFS, title: 'the tradeoffs view (page 7)',
  description: '`cards` are the technologies of the past, two or three (`icon`, `name`, `gain`: what it was built for, `cost`: its side effect); `ai` is the last card (`icon`, `name`, `gain`, and the `costs` the textbook lists, one to three); `duty` is the line under the strip and `gold` the closing sentence. Three presses: the technologies, artificial intelligence, the duty and the gold sentence.',
  properties: {
    cards: { type: 'array', minItems: 2, maxItems: 3, default: D_TRADEOFFS.cards, items: { type: 'object', required: ['icon', 'name', 'gain', 'cost'], additionalProperties: false, properties: { icon: ICON, name: FRAGMENT, gain: FRAGMENT, cost: FRAGMENT } } },
    ai: { type: 'object', required: ['icon', 'name', 'gain', 'costs'], additionalProperties: false, default: D_TRADEOFFS.ai, properties: { icon: ICON, name: FRAGMENT, gain: FRAGMENT, costs: { type: 'array', minItems: 1, maxItems: 3, items: FRAGMENT } } },
    duty: FRAGMENT, gold: FRAGMENT,
  },
};

// ---- ahead (page 25) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_AHEAD = {
  cards: [{ icon: 'items', name: frag('printing', 'matbaa') }, { icon: 'bucket', name: frag('plumbing', 'sıhhi tesisat') }, { icon: 'target', name: frag('air travel', 'hava yolculuğu') }, { icon: 'screen', name: frag('telephony', 'telefon') }],
  ai: { icon: 'machine', name: frag('artificial intelligence', 'yapay zekâ') },
  labels: {
    diff: frag('but it may be different', 'ama farklı da olabilir'), pos: frag('positive effects', 'olumlu etkiler'), neg: frag('side effects hit the disadvantaged most', 'yan etkiler en çok dezavantajlı kesimi vurdu'),
    inv: frag('invest in reducing the negative', 'olumsuzu azaltmaya yatırım yap'),
  },
};
const AHEAD_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_AHEAD, title: 'the ahead view (page 25)',
  description: '`cards` are four technologies (`icon`, `name`), `ai` the card that joins (`icon`, `name`); `labels` are the four chips: `diff` under the new card, `pos` (green), `neg` (red) and `inv` (green). Two presses: artificial intelligence joins, then the three chips. The four cards stand from the start.',
  properties: {
    cards: { type: 'array', minItems: 4, maxItems: 4, default: D_AHEAD.cards, items: { type: 'object', required: ['icon', 'name'], additionalProperties: false, properties: { icon: ICON, name: FRAGMENT } } },
    ai: { type: 'object', required: ['icon', 'name'], additionalProperties: false, default: D_AHEAD.ai, properties: { icon: ICON, name: FRAGMENT } },
    labels: { type: 'object', additionalProperties: false, default: D_AHEAD.labels, properties: { diff: FRAGMENT, pos: FRAGMENT, neg: FRAGMENT, inv: FRAGMENT } },
  },
};

/** The params of the mode `strip`, merged into compare's schema (the registry carries the whole); the param key is `strip`. */
export const stripSchema = {
  type: 'object', additionalProperties: false, title: 'a strip of cards on a time line (mode strip)',
  description: '`view` is `tradeoffs` (page 7: technologies of the past with their benefit above and side effect below, then artificial intelligence with the harms the textbook lists, the duty and the gold sentence; three presses) or `ahead` (page 25: the strip returns with other technologies, artificial intelligence joins, three chips; two presses); each view has its own params (`tradeoffs`, `ahead`), all with defaults. Texts are fragments (`en`, `tr`); a text may hold `frac(NUM|DEN)`, `sqrt(BODY)` and `{A+}` (engine/widgets/formula.js). The positions of the cards are computed, never a param.',
  default: { view: 'tradeoffs', tradeoffs: D_TRADEOFFS, ahead: D_AHEAD },
  properties: { view: { type: 'string', enum: [...VIEWS], default: 'tradeoffs', title: 'the picture' }, tradeoffs: TRADEOFFS_SCHEMA, ahead: AHEAD_SCHEMA },
};
export const stripExamples = VIEWS.map((view) => ({ mode: 'strip', strip: { view } }));
/** The presses of a view. @param {any} P the params of compare (or of the mode) */
export const stripPressesOf = (P) => /** @type {Record<string, number>} */ (PRESSES)[(P?.strip ?? P)?.view] ?? PRESSES.tradeoffs;

// ---- the pure model -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The numbers of a view, all computed: the slots and, in the view tradeoffs, the room of the gold sentence. @param {any} P the params of compare (or of the mode) */
export function stripModel(P) {
  const S = P?.strip ?? P;
  const out = { presses: stripPressesOf(S) };
  if (S.view === 'tradeoffs') {
    const n = S.tradeoffs.cards.length + 1, lay = slotLayout(n);
    return { ...out, slots: n, w: lay.w, xs: lay.xs, goldW: lay.xs[n - 1] - 120 };
  }
  const lay = slotLayout(5);
  return { ...out, slots: 5, w: lay.w, xs: lay.xs };
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine): every text is there, parses and has its room in the slot of its card (the chosen view only). Pure.
 * @param {any} P the params of compare @returns {Array<{path: string, detail: string}>}
 */
export function stripProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const S = P.strip ?? P;
  const need = (/** @type {any} */ f, /** @type {string} */ path, /** @type {string} */ what) => { if (!textOf(f)) out.push({ path: `${path}.en`, detail: `is empty: ${what} needs its text` }); fragFormulaProblems(f, path, out); };
  const M = /** @type {any} */ (stripModel(S));
  if (S.view === 'tradeoffs') {
    const T = S.tradeoffs, chip = (/** @type {number} */ w) => w - 64, nameRoom = (/** @type {number} */ w) => w - 126;
    T.cards.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
      const p = `$.strip.tradeoffs.cards[${i}]`;
      need(c.name, `${p}.name`, 'a card name'); fitProblem(c.name, nameRoom(M.w), 14.6, `${p}.name`, 'the card name', out, 2);
      need(c.gain, `${p}.gain`, 'a benefit'); fitProblem(c.gain, chip(M.w), 10.4, `${p}.gain`, 'the benefit chip', out);
      need(c.cost, `${p}.cost`, 'a side effect'); fitProblem(c.cost, chip(M.w), 10.4, `${p}.cost`, 'the side-effect chip', out);
    });
    need(T.ai.name, '$.strip.tradeoffs.ai.name', 'the last card'); fitProblem(T.ai.name, nameRoom(M.w), 14.6, '$.strip.tradeoffs.ai.name', 'the card name', out, 2);
    need(T.ai.gain, '$.strip.tradeoffs.ai.gain', 'a benefit'); fitProblem(T.ai.gain, chip(M.w), 10.4, '$.strip.tradeoffs.ai.gain', 'the benefit chip', out);
    T.ai.costs.forEach((/** @type {any} */ c, /** @type {number} */ i) => { need(c, `$.strip.tradeoffs.ai.costs[${i}]`, 'a harm'); fitProblem(c, chip(M.w), 10.4, `$.strip.tradeoffs.ai.costs[${i}]`, 'the harm chip', out); });
    need(T.duty, '$.strip.tradeoffs.duty', 'the duty line'); fitProblem(T.duty, M.goldW ?? 1060, 10.4, '$.strip.tradeoffs.duty', 'the duty line', out);
    need(T.gold, '$.strip.tradeoffs.gold', 'the gold sentence'); fitProblem(T.gold, M.goldW ?? 1060, 14.5, '$.strip.tradeoffs.gold', 'the gold sentence', out);
  } else if (S.view === 'ahead') {
    const A = S.ahead, nameRoom = M.w - 104;
    A.cards.forEach((/** @type {any} */ c, /** @type {number} */ i) => { need(c.name, `$.strip.ahead.cards[${i}].name`, 'a card name'); fitProblem(c.name, nameRoom, 13.5, `$.strip.ahead.cards[${i}].name`, 'the card name', out, 2); });
    need(A.ai.name, '$.strip.ahead.ai.name', 'the new card'); fitProblem(A.ai.name, nameRoom, 13.5, '$.strip.ahead.ai.name', 'the card name', out, 2);
    const ROOM = { diff: M.w - 36, pos: 356, neg: 636, inv: 456 };   // the chips of the view: the key chip has no sign (a card width less 36), the others 420, 700 and 520 px wide less 64 for the sign, the padding and the border
    for (const [key, room] of Object.entries(ROOM)) { need(A.labels[key], `$.strip.ahead.labels.${key}`, 'a label'); fitProblem(A.labels[key], room, 10.4, `$.strip.ahead.labels.${key}`, `the label "${key}"`, out); }
  }
  return out;
}
