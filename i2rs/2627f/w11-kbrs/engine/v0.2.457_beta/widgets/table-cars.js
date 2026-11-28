// @ts-check
// WP-104 (D-189, briefs 11 and 12; pages `filter-query`, `utility-rank`, `similarity` and `diversity` of the I2RS w11 deck, storyboard §3.6, §3.7, §3.9, §3.11; design in prototypes/w11-modes/binding-proposal.md §4.1): the mode `cars` of
// table-highlight. One toy car catalogue and four views of it, as in w07's `confusion` (two views) and `ranked` (three):
//   filter     (page 6, one press per constraint and one for the explained list)  the constraints take cars out of the table: a failing cell is struck, the row dims, the counter drops
//   utility    (page 7, five presses)   the weighted sum of the buyer's scores per dimension: scores, importance weights, one car's computation, contribution bars and rank, the one line (D-177)
//   similarity (page 9, six presses)    the target and its candidates: a similarity bar per attribute, the weighted sum of one candidate, the rank, the one line (D-177)
//   diversify  (page 11, six presses)   the five near-twins, the shortlist, the greedy selection with quality = similarity x relative diversity, the cost box with its remedy (D-181)
// SCHEMA FIRST (brief 12): this file holds the params' schema, the step counts, the mode's own rules (`carsProblems`), the pure model (what is counted, ranked and written, `carsModel`) and the examples. The pictures of `utility` and `similarity`
// are drawn by cars-draw.js (cars-scene.js, cars-frames.js, cars-grid.js; wired from table-highlight.js), the pictures of `diversify` and `filter` by cars-div-*.js and filter-*.js. Everything derived is computed here, never a
// param: tests/js/w11-cars.test.mjs works the examples out by hand, tests/js/w11-cars-draw.test.mjs the pictures.
//
// How numbers are written (D-174: the symbol, the same sum with the numbers and the value read the same as the cells): a column of numbers has ONE number of decimals (7.0, not 7), and a computation is written with the digits of its cells. The
// similarity values and totals have three decimals (the lead's note, 2026-11-08: the weights 0.4 / 0.1 / 0.2 / 0.3 and cells like 0.975 make the third decimal of a total real; two decimals do not hold the sum, and a binary 0.865 would round to 0.86), the
// utility scores and totals the fewest decimals that show every value (a whole score is written whole, a total 7.9 or 7.35), at most two; the weights the fewest that show them, at most two.
//
// By hand, the examples (the invented catalogue of w11-common.js):
//   filter      price <= 30,000, seats >= 5, automatic, fuel <= 6.5: 12 -> 10 -> 8 -> 6 -> 5; the survivors are B, C, G, K and L
//   utility     importance 0.5 / 0.3 / 0.2 for economy, safety, comfort; B 8, 9, 6: 4 + 2.7 + 1.2 = 7.9; C 7.3, G 7.1, L 7.0, K 6.1
//   similarity  target A, symmetric local similarity (1 - |v - t| / range); B 0.887, J 0.851, K 0.767 (price weight 0.4, seats, fuel and power 0.2); B's cells 0.836 / 1.000 / 0.906 / 0.857 and 0.4 x 0.836 + 0.2 x 1.000 + 0.2 x 0.906 + 0.2 x 0.857 = 0.887
//   diversify   shortlist 7 of 8, k = 3: t1 (0.95); then o2 (0.78 x 0.45 = 0.351); then o1 (0.80 x 0.375 = 0.30)
import { TOY_CARS, CONSTRAINT_SCHEMA, DEFAULT_CONSTRAINTS, DEFAULT_SIM_ATTRS, SIM_ATTR_SCHEMA, catalogSchema, frag, FRAGMENT, fragSchema, labelsSchema, near, valueOf, passes, carsById, constraintProblems, simAttrProblems, similarityRanking, similarityMatrixProblems, rankDesc, readsRightAs, roundTo, fixedNum, fixedDecimals } from './w11-common.js';

