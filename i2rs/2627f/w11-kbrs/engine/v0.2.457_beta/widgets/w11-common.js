// @ts-check
// WP-104 (D-189, briefs 11 and 12; the I2RS w11 deck, knowledge-based recommenders; design in prototypes/w11-modes/binding-proposal.md): what the five new modes of the w11 deck share. Support module, not a widget: the modes are
// table-cars.js (table-highlight), chart-plane.js, chart-localsim.js and chart-budget.js (chart-draw) and pipeline-queries.js (pipeline). Like w07-common.js it holds the plumbing; the look is css/widgets-w11.css (tokens only).
//
// SCHEMA FIRST (brief 12) was the order of work (schema, step count, rules, model and examples, then the picture). Every mode is drawn now (D-192, D-193), so the schema-only stand-in (`schemaOnlyBuild`, `.w11-stub-box`) was removed on 2026-11-08.
//
// THE TOY CATALOGUE (D-187, D-188 S6): twelve invented cars, prices in euros; the deck's own numbers come from decks/i2rs/ch05-knowledge-based/scripts (content-agent); the defaults and examples here are only
// valid, hand-checked data for the schemas and the tests. Nothing derived (counts, totals, shares, order, entropy) is a param: the modes compute it (tests/js/w11-*.test.mjs work it out by hand).
import { frag, FRAGMENT, fragSchema, labelsSchema, fmt } from './w07-common.js';
import { formulaProblem } from './formula.js';

export { frag, FRAGMENT, fragSchema, labelsSchema, fmt };

/** @typedef {{id: string, name: Record<string, string>, body: string, price: number, seats: number, gearbox: string, fuel: number, power: number, safety: number, boot: number}} Car */

export const BODY_TYPES = Object.freeze(['hatchback', 'sedan', 'suv', 'wagon']);
/** The attributes with a natural scale (a critique, a range and a local similarity are defined on them). */
export const NUMERIC_ATTRS = Object.freeze(['price', 'seats', 'fuel', 'power', 'safety', 'boot']);
/** The attributes without one (a choice: equal or not). */
export const CATEGORICAL_ATTRS = Object.freeze(['gearbox', 'body']);
export const ATTRS = Object.freeze([...NUMERIC_ATTRS, ...CATEGORICAL_ATTRS]);
export const GEARBOXES = Object.freeze(['manual', 'automatic']);

/** @param {string} id @param {string} en @param {string} tr @param {string} body @param {number} price @param {number} seats @param {string} gearbox @param {number} fuel @param {number} power @param {number} safety @param {number} boot @returns {Car} */
const car = (id, en, tr, body, price, seats, gearbox, fuel, power, safety, boot) => ({ id, name: frag(en, tr), body, price, seats, gearbox, fuel, power, safety, boot });
/**
 * The twelve invented cars (price EUR, seats, fuel L/100 km, power hp, safety stars 1 to 5, boot L). By hand, the four constraints of `filter`'s example (price <= 30,000; seats >= 5; automatic; fuel <= 6.5) take the catalogue
 * 12 -> 10 (D and F go) -> 8 (I and J) -> 6 (A and H) -> 5 (E): the survivors B, C, G, K and L are the five cars of the utility page.
 */
export const TOY_CARS = Object.freeze([
  car('A', 'Car A', 'Araba A', 'hatchback', 17900, 5, 'manual', 5.1, 90, 4, 310),
  car('B', 'Car B', 'Araba B', 'hatchback', 21500, 5, 'automatic', 5.4, 110, 5, 350),
  car('C', 'Car C', 'Araba C', 'sedan', 24800, 5, 'automatic', 5.9, 140, 5, 480),
  car('D', 'Car D', 'Araba D', 'sedan', 31500, 5, 'automatic', 7.2, 190, 5, 520),
  car('E', 'Car E', 'Araba E', 'suv', 28900, 5, 'automatic', 6.8, 150, 5, 450),
  car('F', 'Car F', 'Araba F', 'suv', 36900, 7, 'automatic', 8.1, 210, 5, 550),
  car('G', 'Car G', 'Araba G', 'wagon', 25900, 5, 'automatic', 5.8, 130, 4, 600),
  car('H', 'Car H', 'Araba H', 'wagon', 29400, 5, 'manual', 6.3, 150, 5, 640),
  car('I', 'Car I', 'Araba I', 'hatchback', 14900, 4, 'manual', 4.9, 70, 3, 280),
  car('J', 'Car J', 'Araba J', 'sedan', 19900, 4, 'automatic', 5.6, 100, 4, 430),
  car('K', 'Car K', 'Araba K', 'suv', 23900, 5, 'automatic', 6.4, 120, 4, 400),
  car('L', 'Car L', 'Araba L', 'wagon', 27800, 7, 'automatic', 6.4, 140, 5, 650),
]);

