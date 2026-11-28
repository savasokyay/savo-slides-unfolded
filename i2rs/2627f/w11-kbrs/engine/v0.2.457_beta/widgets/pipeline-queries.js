// @ts-check
// WP-104 (D-189, briefs 11 and 12; pages 5 `kb-inputs` and 3 `two-ways` of the I2RS w11 deck, storyboard §3.5 and §3.3; design in prototypes/w11-modes/binding-proposal.md §4.4): the mode `queries` of pipeline. How a need becomes a query in a
// knowledge-based recommender, as boxes, cards and arrows. Two views:
//   inputs  (page 5, four presses)  the three inputs of the knowledge base (Felfernig et al. 2015, Definition 5.1): the buyer's attributes, the catalogue, a rule that lights ("if long trips then fuel use <= 6 L/100 km"), then the three flow into one query
//   ways    (page 3, six presses)   one need, two ways to say it: a split scene (the constraints take cars out of the catalogue on the left; on the right the cars settle in rings by their similarity to a target car), the two interaction loops,
//           the evidence bar of a real log (Entree: the share of sessions that start with a criterion form, the share with at least one critique), the gold sentence
//   sessions (page 14, five presses) the same buyer in two sessions (U-A, the user's decision): the first starts with the system's default weights (equal) and asks many questions, the second starts with the weights learned from the first and
//           asks fewer; the three steps a persistent model can personalise (the book's §5.4: the weights of utility and similarity, suggesting constraints, dynamic critiques); the evidence of a real study (Thompson et al. 2004, pp. 409-412: the
//           Adaptive Place Advisor, a restaurant recommender, 24 people, interactions and time per conversation with and without a persistent model, and what did not change); the gold sentence
// SCHEMA FIRST (brief 12): schema, step counts (four, six and five), rules (`queriesProblems`), the pure model (`queriesModel`: who the constraints leave, the ranking around the target and its rings; `sessionsModel`: the questions saved and
// the weights that moved) and examples; the pictures are drawn by queries-draw.js (inputs-*.js, ways-*.js, sessions-*.js). What is computed is not a param. Tests: tests/js/w11-queries.test.mjs, w11-inputs-draw.test.mjs, w11-ways-draw.test.mjs and w11-sessions-draw.test.mjs.
// By hand, sessions (the invented example): the default weights are 0.25 each (price, power, safety, boot space), the learned ones 0.5 / 0.1 / 0.25 / 0.15: the weights move by +0.25, -0.15, 0 and -0.10, so price moved most; the questions 8 -> 4 save 4 (50 %).
// The default texts of `sessions` are valid example text for the schema; the deck's own sentences and numbers come from the content-agent (Thompson et al. 2004, pp. 409-412; the labels "first" and "last" read the storyboard's arrows 8.7 -> 5.5 as first to last conversation, to be verified there).
//
// By hand, the examples (the invented catalogue of w11-common.js): ways, cards A B C D E F G I; the left constraints price <= 30,000 (D 31,500 and F 36,900 go) and at least 5 seats (I has 4) leave A B C E G. The right: target B, the weighted similarity
// of w11-common.js (price 0.4, seats, fuel, power 0.2); the other seven cards ordered by it, in rings of two (nearest first).
import { TOY_CARS, CONSTRAINT_SCHEMA, DEFAULT_CONSTRAINTS, DEFAULT_SIM_ATTRS, SIM_ATTR_SCHEMA, ATTRS, catalogSchema, evidenceSchema, evidenceProblems, frag, FRAGMENT, fragSchema, near, passes, carsById, constraintProblems, simAttrProblems, similarityRanking, rankDesc, fragFormulaProblems, labelsSchema } from './w11-common.js';
import { Q_LABELS } from './inputs-scene.js';                                  // the fixed words of the pictures (the mode's `labels`)