/** The symbols of page 9's formula `sim(t, c)`: the same two letters tag the pinned target row and the candidate row the computation is written for (the lead's decision, 2026-11-08: no separate legend line). */
export const TARGET_MARK = 't', CANDIDATE_MARK = 'c';
/** The decimals of the similarity cells and totals (see the top of the file). */
export const SIM_DECIMALS = 3;
/** The default words of the filter picture (page 6; filter-scene.js imports them from here, so that this file needs nothing from the scene): the column heads with their units, the words of the legend and the reasons a car is out. */
export const F_LABELS = {
  catalogue: frag('the catalogue', 'katalog'), requirements: frag('requirements', 'istekler'), carsLeft: frag('cars left', 'araba kaldı'), adjust: frag('add or drop a requirement', 'istek ekle ya da çıkar'),
  price: frag('price', 'fiyat'), seats: frag('seats', 'koltuk'), gearbox: frag('gearbox', 'vites'), fuel: frag('fuel use, L/100 km', 'yakıt tüketimi, L/100 km'), power: frag('power, hp', 'güç, hp'), boot: frag('boot, L', 'bagaj, L'), safety: frag('safety, stars', 'güvenlik, yıldız'), body: frag('body', 'gövde'),
  manual: frag('manual', 'manuel'), automatic: frag('automatic', 'otomatik'),
  reasonPrice: frag('price', 'fiyat'), reasonSeats: frag('seats', 'koltuk'), reasonGearbox: frag('gearbox', 'vites'), reasonFuel: frag('fuel use', 'yakıt'), reasonPower: frag('power', 'güç'), reasonBoot: frag('boot', 'bagaj'), reasonSafety: frag('safety', 'güvenlik'), reasonBody: frag('body', 'gövde'),
};
/** The fixed words of the drawn pictures (accepted as fixed text by the user's decision; the content-agent checks the language). */
const D_LABELS = {
  importance: frag('importance', 'önem'), weight: frag('weight', 'ağırlık'), utility: frag('utility', 'fayda'), similarity: frag('similarity', 'benzerlik'),
  target: frag('the car the buyer knows', 'alıcının bildiği araba'), useHead: frag('what it is for', 'ne işe yarar'), meaningHead: frag('in a recommender', 'öneride'),
  // the words of the diversify picture (page 11): the column heads, the title of the result list, the shortlist label and the label of the five near-twins
  simTarget: frag('similarity to the target', 'hedefe benzerlik'), simChoices: frag('similarity to the choices', 'seçimlere benzerlik'), relDiversity: frag('relative diversity', 'göreli çeşitlilik'), quality: frag('quality', 'kalite'),
  list: frag('the list', 'liste'), shortlist: frag('shortlist', 'kısa liste'), twins: frag('one model, five trims', 'tek model, beş donanım'),
  ...F_LABELS,                                                                                                 // the words of the filter picture (page 6)
};

// ---- filter -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_CONSTRAINTS = DEFAULT_CONSTRAINTS;
const FILTER_SCHEMA = {
  type: 'object', additionalProperties: false, default: { constraints: D_CONSTRAINTS }, title: 'the filter view (page 6)',
  description: '`constraints` are one to four requirements applied in this order, one per press (the last press shows the explained list of what is left). A numeric attribute takes `op` `le` (at most), `ge` (at least) or `eq` and a `value`; `gearbox` and `body` take `op` `eq` and a `choice`. `label` is the chip on the slide. Every constraint must take at least one car out and one car must be left; the counter and the survivors are computed, not given.',
  properties: { constraints: { type: 'array', minItems: 1, maxItems: 4, items: CONSTRAINT_SCHEMA, default: D_CONSTRAINTS } },
};

// ---- utility ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const PURPOSE = (/** @type {any} */ d) => ({ type: 'object', required: ['use', 'meaning'], additionalProperties: false, default: d, title: 'the one line: what it is for and what it means in a recommender (D-177)', properties: { use: FRAGMENT, meaning: FRAGMENT } });
const D_DIMS = [{ label: frag('economy', 'ekonomi'), weight: 0.5 }, { label: frag('safety', 'güvenlik'), weight: 0.3 }, { label: frag('comfort', 'konfor'), weight: 0.2 }];
const D_UCARS = [{ id: 'B', values: [8, 9, 6] }, { id: 'C', values: [6, 9, 8] }, { id: 'G', values: [7, 6, 9] }, { id: 'K', values: [6, 7, 5] }, { id: 'L', values: [5, 9, 9] }];
const D_UPURPOSE = {
  use: frag('Utility puts every car on one scale, so the cars that pass the filters can be put in order.', 'Fayda her arabayı tek bir ölçeğe koyar; süzgeçten geçen arabalar böylece sıralanabilir.'),
  meaning: frag('In a recommender it is the buyer\'s own priorities, turned into one number per car.', 'Öneride, alıcının kendi öncelikleridir; araba başına tek bir sayıya dönüşmüş hâli.'),
};
const UTILITY_SCHEMA = {
  type: 'object', additionalProperties: false, default: { dims: D_DIMS, cars: D_UCARS, computeFor: 'B', purpose: D_UPURPOSE }, title: 'the utility view (page 7)',
  description: '`dims` are two to four dimensions of interest with the importance `weight` the buyer gives each (they add up to 1); `cars` are three to six catalogue ids with one score 0 to 10 per dimension (`values`, in the order of `dims`); `computeFor` is the car whose sum is written out as a computation (symbol, numbers, value; D-174). The totals, the contribution bars and the rank are computed. `purpose` is the one line of D-177.',
  properties: {
    dims: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'object', required: ['label', 'weight'], additionalProperties: false, properties: { label: FRAGMENT, weight: { type: 'number', minimum: 0, maximum: 1 } } }, default: D_DIMS },
    cars: { type: 'array', minItems: 3, maxItems: 6, items: { type: 'object', required: ['id', 'values'], additionalProperties: false, properties: { id: { type: 'string', minLength: 1, maxLength: 8 }, values: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'number', minimum: 0, maximum: 10 } } } }, default: D_UCARS },
    computeFor: { type: 'string', minLength: 1, maxLength: 8, default: 'B' }, purpose: PURPOSE(D_UPURPOSE),
  },
};