export const CAR_SCHEMA = {
  type: 'object', required: ['id', 'name', 'body', 'price', 'seats', 'gearbox', 'fuel', 'power', 'safety', 'boot'], additionalProperties: false,
  properties: {
    id: { type: 'string', minLength: 1, maxLength: 8 }, name: FRAGMENT,
    body: { type: 'string', enum: [...BODY_TYPES] }, price: { type: 'number', minimum: 1 }, seats: { type: 'integer', minimum: 1, maximum: 9 },
    gearbox: { type: 'string', enum: [...GEARBOXES] }, fuel: { type: 'number', minimum: 1 }, power: { type: 'number', minimum: 1 },
    safety: { type: 'integer', minimum: 1, maximum: 5 }, boot: { type: 'number', minimum: 1 },
  },
};
/** The catalogue's schema: 2 to 12 cars. `price` is euros, `fuel` L/100 km, `power` hp, `boot` litres, `safety` stars. @param {readonly any[]} [dflt] */
export const catalogSchema = (dflt = TOY_CARS) => ({
  type: 'array', minItems: 2, maxItems: 12, items: CAR_SCHEMA, default: structuredClone(dflt), title: 'the toy car catalogue',
  description: 'One car per entry: id, name, body (hatchback, sedan, suv, wagon), price (EUR), seats, gearbox (manual, automatic), fuel (L/100 km), power (hp), safety (stars 1 to 5), boot (litres). Invented and illustrative (D-129: no label on the slide).',
});

/** A critique or a requirement direction: more (+1) or less (-1) of a numeric attribute than the car it is relative to. */
export const DIR_SCHEMA = { type: 'object', required: ['attr', 'sign'], additionalProperties: false, properties: { attr: { type: 'string', enum: [...NUMERIC_ATTRS] }, sign: { type: 'integer', enum: [-1, 1] } } };
/** The evidence box shared by the pages that quote a measurement (D-129, storyboard §4: the number's context stays on the slide or in the notes). `scale` `share` bars are 0 to 1, `max` bars are scaled to the biggest. */
export const evidenceSchema = (/** @type {any} */ dflt) => ({
  type: 'object', required: ['title', 'bars'], additionalProperties: false, default: dflt, title: 'an evidence box',
  description: 'A real measurement from the literature, in its context: `title`, `bars` (label and value), `scale` (`share`: values 0 to 1, shown as percentages; `max`: bars scaled to the biggest, `unit` names it), `context` (the domain, the number of people, observational or experimental, offline or live) and `source` (the evidence record key).',
  properties: {
    title: FRAGMENT,
    bars: { type: 'array', minItems: 1, maxItems: 6, items: { type: 'object', required: ['label', 'value'], additionalProperties: false, properties: { label: FRAGMENT, value: { type: 'number', minimum: 0 } } } },
    scale: { type: 'string', enum: ['share', 'max'], default: 'share' }, unit: { type: 'string', maxLength: 12, default: '' },
    context: FRAGMENT, source: { type: 'string', maxLength: 60, default: '' },
  },
});