const D_USER = [
  { label: frag('household', 'hane'), value: frag('family of five', 'beş kişilik aile') }, { label: frag('budget', 'bütçe'), value: frag('up to 30,000 €', 'en çok 30.000 €') },
  { label: frag('use', 'kullanım'), value: frag('long trips', 'uzun yolculuk') }, { label: frag('experience', 'deneyim'), value: frag('first car of this size', 'bu boyda ilk araba') },
];
const D_RULE = { if: frag('long trips', 'uzun yolculuk'), then: frag('fuel use ≤ 6 L/100 km', 'yakıt tüketimi ≤ 6 L/100 km') };
const D_QUERY = frag('price ≤ 30,000 ∧ seats ≥ 5 ∧ fuel use ≤ 6', 'fiyat ≤ 30.000 ∧ koltuk ≥ 5 ∧ yakıt tüketimi ≤ 6');
const INPUTS_SCHEMA = {
  type: 'object', additionalProperties: false, default: { user: D_USER, rows: ['A', 'B', 'C', 'G'], cols: ['price', 'seats', 'fuel'], rule: D_RULE, query: D_QUERY }, title: 'the inputs view (page 5)',
  description: '`user` are two to four attributes of the buyer (`label`, `value`); `rows` are two to five catalogue ids shown in the mini catalogue and `cols` two to four of their attributes; `rule` is the rule that lights ("if" `if`, "then" `then`); `query` is the one query the three inputs flow into (a sentence; the deck\'s own invented rule, its shape is Felfernig\'s filter condition). Four presses.',
  properties: {
    user: { type: 'array', minItems: 2, maxItems: 4, default: D_USER, items: { type: 'object', required: ['label', 'value'], additionalProperties: false, properties: { label: FRAGMENT, value: FRAGMENT } } },
    rows: { type: 'array', minItems: 2, maxItems: 5, default: ['A', 'B', 'C', 'G'], items: { type: 'string', minLength: 1, maxLength: 8 } },
    cols: { type: 'array', minItems: 2, maxItems: 4, default: ['price', 'seats', 'fuel'], items: { type: 'string', enum: [...ATTRS] } },
    rule: { type: 'object', required: ['if', 'then'], additionalProperties: false, default: D_RULE, properties: { if: FRAGMENT, then: FRAGMENT } }, query: fragSchema(D_QUERY),
  },
};

const D_NEEDS = { constraint: frag('"At most my budget, at least five seats"', '"En çok bütçem kadar, en az beş koltuk"'), example: frag('"Like this one, but cheaper"', '"Buna benzer, ama daha ucuz"') };
const D_CARDS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'I'];
const D_FILTERS = DEFAULT_CONSTRAINTS.slice(0, 2);
const D_LOOPS = [
  { title: frag('constraint-based loop', 'kısıt tabanlı döngü'), nodes: [frag('state the requirements', 'istekleri söyle'), frag('see the results', 'sonuçları gör'), frag('accept?', 'kabul mü?'), frag('relax or add a requirement', 'bir isteği gevşet ya da ekle')] },
  { title: frag('case-based loop', 'vaka tabanlı döngü'), nodes: [frag('name a target car', 'bir hedef araba söyle'), frag('see the similar cars', 'benzer arabaları gör'), frag('accept?', 'kabul mü?'), frag('ask for a change', 'bir değişiklik iste')] },
];
const D_WEVID = {
  title: frag('Sessions of a real recommender', 'Gerçek bir önericinin oturumları'),
  bars: [{ label: frag('started with a criterion form', 'bir ölçüt formuyla başladı'), value: 0.88 }, { label: frag('had at least one critique', 'en az bir değişiklik isteği vardı'), value: 0.46 }],
  scale: 'share', unit: '', context: frag('a restaurant recommender\'s log, Chicago, 1996 to 1999; share of sessions; aggregated counts', 'bir restoran önericisinin günlüğü, Chicago, 1996–1999; oturumların payı; toplulaştırılmış sayı'), source: 'EntreeUCI',
};
const D_WGOLD = frag('There is no strict rule for the interface: the goal is to guide the user through a complex product space.', 'Arayüz için katı bir kural yoktur: amaç kullanıcıyı karmaşık bir ürün uzayında yönlendirmektir.');
const WAYS_SCHEMA = {
  type: 'object', additionalProperties: false, title: 'the ways view (page 3)',
  default: { needs: D_NEEDS, cards: D_CARDS, filters: D_FILTERS, target: 'B', attrs: DEFAULT_SIM_ATTRS, loops: D_LOOPS, evidence: D_WEVID, gold: D_WGOLD },
  description: '`needs` are the same need in two sentences (`constraint`, `example`); `cards` are four to eight catalogue ids shown in the scene; `filters` (one or two constraints, as in cars/filter) take cards out on the left (each takes at least one out and one is left); `target` is the card (one of `cards`) the right half is built around and `attrs` the weighted attributes of the similarity (the same function as cars/similarity); the other cards settle in rings of two by that similarity, nearest first (computed). `loops` are the two interaction loops (a `title` and three or four step names each); `evidence` is the real log (two shares of the same sessions, with their context); `gold` is the sentence of press 6. Six presses.',
  properties: {
    needs: { type: 'object', required: ['constraint', 'example'], additionalProperties: false, default: D_NEEDS, properties: { constraint: FRAGMENT, example: FRAGMENT } },
    cards: { type: 'array', minItems: 4, maxItems: 8, default: D_CARDS, items: { type: 'string', minLength: 1, maxLength: 8 } },
    filters: { type: 'array', minItems: 1, maxItems: 2, default: D_FILTERS, items: CONSTRAINT_SCHEMA },
    target: { type: 'string', minLength: 1, maxLength: 8, default: 'B' }, attrs: { type: 'array', minItems: 2, maxItems: 4, default: DEFAULT_SIM_ATTRS, items: SIM_ATTR_SCHEMA },
    loops: { type: 'array', minItems: 2, maxItems: 2, default: D_LOOPS, items: { type: 'object', required: ['title', 'nodes'], additionalProperties: false, properties: { title: FRAGMENT, nodes: { type: 'array', minItems: 3, maxItems: 4, items: FRAGMENT } } } },
    evidence: evidenceSchema(D_WEVID), gold: fragSchema(D_WGOLD),
  },
};