// ---- similarity ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_ATTRS = DEFAULT_SIM_ATTRS;
const D_SPURPOSE = {
  use: frag('Similarity says how close a car is to the one the buyer already knows, attribute by attribute.', 'Benzerlik, bir arabanın alıcının zaten bildiği arabaya her nitelikte ne kadar yakın olduğunu söyler.'),
  meaning: frag('In a recommender, the weights are what the buyer cares about: change them and the order changes.', 'Öneride ağırlıklar alıcının neye önem verdiğidir; onları değiştirirsen sıra değişir.'),
};
const SIMILARITY_SCHEMA = {
  type: 'object', additionalProperties: false, default: { target: 'A', candidates: ['B', 'J', 'K'], attrs: D_ATTRS, computeFor: 'B', purpose: D_SPURPOSE }, title: 'the similarity view (page 9)',
  description: '`target` is the catalogue id of the car the buyer knows; `candidates` are two to five other ids; `attrs` are two to five numeric attributes with a `weight` (they add up to 1) and the `range` [min, max] the local similarity is normalised by (every car shown lies inside it). The local similarity is symmetric: 1 - |value - target| / (max - min), the same function page 10a calls NIB. `computeFor` is the candidate whose weighted sum is written out (D-174); the bars, the totals and the rank are computed.',
  properties: {
    target: { type: 'string', minLength: 1, maxLength: 8, default: 'A' },
    candidates: { type: 'array', minItems: 2, maxItems: 5, items: { type: 'string', minLength: 1, maxLength: 8 }, default: ['B', 'J', 'K'] },
    attrs: { type: 'array', minItems: 2, maxItems: 5, items: SIM_ATTR_SCHEMA, default: D_ATTRS },
    computeFor: { type: 'string', minLength: 1, maxLength: 8, default: 'B' }, purpose: PURPOSE(D_SPURPOSE),
  },
};