/** A requirement on a car (the filter of page 6 and the left half of page 3): a numeric attribute takes `op` le, ge or eq and a `value`; gearbox and body take eq and a `choice`. */
export const CONSTRAINT_SCHEMA = {
  type: 'object', required: ['attr', 'op', 'label'], additionalProperties: false,
  properties: { attr: { type: 'string', enum: [...ATTRS] }, op: { type: 'string', enum: ['le', 'ge', 'eq'] }, value: { type: 'number' }, choice: { type: 'string', maxLength: 20 }, label: FRAGMENT },
};
export const DEFAULT_CONSTRAINTS = Object.freeze([
  { attr: 'price', op: 'le', value: 30000, label: frag('price ≤ 30,000 €', 'fiyat ≤ 30.000 €') },
  { attr: 'seats', op: 'ge', value: 5, label: frag('at least 5 seats', 'en az 5 koltuk') },
  { attr: 'gearbox', op: 'eq', choice: 'automatic', label: frag('automatic gearbox', 'otomatik vites') },
  { attr: 'fuel', op: 'le', value: 6.5, label: frag('fuel ≤ 6.5 L/100 km', 'yakıt ≤ 6,5 L/100 km') },
]);
/** An attribute of the weighted similarity: the numeric attribute, its label, its weight (the weights add up to 1) and the range [min, max] the local similarity is normalised by. */
export const SIM_ATTR_SCHEMA = {
  type: 'object', required: ['attr', 'label', 'weight', 'range'], additionalProperties: false,
  properties: { attr: { type: 'string', enum: [...NUMERIC_ATTRS] }, label: FRAGMENT, weight: { type: 'number', minimum: 0, maximum: 1 }, range: { type: 'array', minItems: 2, maxItems: 2, items: { type: 'number' } } },
};
export const DEFAULT_SIM_ATTRS = Object.freeze([
  { attr: 'price', label: frag('price', 'fiyat'), weight: 0.4, range: [14900, 36900] }, { attr: 'seats', label: frag('seats', 'koltuk'), weight: 0.2, range: [4, 7] },
  { attr: 'fuel', label: frag('fuel use', 'yakıt'), weight: 0.2, range: [4.9, 8.1] }, { attr: 'power', label: frag('power', 'güç'), weight: 0.2, range: [70, 210] },
]);

/** @typedef {Array<{path: string, detail: string}>} Problems */
export const near = (/** @type {number} */ a, /** @type {number} */ b, eps = 1e-9) => Math.abs(a - b) <= eps;

/** Whether a car passes a constraint (an equal number is compared with a tolerance). @param {any} c a car @param {any} k a constraint */
export const passes = (c, k) => {
  if (CATEGORICAL_ATTRS.includes(k.attr)) return valueOf(c, k.attr) === k.choice;
  const v = valueOf(c, k.attr);
  return k.op === 'le' ? v <= k.value : k.op === 'ge' ? v >= k.value : near(v, k.value);
};
/** The constraints' own rules: a categorical attribute takes eq and a choice that exists, a numeric one a value and no choice; the label's formula mark-up parses. @param {readonly any[]} list @param {string} path @param {Problems} out */
export function constraintProblems(list, path, out) {
  list.forEach((k, i) => {
    const at = `${path}[${i}]`;
    if (CATEGORICAL_ATTRS.includes(k.attr)) {
      if (k.op !== 'eq') out.push({ path: `${at}.op`, detail: `is "${k.op}": "${k.attr}" has no scale, only eq` });
      const ok = k.attr === 'gearbox' ? GEARBOXES : BODY_TYPES;
      if (!ok.includes(k.choice)) out.push({ path: `${at}.choice`, detail: `is ${JSON.stringify(k.choice)}, expected one of ${ok.join(', ')}` });
      if (k.value !== undefined) out.push({ path: `${at}.value`, detail: `is given for "${k.attr}", which takes a choice` });
    } else {
      if (typeof k.value !== 'number') out.push({ path: `${at}.value`, detail: `is missing: "${k.attr}" takes a number` });
      if (k.choice !== undefined) out.push({ path: `${at}.choice`, detail: `is given for "${k.attr}", which takes a number` });
    }
    fragFormulaProblems(k.label, `${at}.label`, out);
  });
}
/** The evidence box's own rules: a share is 0 to 1, and the number's context (domain, people, observational or experimental) is stated. @param {any} E @param {string} path @param {Problems} out */
export function evidenceProblems(E, path, out) {
  if (E.scale === 'share') E.bars.forEach((/** @type {any} */ b, /** @type {number} */ i) => { if (b.value > 1) out.push({ path: `${path}.bars[${i}].value`, detail: `is ${b.value}: a share is 0 to 1 (use scale "max" for counts)` }); });
  if (!E.context?.en?.trim()) out.push({ path: `${path}.context.en`, detail: 'is empty: the number\'s context (domain, people, observational or experimental) stays on the slide or in the notes' });
  fragFormulaProblems(E.title, `${path}.title`, out);
}
/** The weighted-similarity attributes' own rules: weights add up to 1, no attribute twice, each range has a minimum below its maximum and holds every shown car's value. @param {readonly any[]} attrs @param {readonly Car[]} shown the cars whose values must lie inside @param {string} path @param {Problems} out */
export function simAttrProblems(attrs, shown, path, out) {
  if (!near(attrs.reduce((t, a) => t + a.weight, 0), 1)) out.push({ path, detail: 'have weights that do not add up to 1' });
  if (new Set(attrs.map((a) => a.attr)).size !== attrs.length) out.push({ path, detail: 'names an attribute twice' });
  attrs.forEach((a, i) => {
    if (!(a.range[0] < a.range[1])) out.push({ path: `${path}[${i}].range`, detail: 'must have a minimum below the maximum' });
    for (const c of shown) if (!(valueOf(c, a.attr) >= a.range[0] && valueOf(c, a.attr) <= a.range[1])) out.push({ path: `${path}[${i}].range`, detail: `does not hold the ${a.attr} of car ${c.id} (${valueOf(c, a.attr)}): a similarity would fall below 0` });
  });
}