const D_DIMS = [frag('price', 'fiyat'), frag('power', 'güç'), frag('safety', 'güvenlik'), frag('boot space', 'bagaj hacmi')];
const D_FIRST = { weights: [0.25, 0.25, 0.25, 0.25], questions: 8 };
const D_SECOND = { weights: [0.5, 0.1, 0.25, 0.15], questions: 4 };
const D_STEPS = [frag('the weights of utility and similarity', 'fayda ve benzerlik ağırlıkları'), frag('suggesting constraints', 'kısıt önerisi'), frag('dynamic critiques', 'dinamik değişiklik istekleri')];
const D_PCONTEXT = frag('the Adaptive Place Advisor, a restaurant recommender; 24 people; an experiment with a control group (Thompson et al. 2004)', 'Adaptive Place Advisor, bir restoran önericisi; 24 kişi; kontrol gruplu bir deney (Thompson vd. 2004)');
const D_PINTER = {
  title: frag('Interactions per conversation', 'Konuşma başına etkileşim'),
  bars: [{ label: frag('persistent model, first', 'kalıcı model, ilk'), value: 8.7 }, { label: frag('persistent model, last', 'kalıcı model, son'), value: 5.5 }, { label: frag('control, first', 'kontrol, ilk'), value: 7.6 }, { label: frag('control, last', 'kontrol, son'), value: 10.3 }],
  scale: 'max', unit: '', context: D_PCONTEXT, source: 'Thompson2004',
};
const D_PTIME = {
  title: frag('Time per conversation (seconds)', 'Konuşma başına süre (saniye)'),
  bars: [{ label: frag('persistent model, first', 'kalıcı model, ilk'), value: 181 }, { label: frag('persistent model, last', 'kalıcı model, son'), value: 96 }],
  scale: 'max', unit: '', context: D_PCONTEXT, source: 'Thompson2004',
};
const D_PEVID = [D_PINTER, D_PTIME];
const D_PUNCHANGED = frag('No significant difference in the hit rate or the rejection rate.', 'İsabet oranında ve reddetme oranında anlamlı fark yok.');
const D_PGOLD = frag('A car is rarely bought and costs a lot: the past gets old, so the system uses it with care.', 'Araba seyrek alınır ve pahalıdır: geçmiş eskir, sistem onu dikkatle kullanır.');
const SESSION = (/** @type {{weights: number[], questions: number}} */ d) => ({
  type: 'object', required: ['weights', 'questions'], additionalProperties: false, default: d,
  properties: { weights: { type: 'array', minItems: 2, maxItems: 4, default: d.weights, items: { type: 'number', minimum: 0, maximum: 1 } }, questions: { type: 'integer', minimum: 1, maximum: 12, default: d.questions } },
});
const SESSIONS_SCHEMA = {
  type: 'object', additionalProperties: false, title: 'the sessions view (page 14)',
  default: { dims: D_DIMS, first: D_FIRST, second: D_SECOND, steps: D_STEPS, evidence: D_PEVID, unchanged: D_PUNCHANGED, gold: D_PGOLD },
  description: '`dims` are two to four dimensions of interest whose importance weights the system keeps (a `label` each); `first` is the first session: the `weights` the system starts with, one per dimension, adding up to 1 (the defaults, equal), and the number of `questions` it asks (the example is invented); `second` is the second session: the weights learned from the first (they differ from the first\'s) and fewer questions; `steps` are the three things a persistent model can personalise; `evidence` are one or two boxes of a real study (interactions and time per conversation), each with its context; `unchanged` is what did not change in that study; `gold` is the sentence of press 5. The questions saved and the weights that moved are computed. Five presses.',
  properties: {
    dims: { type: 'array', minItems: 2, maxItems: 4, default: D_DIMS, items: FRAGMENT },
    first: SESSION(D_FIRST), second: SESSION(D_SECOND),
    steps: { type: 'array', minItems: 3, maxItems: 3, default: D_STEPS, items: FRAGMENT },
    evidence: { type: 'array', minItems: 1, maxItems: 2, default: D_PEVID, items: evidenceSchema(D_PINTER) },
    unchanged: fragSchema(D_PUNCHANGED), gold: fragSchema(D_PGOLD),
  },
};