// ---- diversify ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const trim = frag;
const D_DCANDS = [
  { id: 't1', model: 'm', name: frag('Model M', 'Model M'), trim: trim('base', 'temel') }, { id: 't2', model: 'm', name: frag('Model M', 'Model M'), trim: trim('comfort', 'konfor') },
  { id: 't3', model: 'm', name: frag('Model M', 'Model M'), trim: trim('sport', 'spor') }, { id: 't4', model: 'm', name: frag('Model M', 'Model M'), trim: trim('premium', 'premium') },
  { id: 't5', model: 'm', name: frag('Model M', 'Model M'), trim: trim('luxury', 'lüks') }, { id: 'o1', model: 'p', name: frag('Model P', 'Model P'), trim: trim('standard', 'standart') },
  { id: 'o2', model: 'q', name: frag('Model Q', 'Model Q'), trim: trim('standard', 'standart') }, { id: 'o3', model: 'r', name: frag('Model R', 'Model R'), trim: trim('standard', 'standart') },
];
const D_TSIM = [0.95, 0.93, 0.92, 0.9, 0.89, 0.8, 0.78, 0.7];
const D_SIM = [
  [1, 0.96, 0.94, 0.93, 0.92, 0.6, 0.55, 0.5], [0.96, 1, 0.95, 0.94, 0.93, 0.58, 0.54, 0.49], [0.94, 0.95, 1, 0.96, 0.94, 0.57, 0.56, 0.48], [0.93, 0.94, 0.96, 1, 0.95, 0.56, 0.55, 0.47],
  [0.92, 0.93, 0.94, 0.95, 1, 0.55, 0.54, 0.46], [0.6, 0.58, 0.57, 0.56, 0.55, 1, 0.65, 0.45], [0.55, 0.54, 0.56, 0.55, 0.54, 0.65, 1, 0.52], [0.5, 0.49, 0.48, 0.47, 0.46, 0.45, 0.52, 1],
];
// WP-104 (D-177, D-192): the one line of the diversify view, the same {use, meaning} shape as utility and similarity (an empty part is rejected by carsProblems)
const D_DPURPOSE = {
  use: frag('Diversity picks cars that are close to the target and unlike each other, so the list does not repeat itself.', 'Çeşitlilik hedefe yakın ve birbirine benzemeyen arabaları seçer; liste kendini tekrarlamaz.'),
  meaning: frag('In a recommender, five trims of one model count as one choice: the buyer sees different cars.', 'Öneride, bir modelin beş donanımı tek seçenek sayılır; alıcı farklı arabalar görür.'),
};
const D_COST = {
  value: 0.36, label: frag('sessions with the diversity variant were 36 % longer', 'çeşitlilik varyantlı oturumlar %36 daha uzundu'),
  remedy: frag('Shortlist first, then choose: similarity is kept and the list still widens.', 'Önce kısa liste, sonra seçim: benzerlik korunur ve liste yine de genişler.'),
  context: frag('critiquing study with real users (McCarthy et al. 2005, p. 538)', 'gerçek kullanıcılarla değişiklik istekleriyle gezinme (critiquing) çalışması (McCarthy vd. 2005, s. 538)'), source: 'McCarthy2005AAAI',
};
const DIVERSIFY_SCHEMA = {
  type: 'object', additionalProperties: false, default: { target: frag('the car the buyer knows', 'alıcının bildiği araba'), candidates: D_DCANDS, targetSim: D_TSIM, sim: D_SIM, k: 3, shortlist: 7, cost: D_COST, purpose: D_DPURPOSE }, title: 'the diversify view (page 11)',
  description: '`candidates` are five to twelve cars (`id`, `model`: the five most similar to the target must share one model, the near-twins, `name`, `trim`; more candidates than the shortlist holds, so that some car dims when the shortlist is cut); `targetSim` is each one\'s similarity to the target (0 to 1, the same order); `sim` is the n x n matrix of their pairwise similarities (symmetric, diagonal 1; the deck\'s script computes it with the page-9 function); `k` is the length of the list to build (3 to 5) and `shortlist` how many of the most similar are kept to choose from (about 2 to 3 times k). The greedy selection (the first pick is the most similar; then quality = similarity x relative diversity, relative diversity = the mean of 1 - similarity to the cars already chosen) is computed. `cost` is the measured price of diversity with its green remedy (D-181). `purpose` is the one line of D-177 (`use`: what the measure is for, `meaning`: what it means in a recommender), drawn at the last press.',
  properties: {
    target: fragSchema(frag('the car the buyer knows', 'alıcının bildiği araba')),
    candidates: { type: 'array', minItems: 5, maxItems: 12, items: { type: 'object', required: ['id', 'model', 'name', 'trim'], additionalProperties: false, properties: { id: { type: 'string', minLength: 1, maxLength: 8 }, model: { type: 'string', minLength: 1, maxLength: 12 }, name: FRAGMENT, trim: FRAGMENT } }, default: D_DCANDS },
    targetSim: { type: 'array', minItems: 5, maxItems: 12, items: { type: 'number', minimum: 0, maximum: 1 }, default: D_TSIM },
    sim: { type: 'array', minItems: 5, maxItems: 12, items: { type: 'array', minItems: 5, maxItems: 12, items: { type: 'number', minimum: 0, maximum: 1 } }, default: D_SIM },
    k: { type: 'integer', minimum: 3, maximum: 5, default: 3 }, shortlist: { type: 'integer', minimum: 3, maximum: 12, default: 7 },
    purpose: PURPOSE(D_DPURPOSE),
    cost: { type: 'object', required: ['value', 'label', 'remedy'], additionalProperties: false, default: D_COST, properties: { value: { type: 'number', minimum: 0, maximum: 5 }, label: FRAGMENT, remedy: FRAGMENT, context: FRAGMENT, source: { type: 'string', maxLength: 60 } } },
  },
};