/** The formula mark-up problem of every language of a fragment, with its path (a text that holds frac(, sqrt(, {x+} or _x must parse). @param {any} f @param {string} path @param {Problems} out */
export function fragFormulaProblems(f, path, out) {
  for (const [lang, txt] of Object.entries(f ?? {})) {
    const p = typeof txt === 'string' ? formulaProblem(txt) : null;
    if (p) out.push({ path: `${path}.${lang}`, detail: p });
  }
}

/** The cars by id, and the ids a list names that the catalogue does not have (a problem each). @param {readonly Car[]} catalog @param {readonly string[]} ids @param {string} path @param {Problems} out @returns {Map<string, Car>} */
export function carsById(catalog, ids, path, out) {
  const map = new Map(catalog.map((c) => [c.id, c]));
  if (map.size !== catalog.length) out.push({ path: `${path.split('.').slice(0, 2).join('.')}.catalog`, detail: 'has two cars with the same id' });
  ids.forEach((id, i) => { if (!map.has(id)) out.push({ path: `${path}[${i}]`, detail: `names the car "${id}", which the catalogue does not have` }); });
  return map;
}

/** A value of a car: the attribute's number, or its text (gearbox, body). @param {Car} c @param {string} attr */
export const valueOf = (c, attr) => /** @type {any} */ (c)[attr];

/**
 * Whether `to` is a step of the critique `dir` from `from`: strictly more (sign +1) or strictly less (-1) of the attribute. The critique is a change request on the shown car (Chen and Pu 2012, p. 126), so it is relative to it.
 * @param {Car} from @param {Car} to @param {{attr: string, sign: number}} dir
 */
export const stepsAlong = (from, to, dir) => Math.sign(valueOf(to, dir.attr) - valueOf(from, dir.attr)) === dir.sign;
/** Whether `c` satisfies every direction relative to `from` (a compound critique, McCarthy et al. 2005). @param {Car} from @param {Car} c @param {Array<{attr: string, sign: number}>} dirs */
export const satisfiesAll = (from, c, dirs) => dirs.every((d) => stepsAlong(from, c, d));

/**
 * The local similarity of one attribute: 1 - |value - target| / (max - min). It is the symmetric, range-normalised measure the pages 9 (`cars/similarity`) and 10a (`local-sim`, there called NIB, nearer is better) share, so the
 * bar of one page and the formula of the next are the same number (the lead's B10). @param {number} value @param {number} target @param {[number, number]} range
 */
export const nibSimilarity = (value, target, range) => 1 - Math.abs(value - target) / (range[1] - range[0]);

/**
 * The weighted-sum similarity of each candidate to the target over the attributes (Felfernig et al. 2013, Formula 4: the weights add up to 1), nearest first.
 * @param {Car} target @param {readonly Car[]} candidates @param {ReadonlyArray<{attr: string, weight: number, range: [number, number]}>} attrs
 * @returns {Array<{id: string, sims: number[], total: number}>}
 */
export function similarityRanking(target, candidates, attrs) {
  const rows = candidates.map((c) => {
    const sims = attrs.map((a) => nibSimilarity(valueOf(c, a.attr), valueOf(target, a.attr), a.range));
    return { id: c.id, sims, total: sims.reduce((s, x, i) => s + x * attrs[i].weight, 0) };
  });
  return rows.sort((a, b) => b.total - a.total);
}

/** The entropy of a partition in bits: -sum(p log2 p), p = count / total (the question that splits the remaining cars most evenly is the one worth asking, Shimazu 2001). @param {readonly number[]} counts */
export function entropyBits(counts) {
  const n = counts.reduce((s, c) => s + c, 0);
  return counts.reduce((h, c) => (c > 0 ? h - (c / n) * Math.log2(c / n) : h), 0);
}

