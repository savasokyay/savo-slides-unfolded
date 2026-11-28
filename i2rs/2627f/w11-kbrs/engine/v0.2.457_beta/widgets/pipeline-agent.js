// @ts-check
// WP-108 (D-198, D-199; the I2AI closing deck, AIMA chapters 28 and 29; previews prototypes/i2ai-ch28-29/agent.js and more.js `summaryAgent`, binding order binding-proposal.md section 15): the mode `agent` of pipeline. The agent in its environment, the backbone of the term:
// a box in an environment, the percepts coming in, the actions going out, the world changing; the same picture three times. Three views:
//   terms   (page 1 "Three questions to close the term", two presses)  1 the topics of the term fill the agent as chips, in groups (the loop is on the screen from the start); 2 the three questions of the term as cards on top, the topic chips go quiet
//   parts   (page 20 "The agent we built this term", four presses)      the five components of the agent as slots, one lit per press, each with three chips under the box: what the term gave (blue), where it stops (red, dashed, a cross), what helps (green, a tick); 1 the sensors
//           and actuators, 2 state and action selection (a hierarchy of plans), 3 "What do we want?" (the card, top right), 4 learning (labelled pairs against a sentence that labels itself)
//   answers (the summary, four presses)                                 the diagram returns and each of the three questions is answered by a card; 4 the "What do we want?" card once more
// SCHEMA FIRST: schema, step counts (two, four, four), rules (`agentProblems`, texts and the room they have), the pure model (`agentModel`: the rows a flow of chips takes) and examples; the pictures are drawn by agent-draw.js. Every text is a fragment (`en`, `tr`); the numbers and
// positions are computed. Tests: tests/js/i2ai15-agent.test.mjs.
// By hand, the layout rule: a chip is as wide as its longer text (10 px a character, semibold 22 px) + 58 (padding 32, dot 18, gap 8); chips flow in a row 470 px wide (a group of `terms`, 10 px between chips) or 972 px (the chips of one press of `parts`), and the room holds two rows
// (a group box is 150 tall: title 30, two rows of 40 + 10; the chips of `parts` stand in a box 96 tall). The default group "Search" has chips of 17, 16 and 5 characters: 228, 218 and 108 px; 228 + 10 + 218 = 456 <= 470 is the first row, "games" the second: two rows.
import { frag, FRAGMENT, fragSchema, labelsSchema, textOf, longest, labelProblems, fitProblem, fragFormulaProblems } from './i2ai15-common.js';

/** The environment box and the agent box inside it (design px), shared by the three views. */
export const ENV = Object.freeze({ x: 20, y: 96, w: 1640, h: 498 });
export const AG = Object.freeze({ x: 330, y: 160, w: 1020, h: 422 });
/** The room of a flow of chips: a group of `terms`, the chips of one press of `parts`; the pixels a character and the fixed part of a chip; the gap between chips; the rows the room holds. */
export const CHIP = Object.freeze({ perChar: 10, fixed: 58, gap: 10, termsRoom: 470, partsRoom: 972, maxRows: 2 });