/** The params of the mode `cars`, merged into table-highlight's schema (the registry carries the whole). */
export const carsSchema = {
  type: 'object', additionalProperties: false, title: 'the toy car catalogue mode (mode cars)',
  description: '`view` is `filter` (page 6: the constraints take cars out of the table), `utility` (page 7: the weighted sum of scores per dimension), `similarity` (page 9: the weighted sum of local similarities to a target) or `diversify` (page 11: the near-twins and the greedy selection). `catalog` is the toy car catalogue the `filter`, `utility` and `similarity` views draw from (invented, illustrative; no label on the slide, D-129). Each view has its own params; the others are ignored. Everything derived (counts, totals, shares, ranks) is computed by the mode. `labels` are the fixed words of the drawn pictures (the head of the total column, the label of the weight pills, the tag of the target row, the two heads of the one line).',
  default: { view: 'filter', catalog: structuredClone(TOY_CARS), filter: { constraints: D_CONSTRAINTS }, utility: { dims: D_DIMS, cars: D_UCARS, computeFor: 'B', purpose: D_UPURPOSE }, similarity: { target: 'A', candidates: ['B', 'J', 'K'], attrs: D_ATTRS, computeFor: 'B', purpose: D_SPURPOSE }, diversify: { target: frag('the car the buyer knows', 'alıcının bildiği araba'), candidates: D_DCANDS, targetSim: D_TSIM, sim: D_SIM, k: 3, shortlist: 7, cost: D_COST, purpose: D_DPURPOSE }, labels: D_LABELS },
  properties: {
    view: { type: 'string', enum: ['filter', 'utility', 'similarity', 'diversify'], default: 'filter' },
    catalog: catalogSchema(), filter: FILTER_SCHEMA, utility: UTILITY_SCHEMA, similarity: SIMILARITY_SCHEMA, diversify: DIVERSIFY_SCHEMA, labels: labelsSchema(D_LABELS),
  },
};
export const carsExamples = [{ mode: 'cars' }, { mode: 'cars', cars: { view: 'utility' } }, { mode: 'cars', cars: { view: 'similarity' } }, { mode: 'cars', cars: { view: 'diversify' } }];
/** The presses of a view: `filter` one per constraint and one for the explained list, `utility` five, `similarity` six, `diversify` six. @param {any} P the params of table-highlight (or of the mode) */
export const carsPressesOf = (P) => {
  const Q = P?.cars ?? P;
  return Q?.view === 'utility' ? 5 : Q?.view === 'similarity' ? 6 : Q?.view === 'diversify' ? 6 : (Q?.filter?.constraints?.length ?? D_CONSTRAINTS.length) + 1;
};