/** A number as text, at most `d` decimals, no trailing zeros (0.50 -> "0.5", 8 -> "8"), the decimal comma in Turkish. @param {number} x @param {number} d @param {string} [lang] */
export function trimNum(x, d, lang = 'en') {
  const t = fmt(x, d, lang);
  return t.includes(lang === 'tr' ? ',' : '.') ? t.replace(/0+$/, '').replace(/[.,]$/, '') : t;
}
/**
 * Round to `d` decimals the way a reader does: half up, and a value that is exactly a half in decimal stays one in binary too (0.865 is 0.86499999999999999 in a double, so a plain Math.round(0.865 * 100) gives 86, the page would write "0.86" and the
 * computation 0.4 x 0.75 + ... = 0.865 would not read right; lead's note on pages 9 and 11, 2026-11-08). The guard is 1e-9 of the last decimal place.
 * @param {number} x @param {number} d
 */
export const roundTo = (x, d) => { const f = 10 ** d; return Math.sign(x) * Math.round(Math.abs(x) * f + 1e-9) / f; };
/** A number with exactly `d` decimals (a column of numbers is written with one number of decimals: 7.0, not 7), rounded by `roundTo`, the true minus sign, the decimal comma in Turkish. @param {number} x @param {number} d @param {string} [lang] */
export const fixedNum = (x, d, lang = 'en') => fmt(roundTo(x, d), d, lang);
/** The fewest decimals (0 to `maxDec`) with which every value is shown exactly; `maxDec` when some value needs more. @param {readonly number[]} values @param {number} maxDec */
export function fixedDecimals(values, maxDec) {
  for (let d = 0; d < maxDec; d++) if (values.every((v) => Math.abs(v - roundTo(v, d)) < 1e-9)) return d;
  return maxDec;
}
/**
 * Whether a computation reads right as it is shown: the two factors of every term are shown to `dTerm` = [first, second] decimals, the total to `dTotal`; the products of the shown factors must add up to the shown total.
 * @param {Array<[number, number]>} terms @param {number} total @param {[number, number]} dTerm @param {number} dTotal
 */
export function readsRightAs(terms, total, dTerm, dTotal) {
  return near(roundTo(terms.reduce((s, [a, b]) => s + roundTo(a, dTerm[0]) * roundTo(b, dTerm[1]), 0), dTotal), roundTo(total, dTotal), 1e-9);
}
/** Whether a computation reads right when everything is shown to `d` decimals. @param {Array<[number, number]>} terms @param {number} total @param {number} d */
export const readsRight = (terms, total, d) => readsRightAs(terms, total, [d, d], d);

/** Whether a square matrix is symmetric, has a diagonal of 1 and values in [0, 1]; the problems, one each. @param {readonly (readonly number[])[]} m @param {number} n @param {string} path @param {Problems} out */
export function similarityMatrixProblems(m, n, path, out) {
  if (m.length !== n || m.some((row) => row.length !== n)) { out.push({ path, detail: `is not ${n} x ${n}` }); return; }
  for (let i = 0; i < n; i++) {
    if (!near(m[i][i], 1)) out.push({ path: `${path}[${i}][${i}]`, detail: `is ${m[i][i]}: a car is as similar to itself as can be (1)` });
    for (let j = 0; j < n; j++) {
      if (m[i][j] < 0 || m[i][j] > 1) out.push({ path: `${path}[${i}][${j}]`, detail: `is ${m[i][j]}, outside 0 to 1` });
      if (j > i && !near(m[i][j], m[j][i])) out.push({ path: `${path}[${i}][${j}]`, detail: `differs from [${j}][${i}]: similarity is symmetric` });
    }
  }
}

/** The ids of a list in the order of a number list, biggest first; ties are reported (the order would be a coin toss). @param {ReadonlyArray<{id: string, v: number}>} rows @returns {{order: string[], tie: boolean}} */
export function rankDesc(rows) {
  const s = [...rows].sort((a, b) => b.v - a.v);
  return { order: s.map((r) => r.id), tie: s.some((r, i) => i > 0 && near(r.v, s[i - 1].v, 1e-9)) };
}

/**
 * A mode's own problems, and only when there are none, those of its layout: the layout rules read what the others check (the ids exist, the catalogue is valid), so they run last. The layout rules live in the scene modules, which import the mode's schema module,
 * so a schema module cannot call them without an import cycle; the widget's `check` composes the two.
 * @param {Array<{path: string, detail: string}>} problems the mode's own problems @param {(P: any) => Array<{path: string, detail: string}>} layout @param {any} P the params @returns {Array<{path: string, detail: string}>}
 */
export const withLayout = (problems, layout, P) => (problems.length ? problems : layout(P));