/** The params of the mode `queries`, merged into pipeline's schema (the registry carries the whole). */
export const queriesSchema = {
  type: 'object', additionalProperties: false, title: 'the query schemes mode (mode queries)',
  description: '`view` is `inputs` (page 5: the buyer\'s attributes, the catalogue and a rule flow into one query), `ways` (page 3: one need said as constraints or as a target example, the two loops, the evidence of a real log) or `sessions` (page 14: the same buyer in two sessions, the second starting with learned weights and asking fewer questions, the evidence of a real study). `catalog` is the toy car catalogue (invented; no label on the slide, D-129). `labels` are the fixed words of the pictures.',
  default: { view: 'inputs', catalog: structuredClone(TOY_CARS), inputs: { user: D_USER, rows: ['A', 'B', 'C', 'G'], cols: ['price', 'seats', 'fuel'], rule: D_RULE, query: D_QUERY }, ways: { needs: D_NEEDS, cards: D_CARDS, filters: D_FILTERS, target: 'B', attrs: DEFAULT_SIM_ATTRS, loops: D_LOOPS, evidence: D_WEVID, gold: D_WGOLD }, sessions: { dims: D_DIMS, first: D_FIRST, second: D_SECOND, steps: D_STEPS, evidence: D_PEVID, unchanged: D_PUNCHANGED, gold: D_PGOLD }, labels: Q_LABELS },
  properties: { view: { type: 'string', enum: ['inputs', 'ways', 'sessions'], default: 'inputs' }, catalog: catalogSchema(), inputs: INPUTS_SCHEMA, ways: WAYS_SCHEMA, sessions: SESSIONS_SCHEMA, labels: labelsSchema(Q_LABELS) },
};
export const queriesExamples = [{ mode: 'queries' }, { mode: 'queries', queries: { view: 'ways' } }, { mode: 'queries', queries: { view: 'sessions' } }];
/** The presses of a view: `inputs` four, `ways` six, `sessions` five. @param {any} P the params of pipeline (or of the mode) */
export const queriesPressesOf = (P) => { const v = (P?.queries ?? P)?.view; return v === 'ways' ? 6 : v === 'sessions' ? 5 : 4; };

// ---- the pure model ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The `ways` numbers: per filter the cards it takes out and the ids left, the survivors, the cards by similarity to the target (nearest first, the target excluded) and their rings of two. @param {any} Q the params of the mode @returns {{steps: Array<{out: string[], left: string[]}>, survivors: string[], ranking: string[], rings: string[][], tie: boolean}} */
export function queriesModel(Q) {
  const w = Q.ways, by = new Map(Q.catalog.map((/** @type {any} */ c) => [c.id, c]));
  let left = [...w.cards];
  const steps = w.filters.map((/** @type {any} */ k) => { const keep = left.filter((/** @type {string} */ id) => passes(by.get(id), k)); const out = left.filter((/** @type {string} */ id) => !keep.includes(id)); left = keep; return { out, left: [...keep] }; });
  const rows = similarityRanking(/** @type {any} */ (by.get(w.target)), w.cards.filter((/** @type {string} */ id) => id !== w.target).map((/** @type {string} */ id) => by.get(id)), w.attrs);
  const ranking = rows.map((r) => r.id), rings = [];
  for (let i = 0; i < ranking.length; i += 2) rings.push(ranking.slice(i, i + 2));
  return { steps, survivors: left, ranking, rings, tie: rankDesc(rows.map((r) => ({ id: r.id, v: r.total }))).tie };
}