// ---- the pure model ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The filter: for every constraint the cars it takes out and the ids left, the counter (the catalogue, then after each constraint) and the survivors. @param {any} Q the params of the mode @returns {{steps: Array<{out: string[], left: string[]}>, counts: number[], survivors: string[]}} */
export function filterModel(Q) {
  let left = Q.catalog.map((/** @type {any} */ c) => c.id);
  const steps = Q.filter.constraints.map((/** @type {any} */ k) => {
    const keep = left.filter((/** @type {string} */ id) => passes(Q.catalog.find((/** @type {any} */ c) => c.id === id), k));
    const out = left.filter((/** @type {string} */ id) => !keep.includes(id));
    left = keep;
    return { out, left: [...keep] };
  });
  return { steps, counts: [Q.catalog.length, ...steps.map((s) => s.left.length)], survivors: left };
}
/** The utility: per car the contributions (score x weight) and the total, and the order, best first. @param {any} Q @returns {{rows: Array<{id: string, contributions: number[], total: number}>, order: string[], tie: boolean}} */
export function utilityModel(Q) {
  const u = Q.utility;
  const rows = u.cars.map((/** @type {any} */ c) => { const contributions = c.values.map((/** @type {number} */ v, /** @type {number} */ j) => v * u.dims[j].weight); return { id: c.id, contributions, total: contributions.reduce((/** @type {number} */ s, /** @type {number} */ x) => s + x, 0) }; });
  const { order, tie } = rankDesc(rows.map((/** @type {any} */ r) => ({ id: r.id, v: r.total })));
  return { rows, order, tie };
}
/** The decimals the utility view writes: of the scores, of the totals and of the importance weights (the fewest that show every value, at most two; one number per column of numbers). @param {any} Q @returns {{score: number, total: number, weight: number}} */
export function utilityDecimals(Q) {
  const u = Q.utility;
  return { score: fixedDecimals(u.cars.flatMap((/** @type {any} */ c) => c.values), 2), total: fixedDecimals(utilityModel(Q).rows.map((r) => r.total), 2), weight: fixedDecimals(u.dims.map((/** @type {any} */ d) => d.weight), 2) };
}
/** The utility computation of the car `computeFor`, as formula mark-up (symbol, numbers, value; D-174), in a language, with the digits of the cells (`utilityDecimals`). @param {any} Q @param {string} [lang] */
export function utilityFormula(Q, lang = 'en') {
  const u = Q.utility, row = utilityModel(Q).rows.find((/** @type {any} */ r) => r.id === u.computeFor), d = utilityDecimals(Q);
  const c = u.cars.find((/** @type {any} */ x) => x.id === u.computeFor);
  const terms = c.values.map((/** @type {number} */ v, /** @type {number} */ j) => `${fixedNum(v, d.score, lang)} × ${fixedNum(u.dims[j].weight, d.weight, lang)}`).join(' + ');
  return `utility = Σ_d eval × importance = ${terms} = ${fixedNum(row.total, d.total, lang)}`;
}
/** The similarity: for every candidate the local similarity per attribute and the weighted total, the order (nearest first) and whether two totals tie. @param {any} Q @returns {{rows: Array<{id: string, sims: number[], total: number}>, order: string[], tie: boolean}} */
export function similarityModel(Q) {
  const s = Q.similarity, by = new Map(Q.catalog.map((/** @type {any} */ c) => [c.id, c]));
  const rows = similarityRanking(/** @type {any} */ (by.get(s.target)), s.candidates.map((/** @type {string} */ id) => by.get(id)), s.attrs);
  const { order, tie } = rankDesc(rows.map((r) => ({ id: r.id, v: r.total })));
  return { rows, order, tie };
}
/** The decimals the similarity view writes: of the cells and the totals three (`SIM_DECIMALS`), of the weights the fewest that show them, at most two. @param {any} Q @returns {{sim: number, total: number, weight: number}} */
export function similarityDecimals(Q) {
  return { sim: SIM_DECIMALS, total: SIM_DECIMALS, weight: fixedDecimals(Q.similarity.attrs.map((/** @type {any} */ a) => a.weight), 2) };
}
/** The similarity computation of `computeFor`, as formula mark-up (D-174), in a language, with the digits of the cells (`similarityDecimals`); the weights add up to 1, so there is no division. `t` is the target row's tag and `c` the candidate row's. @param {any} Q @param {string} [lang] */
export function similarityFormula(Q, lang = 'en') {
  const s = Q.similarity, row = similarityModel(Q).rows.find((r) => r.id === s.computeFor), d = similarityDecimals(Q);
  const terms = /** @type {any} */ (row).sims.map((/** @type {number} */ x, /** @type {number} */ j) => `${fixedNum(s.attrs[j].weight, d.weight, lang)} × ${fixedNum(x, d.sim, lang)}`).join(' + ');
  return `sim(${TARGET_MARK}, ${CANDIDATE_MARK}) = Σ_a w_a × sim_a = ${terms} = ${fixedNum(/** @type {any} */ (row).total, d.total, lang)}`;
}
/** The diversify model: the candidates by similarity to the target, the shortlist (indexes), the greedy rounds (per remaining candidate its relative diversity, null in round 1, and its quality) and what was picked. @param {any} Q @returns {{byTarget: Array<{id: string, i: number, v: number}>, shortlist: number[], rounds: Array<{rows: Array<{i: number, id: string, relDiv: number|null, quality: number}>, pick: number, tie: boolean}>, picked: string[]}} */
export function diversifyModel(Q) {
  const d = Q.diversify;
  const byTarget = d.candidates.map((/** @type {any} */ c, /** @type {number} */ i) => ({ id: c.id, i, v: d.targetSim[i] })).sort((/** @type {any} */ a, /** @type {any} */ b) => b.v - a.v);
  const shortlist = byTarget.slice(0, d.shortlist).map((/** @type {any} */ r) => r.i);
  /** @type {number[]} */ const picked = [];
  const rounds = [];
  for (let r = 0; r < d.k; r++) {
    const rows = shortlist.filter((i) => !picked.includes(i)).map((i) => {
      const relDiv = picked.length === 0 ? null : picked.reduce((s, j) => s + (1 - d.sim[i][j]), 0) / picked.length;
      return { i, id: d.candidates[i].id, relDiv, quality: relDiv === null ? d.targetSim[i] : d.targetSim[i] * relDiv };
    });
    const best = [...rows].sort((a, b) => b.quality - a.quality);
    rounds.push({ rows, pick: best[0].i, tie: best.length > 1 && near(best[0].quality, best[1].quality) });
    picked.push(best[0].i);
  }
  return { byTarget, shortlist, rounds, picked: picked.map((i) => d.candidates[i].id) };
}
/**
 * The computation of the car that round `round` (2 or 3) picks, as formula mark-up (D-174), in a language: quality = similarity x relative diversity, the relative diversity the mean of 1 - similarity to every car chosen so far (one choice in round 2,
 * two in round 3), every number with three decimals (`SIM_DECIMALS`) like the cells it comes from: the similarity to the target, the similarities to the choices and the two results are all columns of the table. The words are the mode's `labels`.
 * @param {any} Q the params of the mode @param {number} round 2 or 3 @param {string} [lang]
 */