const D_LABELS = { environment: frag('Environment', 'Çevre'), agent: frag('Agent', 'Ajan'), percepts: frag('percepts', 'algılar'), actions: frag('actions', 'eylemler'), worldChanges: frag('the world changes', 'dünya değişir') };
const D_QUESTIONS = [frag('Can machines think?', 'Makineler düşünebilir mi?'), frag('Should we, and how?', 'Kurmalı mıyız, nasıl?'), frag('What comes next?', 'Sırada ne var?')];
const D_WISH = frag('What do we want the agent to do?', 'Ajandan ne yapmasını istiyoruz?');
const D_GROUPS = [
  { title: frag('Search', 'Arama'), chips: [frag('uninformed search', 'kör arama'), frag('heuristic search', 'sezgisel arama'), frag('games', 'oyunlar')] },
  { title: frag('Logic and planning', 'Mantık ve planlama'), chips: [frag('propositional logic', 'önerme mantığı'), frag('first-order logic', 'birinci derece mantık'), frag('planning', 'planlama')] },
  { title: frag('Uncertainty', 'Belirsizlik'), chips: [frag('probability', 'olasılık'), frag('Bayesian networks', 'Bayes ağları'), frag('decisions', 'karar verme')] },
  { title: frag('Learning', 'Öğrenme'), chips: [frag('supervised learning', 'gözetimli öğrenme'), frag('neural networks', 'sinir ağları'), frag('reinforcement learning', 'pekiştirmeli öğrenme')] },
];
const D_SLOTS = { state: frag('State of the world', 'Dünyanın durumu'), action: frag('Action selection', 'Eylem seçimi'), want: frag('What we want', 'Ne istiyoruz'), learn: frag('Learning', 'Öğrenme') };
const D_STAGES = [
  { term: frag('term: agents and environments', 'dönemde: ajanlar ve çevre'), limit: frag('limit: cheap sensors do not see', 'sınır: ucuz algılayıcı görmez'), way: frag('way: vision, language and action in one model', 'çözüm: görme, dil ve eylem tek modelde') },
  { term: frag('term: search, logic, planning', 'dönemde: arama, mantık, planlama'), limit: frag('limit: billions of primitive steps', 'sınır: milyarlarca ilkel adım'), way: frag('way: a hierarchy of plans', 'çözüm: planların hiyerarşisi') },
  { term: frag('term: utility and decisions', 'dönemde: fayda ve karar verme'), limit: frag('limit: the right utility is hard to pick', 'sınır: doğru fayda seçmek zor'), way: frag('way: an agent that asks people', 'çözüm: insana soran ajan') },
  { term: frag('term: learning from examples', 'dönemde: örnekten öğrenme'), limit: frag('limit: needs data, and good data', 'sınır: veri ister, iyi veri'), way: frag('way: learn from unlabelled data', 'çözüm: etiketsiz veriden öğrenme') },
];
const D_NOTES = {
  steps: frag('billions of primitive steps', 'milyarlarca ilkel adım'), people: frag('labels written by people', 'etiketleri insanlar yazar'), self: frag('the next word is the label', 'sıradaki sözcük etikettir'),
  cat: frag('cat', 'kedi'), dog: frag('dog', 'köpek'), sentence: frag('The cat sat on the', 'Kedi minderin üstünde'),
};
const D_ANSWERS = [
  { title: frag('Measuring is hard', 'Ölçmek zor'), text: frag('we can test behaviour; consciousness stays an open question', 'davranışı sınayabiliriz; bilinç açık bir soru') },
  { title: frag('Practice gives principles meaning', 'İlkeler uygulamayla anlam kazanır'), text: frag('privacy, fairness, trust, safety, alignment, governance', 'mahremiyet, adalet, güven, güvenlik, hizalama, yönetişim') },
  { title: frag('The parts keep improving', 'Bileşenler gelişiyor'), text: frag('forecasts are distributions; much remains to be done', 'tahminler birer dağılım; yapılacak çok iş var') },
];
const STAGE = { type: 'object', required: ['term', 'limit', 'way'], additionalProperties: false, properties: { term: FRAGMENT, limit: FRAGMENT, way: FRAGMENT } };