/**
 * The `sessions` numbers: how many questions the second session saves (and the share of the first session's), how far each weight moved (second minus first) and which moved most (`tie`: not unique).
 * @param {any} Q the params of the mode @returns {{saved: number, savedShare: number, shift: number[], biggest: number, tie: boolean}}
 */
export function sessionsModel(Q) {
  const S = Q.sessions, shift = S.first.weights.map((/** @type {number} */ w, /** @type {number} */ i) => S.second.weights[i] - w), mag = shift.map(Math.abs), top = Math.max(...mag);
  return { saved: S.first.questions - S.second.questions, savedShare: (S.first.questions - S.second.questions) / S.first.questions, shift, biggest: mag.indexOf(top), tie: mag.filter((/** @type {number} */ x) => near(x, top)).length > 1 };
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine). Pure.
 * @param {any} P the params of pipeline @returns {Array<{path: string, detail: string}>}
 */
export function queriesProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const bad = (/** @type {string} */ path, /** @type {string} */ detail) => { out.push({ path, detail }); };
  const Q = P.queries;
  if (Q.view === 'inputs') {
    const I = Q.inputs;
    carsById(Q.catalog, I.rows, '$.queries.inputs.rows', out);
    if (new Set(I.rows).size !== I.rows.length) bad('$.queries.inputs.rows', 'names a car twice');
    if (new Set(I.cols).size !== I.cols.length) bad('$.queries.inputs.cols', 'names an attribute twice');
    if (!I.query.en.trim()) bad('$.queries.inputs.query.en', 'is empty: the three inputs flow into one query');
    for (const key of ['if', 'then']) if (!I.rule[key].en.trim()) bad(`$.queries.inputs.rule.${key}.en`, 'is empty');
    fragFormulaProblems(I.query, '$.queries.inputs.query', out);
  } else if (Q.view === 'sessions') {
    const S = Q.sessions, n = S.dims.length;
    for (const key of ['first', 'second']) {
      const w = S[key].weights, at = `$.queries.sessions.${key}.weights`;
      if (w.length !== n) bad(at, `has ${w.length} weights for ${n} dimensions: one weight each`);
      else if (!near(w.reduce((/** @type {number} */ t, /** @type {number} */ x) => t + x, 0), 1)) bad(at, 'do not add up to 1');
    }
    if (out.length === 0) {
      const m = sessionsModel(Q);
      if (!(S.second.questions < S.first.questions)) bad('$.queries.sessions.second.questions', `is ${S.second.questions}, not below the ${S.first.questions} of the first session: the second session asks fewer questions`);
      if (m.shift.every((/** @type {number} */ x) => near(x, 0))) bad('$.queries.sessions.second.weights', 'equal the first session\'s: the second session starts with the weights learned from the first');
      else if (m.tie) bad('$.queries.sessions.second.weights', 'moved two weights by the same amount: the one that moved most would be a coin toss');
    }
    S.dims.forEach((/** @type {any} */ f, /** @type {number} */ i) => fragFormulaProblems(f, `$.queries.sessions.dims[${i}]`, out));
    S.evidence.forEach((/** @type {any} */ e, /** @type {number} */ i) => evidenceProblems(e, `$.queries.sessions.evidence[${i}]`, out));
  } else {
    const W = Q.ways;
    carsById(Q.catalog, W.cards, '$.queries.ways.cards', out);
    if (new Set(W.cards).size !== W.cards.length) bad('$.queries.ways.cards', 'names a car twice');
    if (!W.cards.includes(W.target)) bad('$.queries.ways.target', `is "${W.target}", not one of the cards`);
    constraintProblems(W.filters, '$.queries.ways.filters', out);
    simAttrProblems(W.attrs, Q.catalog.filter((/** @type {any} */ c) => W.cards.includes(c.id)), '$.queries.ways.attrs', out);
    evidenceProblems(W.evidence, '$.queries.ways.evidence', out);
    if (out.length === 0) {
      const m = queriesModel(Q);
      m.steps.forEach((s, i) => { if (s.out.length === 0) bad(`$.queries.ways.filters[${i}]`, 'takes no card out: a filter that changes nothing'); });
      if (m.survivors.length === 0) bad('$.queries.ways.filters', 'leave no card: the left half would end empty');
      if (m.tie) bad('$.queries.ways.cards', 'have two cards equally similar to the target: the rings would be a coin toss');
    }
  }
  return out;
}