export function diversifyFormula(Q, round, lang = 'en') {
  const d = Q.diversify, m = diversifyModel(Q), L = Q.labels, r = m.rounds[round - 1], row = /** @type {any} */ (r.rows.find((x) => x.i === r.pick));
  const chosen = m.rounds.slice(0, round - 1).map((x) => x.pick), f = (/** @type {number} */ x) => fixedNum(x, SIM_DECIMALS, lang), w = (/** @type {string} */ key) => L[key][lang] ?? L[key].en;
  const terms = chosen.map((j) => `(1 − ${f(d.sim[row.i][j])})`);
  const div = chosen.length === 1 ? terms[0] : `frac(${terms.join(' + ')}|${chosen.length})`;
  return `${w('quality')} = ${w('similarity')} × ${w('relDiversity')} = ${f(d.targetSim[row.i])} × ${div} = ${f(d.targetSim[row.i])} × ${f(row.relDiv)} = ${f(row.quality)}`;
}
/** Everything the view at hand computes (the tests and the picture read it here). @param {any} P the params of table-highlight @returns {any} */
export function carsModel(P) {
  const Q = P.cars;
  return Q.view === 'utility' ? utilityModel(Q) : Q.view === 'similarity' ? similarityModel(Q) : Q.view === 'diversify' ? diversifyModel(Q) : filterModel(Q);
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine). Pure.
 * @param {any} P the params of table-highlight @returns {Array<{path: string, detail: string}>}
 */