/** The params of the mode `agent`, merged into pipeline's schema (the registry carries the whole); the param key is `agent`. */
export const agentSchema = {
  type: 'object', additionalProperties: false, title: 'the agent in its environment (mode agent)',
  description: '`view` is `terms` (page 1: the topics of the term as chips in groups inside the agent, then the three questions of the term; two presses), `parts` (page 20: the five components of the agent as slots, one lit per press with three chips under the box, "What do we want?" in the third press; four presses) or `answers` (the summary: the diagram returns and each of the three questions is answered by a card, then "What do we want?" once more; four presses). `labels` are the fixed words of the picture, `questions` the three questions of the term (views terms and answers), `wish` the text of the "What do we want?" card (views parts and answers). `groups` (view terms): one to four groups, each a `title` and one to three topic chips. `slots` (view parts) name the four slots; `stages` are the four presses of the parts, each a chip for what the term gave (`term`), where it stops (`limit`) and what helps (`way`); `notes` are the small texts of the pictures inside the slots. `answers` (view answers): three cards, a `title` and a `text` each. Texts are fragments (`en`, `tr`); a text may hold `frac(NUM|DEN)`, `sqrt(BODY)` and `{A+}` (engine/widgets/formula.js). Positions and the lit frames are computed.',
  default: { view: 'terms', labels: D_LABELS, questions: D_QUESTIONS, wish: D_WISH, groups: D_GROUPS, slots: D_SLOTS, stages: D_STAGES, notes: D_NOTES, answers: D_ANSWERS },
  properties: {
    view: { type: 'string', enum: ['terms', 'parts', 'answers'], default: 'terms', title: 'the picture' },
    labels: labelsSchema(D_LABELS),
    questions: { type: 'array', minItems: 3, maxItems: 3, default: D_QUESTIONS, items: FRAGMENT },
    wish: fragSchema(D_WISH),
    groups: { type: 'array', minItems: 1, maxItems: 4, default: D_GROUPS, items: { type: 'object', required: ['title', 'chips'], additionalProperties: false, properties: { title: FRAGMENT, chips: { type: 'array', minItems: 1, maxItems: 3, items: FRAGMENT } } } },
    slots: labelsSchema(D_SLOTS),
    stages: { type: 'array', minItems: 4, maxItems: 4, default: D_STAGES, items: STAGE },
    notes: labelsSchema(D_NOTES),
    answers: { type: 'array', minItems: 3, maxItems: 3, default: D_ANSWERS, items: { type: 'object', required: ['title', 'text'], additionalProperties: false, properties: { title: FRAGMENT, text: FRAGMENT } } },
  },
};
export const agentExamples = [{ mode: 'agent' }, { mode: 'agent', agent: { view: 'parts' } }, { mode: 'agent', agent: { view: 'answers' } }];
/** The presses of a view: terms two, parts four, answers four. @param {any} P the params of pipeline (or of the mode) */
export const agentPressesOf = (P) => { const v = (P?.agent ?? P)?.view; return v === 'parts' || v === 'answers' ? 4 : 2; };

// ---- the pure model -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The width of a chip: its longer text (10 px a character) + 58. @param {any} f */
export const chipWidth = (f) => longest(f) * CHIP.perChar + CHIP.fixed;
/**
 * The rows a flow of chips takes in a room: chips are laid in order, a chip that does not fit the rest of the row starts the next one (the browser's flex-wrap).
 * @param {readonly number[]} widths @param {number} room @returns {number}
 */
export function flowRows(widths, room) {
  let rows = widths.length ? 1 : 0, used = 0;
  for (const w of widths) {
    if (used > 0 && used + CHIP.gap + w > room) { rows += 1; used = w; } else used += (used > 0 ? CHIP.gap : 0) + w;
  }
  return rows;
}
/**
 * The numbers of the page, all computed: the presses, the chips and the rows of each group of `terms` and of each press of `parts`.
 * @param {any} P the params of pipeline (or of the mode) @returns {{presses: number, chips: number, groupRows: number[], stageRows: number[]}}
 */
export function agentModel(P) {
  const A = P?.agent ?? P;
  return {
    presses: agentPressesOf(A), chips: A.groups.reduce((n, g) => n + g.chips.length, 0),
    groupRows: A.groups.map((/** @type {any} */ g) => flowRows(g.chips.map(chipWidth), CHIP.termsRoom)),
    stageRows: A.stages.map((/** @type {any} */ s) => flowRows([s.term, s.limit, s.way].map(chipWidth), CHIP.partsRoom)),
  };
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine): every text is there and parses, and each has the room it gets (a pill, a group, a slot, a card). Pure.
 * @param {any} P the params of pipeline @returns {Array<{path: string, detail: string}>}
 */