export function carsProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const bad = (/** @type {string} */ path, /** @type {string} */ detail) => { out.push({ path, detail }); };
  const Q = P.cars;
  if (Q.view === 'filter') {
    constraintProblems(Q.filter.constraints, '$.cars.filter.constraints', out);
    carsById(Q.catalog, [], '$.cars.catalog', out);
    if (out.length === 0) {
      const m = filterModel(Q);
      m.steps.forEach((s, i) => { if (s.out.length === 0) bad(`$.cars.filter.constraints[${i}]`, 'takes no car out: a press that changes nothing'); });
      if (m.survivors.length === 0) bad('$.cars.filter.constraints', 'leave no car: the page ends on an explained list of what is left');
    }
  } else if (Q.view === 'utility') {
    const u = Q.utility, ids = u.cars.map((/** @type {any} */ c) => c.id);
    carsById(Q.catalog, ids, '$.cars.utility.cars', out);
    if (new Set(ids).size !== ids.length) bad('$.cars.utility.cars', 'names a car twice');
    if (!near(u.dims.reduce((/** @type {number} */ s, /** @type {any} */ d) => s + d.weight, 0), 1)) bad('$.cars.utility.dims', 'have importance weights that do not add up to 1');
    u.cars.forEach((/** @type {any} */ c, /** @type {number} */ i) => { if (c.values.length !== u.dims.length) bad(`$.cars.utility.cars[${i}].values`, `has ${c.values.length} scores for ${u.dims.length} dimensions`); });
    if (!ids.includes(u.computeFor)) bad('$.cars.utility.computeFor', `is "${u.computeFor}", not one of the cars shown`);
    for (const key of ['use', 'meaning']) if (!u.purpose[key].en.trim()) bad(`$.cars.utility.purpose.${key}.en`, 'is empty: a measure on screen says what it is for (D-177)');
    if (out.length === 0) {
      const m = utilityModel(Q);
      if (m.tie) bad('$.cars.utility.cars', 'has two totals that are equal: the order would be a coin toss');
      const row = m.rows.find((r) => r.id === u.computeFor), c = u.cars.find((/** @type {any} */ x) => x.id === u.computeFor);
      const d = utilityDecimals(Q);
      if (row && !readsRightAs(c.values.map((/** @type {number} */ v, /** @type {number} */ j) => [v, u.dims[j].weight]), row.total, [d.score, d.weight], d.total)) bad('$.cars.utility.computeFor', 'writes a sum that does not add up when the terms are read as shown (the digits of the cells): choose other scores or weights');
    }
  } else if (Q.view === 'similarity') {
    const s = Q.similarity, ids = [s.target, ...s.candidates];
    carsById(Q.catalog, ids, '$.cars.similarity.candidates', out);
    if (new Set(ids).size !== ids.length) bad('$.cars.similarity.candidates', 'names a car twice or names the target among the candidates');
    simAttrProblems(s.attrs, Q.catalog.filter((/** @type {any} */ c) => ids.includes(c.id)), '$.cars.similarity.attrs', out);
    if (!s.candidates.includes(s.computeFor)) bad('$.cars.similarity.computeFor', `is "${s.computeFor}", not one of the candidates`);
    for (const key of ['use', 'meaning']) if (!s.purpose[key].en.trim()) bad(`$.cars.similarity.purpose.${key}.en`, 'is empty: a measure on screen says what it is for (D-177)');
    if (out.length === 0) {
      const m = similarityModel(Q);
      if (m.tie) bad('$.cars.similarity.candidates', 'have two totals that are equal: the order would be a coin toss');
      const row = m.rows.find((r) => r.id === s.computeFor);
      const d = similarityDecimals(Q);
      if (row && !readsRightAs(row.sims.map((x, j) => [s.attrs[j].weight, x]), row.total, [d.weight, d.sim], d.total)) bad('$.cars.similarity.computeFor', `writes a sum that does not add up when the terms are read as shown (${d.sim} decimals): choose other weights`);
    }
  } else {
    const d = Q.diversify, n = d.candidates.length, ids = d.candidates.map((/** @type {any} */ c) => c.id);
    if (new Set(ids).size !== n) bad('$.cars.diversify.candidates', 'names a car twice');
    if (d.targetSim.length !== n) bad('$.cars.diversify.targetSim', `has ${d.targetSim.length} values for ${n} candidates`);
    similarityMatrixProblems(d.sim, n, '$.cars.diversify.sim', out);
    if (!(d.k <= d.shortlist && d.shortlist <= n)) bad('$.cars.diversify.shortlist', `is ${d.shortlist}: it must hold k (${d.k}) cars and at most the ${n} candidates`);
    for (const key of ['label', 'remedy']) if (!d.cost[key].en.trim()) bad(`$.cars.diversify.cost.${key}.en`, 'is empty: a concern comes with its remedy (D-181)');
    for (const key of ['use', 'meaning']) if (!d.purpose[key].en.trim()) bad(`$.cars.diversify.purpose.${key}.en`, 'is empty: a measure on screen says what it is for (D-177)');
    // a list that is not cut writes its label ("shortlist: 12 / 12") under the last row (cars-div-scene.js); with twelve rows that is where press 6's two lines of D-177 start (y 500)
    if (d.shortlist === n && n > 11) bad('$.cars.diversify.shortlist', `keeps all ${n} cars: with that many rows its label would stand on the two lines of D-177; cut the list (fewer than ${n}) or give at most 11 candidates`);
    if (out.length === 0) {
      const m = diversifyModel(Q);
      const top5 = m.byTarget.slice(0, 5).map((r) => d.candidates[r.i].model);
      if (new Set(top5).size !== 1) bad('$.cars.diversify.targetSim', 'has a most-similar five that are not one model: the page says the five most similar are one car in five trims');
      if (m.byTarget.some((r, i) => i > 0 && near(r.v, m.byTarget[i - 1].v))) bad('$.cars.diversify.targetSim', 'has two equal values: the shortlist would be a coin toss');
      m.rounds.forEach((r, i) => { if (r.tie) bad('$.cars.diversify.sim', `makes two cars tie for the pick of round ${i + 1}`); });
      // the picture writes the computation of rounds 2 and 3 with three decimals: what is shown must add up (the product, and the mean of the shown terms)
      [2, 3].forEach((round) => {
        const r = m.rounds[round - 1], row = /** @type {any} */ (r.rows.find((x) => x.i === r.pick)), chosen = m.rounds.slice(0, round - 1).map((x) => x.pick);
        const shownMean = chosen.reduce((s, j) => s + roundTo(1 - d.sim[row.i][j], SIM_DECIMALS), 0) / chosen.length;
        if (!near(roundTo(shownMean, SIM_DECIMALS), roundTo(row.relDiv, SIM_DECIMALS), 1e-9)) bad('$.cars.diversify.sim', `writes the relative diversity of round ${round} so that the shown terms do not give the shown value (${SIM_DECIMALS} decimals)`);
        if (!readsRightAs([[d.targetSim[row.i], row.relDiv]], row.quality, [SIM_DECIMALS, SIM_DECIMALS], SIM_DECIMALS)) bad('$.cars.diversify.sim', `writes the quality of round ${round} so that the shown product does not give the shown value (${SIM_DECIMALS} decimals)`);
      });
    }
  }
  return out;
}