export function agentProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const A = P.agent ?? P;
  labelProblems(A.labels, '$.agent.labels', out);
  labelProblems(A.slots, '$.agent.slots', out);
  labelProblems(A.notes, '$.agent.notes', out);
  const need = (/** @type {any} */ f, /** @type {string} */ path, /** @type {string} */ what) => { if (!textOf(f)) out.push({ path: `${path}.en`, detail: `is empty: ${what} needs its text` }); fragFormulaProblems(f, path, out); };
  need(A.wish, '$.agent.wish', 'the "What do we want?" card');
  fitProblem(A.wish, 458, 14.5, '$.agent.wish', 'the wish text', out, 2);
  A.questions.forEach((/** @type {any} */ q, /** @type {number} */ i) => { need(q, `$.agent.questions[${i}]`, 'a question'); fitProblem(q, 272, 12, `$.agent.questions[${i}]`, 'the question', out, 2); });
  A.groups.forEach((/** @type {any} */ g, /** @type {number} */ gi) => {
    need(g.title, `$.agent.groups[${gi}].title`, 'a group title'); fitProblem(g.title, 470, 15, `$.agent.groups[${gi}].title`, 'the group title', out);
    g.chips.forEach((/** @type {any} */ c, /** @type {number} */ ci) => { need(c, `$.agent.groups[${gi}].chips[${ci}]`, 'a topic chip'); fitProblem(c, CHIP.termsRoom - CHIP.fixed, CHIP.perChar, `$.agent.groups[${gi}].chips[${ci}]`, 'the chip text', out); });
  });
  A.stages.forEach((/** @type {any} */ st, /** @type {number} */ i) => {
    for (const key of ['term', 'limit', 'way']) { need(st[key], `$.agent.stages[${i}].${key}`, 'a chip'); fitProblem(st[key], CHIP.partsRoom - CHIP.fixed, CHIP.perChar, `$.agent.stages[${i}].${key}`, 'the chip text', out); }
  });
  for (const key of Object.keys(A.slots)) fitProblem(A.slots[key], 228, 13.5, `$.agent.slots.${key}`, 'the slot title', out, 2);
  fitProblem(A.notes.steps, 300, 9.5, '$.agent.notes.steps', 'the note', out);
  fitProblem(A.notes.people, 366, 9.5, '$.agent.notes.people', 'the note', out);
  fitProblem(A.notes.self, 374, 9.5, '$.agent.notes.self', 'the note', out);
  fitProblem(A.notes.cat, 70, 12, '$.agent.notes.cat', 'the word', out);
  fitProblem(A.notes.dog, 70, 12, '$.agent.notes.dog', 'the word', out);
  fitProblem(A.notes.sentence, 316, 10, '$.agent.notes.sentence', 'the sentence', out);
  A.answers.forEach((/** @type {any} */ a, /** @type {number} */ i) => {
    need(a.title, `$.agent.answers[${i}].title`, 'an answer title'); fitProblem(a.title, 278, 17.5, `$.agent.answers[${i}].title`, 'the answer title', out, 3);
    need(a.text, `$.agent.answers[${i}].text`, 'an answer text'); fitProblem(a.text, 278, 10, `$.agent.answers[${i}].text`, 'the answer text', out, 6);
  });
  if (!out.length) {
    const m = agentModel(A);
    m.groupRows.forEach((r, i) => { if (r > CHIP.maxRows) out.push({ path: `$.agent.groups[${i}].chips`, detail: `take ${r} rows: the group holds ${CHIP.maxRows} (shorten a chip or drop one)` }); });
    m.stageRows.forEach((r, i) => { if (r > CHIP.maxRows) out.push({ path: `$.agent.stages[${i}]`, detail: `take ${r} rows of chips: the box holds ${CHIP.maxRows} (shorten a chip)` }); });
  }
  return out;
}
