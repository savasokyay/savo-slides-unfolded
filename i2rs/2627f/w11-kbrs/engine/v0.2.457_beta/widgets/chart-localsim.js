// @ts-check
// WP-104 (D-189, briefs 11 and 12; pages 10a `asymmetric` and 10b `categorical` of the I2RS w11 deck, storyboard §3.10; design in prototypes/w11-modes/binding-proposal.md §4.3): the mode `local-sim` of chart-draw. The local
// similarity functions of a case-based recommender: how close one value is to the wanted one, attribute by attribute. Two views:
//   numeric      (page 10a, up to four presses)  three panels side by side, MIB (more is better), LIB (less is better), NIB (nearer is better): a small curve with the target marked, the whole computation (symbol = fraction = the same
//                fraction with the numbers = value, D-174) and the two lines of D-177 (what it is for, what it means in a recommender); the last press tilts the NIB curve with the book's target-centred alpha family
//   categorical  (page 10b, two or three presses)  EIB (equal is better): a 4 x 4 matrix of body types, 1 on the diagonal and 0 elsewhere (the wanted station wagon, the offered sedan: 0); then the body-type tree and the zeros turn
//                into partial similarities that follow the tree (near branches are more alike); the two lines of D-177
// Names and the numeric formulas: Uta et al. 2024, PDF p. 6 (MIB, LIB, EIB, NIB) and Felfernig et al. 2013, Formulas 1 and 2, p. 1993 (range-normalised MIB and LIB; val(ci) is the value of the user's request, footnote 3, here applied to the
// candidate's value, an "adapted reading"). NIB's formula 1 - |v - t| / (max - min) is the deck's own unless the content-agent finds it in McSherry 2003. The alpha curves are the book's idea re-told in our own example (Fig. 5.6); their formula
// is NOT sourced yet (the book chapter was not opened): this mode draws the curves it is given and computes none. The partial similarities follow no stated rule either: they are content, checked only to follow the tree.
// SCHEMA FIRST (brief 12): schema, step counts, rules (`localSimProblems`), pure model (`localSimModel`, `localSimFormula`) and examples; the pictures are drawn by localsim-draw.js (numeric) and cat-draw.js (categorical). Tests: tests/js/w11-localsim.test.mjs, w11-localsim-draw.test.mjs and w11-categorical-draw.test.mjs.
//
// By hand, the examples: MIB power, range [70, 210], value 100: (100 - 70) / (210 - 70) = 30 / 140 = 0.2143 -> 0.21. LIB price, range [14,900, 36,900], value 21,500: (36,900 - 21,500) / (36,900 - 14,900) = 15,400 / 22,000 = 0.70.
// NIB seats, range [4, 7], target 5, value 4: 1 - |4 - 5| / (7 - 4) = 1 - 1/3 = 0.6667 -> 0.67. Categorical: within a group (0.6 and 0.5) every partial similarity is above every one across groups (0.2 and 0.3).
import { NUMERIC_ATTRS, BODY_TYPES, frag, FRAGMENT, fragSchema, labelsSchema, near, fragFormulaProblems, similarityMatrixProblems, trimNum } from './w11-common.js';
import { C_LABELS } from './cat-scene.js';                                    // the words of the categorical picture (page 10b)
import { group } from './w07-common.js';

const RANGE = { type: 'array', minItems: 2, maxItems: 2, items: { type: 'number' } };
const KINDS = ['mib', 'lib', 'nib'];

const panel = (/** @type {string} */ kind, /** @type {string} */ attr, /** @type {any} */ label, /** @type {any} */ expansion, /** @type {number[]} */ range, /** @type {number} */ target, /** @type {number} */ value, /** @type {string} */ unit, /** @type {any} */ purpose, /** @type {any} */ meaning) => ({ kind, attr, label, expansion, range, target, value, unit, purpose, meaning });
const D_PANELS = [
  panel('mib', 'power', frag('power', 'güç'), frag('MIB (more is better)', 'MIB (daha çok daha iyi)'), [70, 210], 120, 100, 'hp', frag('For attributes where more is always welcome, such as power.', 'Daha çoğunun her zaman hoş karşılandığı nitelikler için, örneğin güç.'), frag('In a recommender, a car stronger than the target is never marked down.', 'Öneride, hedeften güçlü bir araba hiçbir zaman puan kaybetmez.')),
  panel('lib', 'price', frag('price', 'fiyat'), frag('LIB (less is better)', 'LIB (daha az daha iyi)'), [14900, 36900], 24000, 21500, '€', frag('For attributes where less is always welcome, such as price.', 'Daha azının her zaman hoş karşılandığı nitelikler için, örneğin fiyat.'), frag('A car cheaper than the target scores higher than the target itself.', 'Hedeften ucuz bir araba, hedefin kendisinden yüksek puan alır.')),
  panel('nib', 'seats', frag('seats', 'koltuk'), frag('NIB (nearer is better)', 'NIB (yakın olan daha iyi)'), [4, 7], 5, 4, '', frag('For attributes where the target itself is best, such as the number of seats.', 'Hedefin kendisinin en iyi olduğu nitelikler için, örneğin koltuk sayısı.'), frag('Fewer and more seats than wanted both lower the score.', 'İstenenden az ya da çok koltuk, ikisi de puanı düşürür.')),
];
/** ILLUSTRATIVE alpha family on the NIB axes (seats 4 to 7, target 5): below the target the score falls with the distance as in NIB; above it the fall is (1 - alpha) times as steep, so alpha 0 is the symmetric NIB and alpha 1 never marks a larger value down. The book's own curves (Fig. 5.6, alpha = 0, 0.5, 1, 1.3) have a formula that is not sourced yet: the content-agent supplies the real points. @param {number} alpha */
const curve = (alpha) => ({ alpha, points: [4, 4.5, 5, 5.5, 6, 6.5, 7].map((x) => ({ x, y: Math.round((x <= 5 ? 1 - (5 - x) / 3 : 1 - ((1 - alpha) * (x - 5)) / 3) * 10000) / 10000 })) });
const D_ALPHA = { curves: [curve(0), curve(0.5), curve(1)] };
const NUMERIC_SCHEMA = {
  type: 'object', additionalProperties: false, default: { panels: D_PANELS, alpha: D_ALPHA }, title: 'the numeric view (page 10a)',
  description: '`panels` are two or three measures side by side, each with its `kind` (`mib`, `lib` or `nib`, each once), the attribute, its `label` and `expansion` ("MIB (more is better)": abbreviations are written out on the slide, D-178), the `range` [min, max], the `target` (marked on the curve), the `value` of the candidate the computation is written for, its `unit`, and the two lines of D-177 (`purpose`, `meaning`). The scores and the formulas are computed from the numbers. `alpha.curves` are the target-centred curves of the last press, each `{alpha, points: [{x, y}]}` on the NIB panel\'s axes (given, not computed: their formula is not sourced yet); an empty list drops the press.',
  properties: {
    panels: { type: 'array', minItems: 2, maxItems: 3, default: D_PANELS, items: { type: 'object', required: ['kind', 'attr', 'label', 'expansion', 'range', 'target', 'value', 'purpose', 'meaning'], additionalProperties: false, properties: { kind: { type: 'string', enum: KINDS }, attr: { type: 'string', enum: [...NUMERIC_ATTRS] }, label: FRAGMENT, expansion: FRAGMENT, range: RANGE, target: { type: 'number' }, value: { type: 'number' }, unit: { type: 'string', maxLength: 8, default: '' }, purpose: FRAGMENT, meaning: FRAGMENT } } },
    alpha: { type: 'object', additionalProperties: false, default: D_ALPHA, properties: { curves: { type: 'array', maxItems: 5, default: D_ALPHA.curves, items: { type: 'object', required: ['alpha', 'points'], additionalProperties: false, properties: { alpha: { type: 'number', minimum: 0, maximum: 3 }, points: { type: 'array', minItems: 4, maxItems: 24, items: { type: 'object', required: ['x', 'y'], additionalProperties: false, properties: { x: { type: 'number' }, y: { type: 'number', minimum: 0, maximum: 1 } } } } } } } } },
  },
};

const D_TYPES = [{ id: 'hatchback', name: frag('hatchback', 'hatchback') }, { id: 'sedan', name: frag('sedan', 'sedan') }, { id: 'suv', name: frag('SUV (sport utility vehicle)', 'SUV (sport utility vehicle)') }, { id: 'wagon', name: frag('station wagon', 'station wagon') }];
const D_TREE = { groups: [{ label: frag('compact body', 'kompakt gövde'), members: ['hatchback', 'sedan'] }, { label: frag('large body', 'büyük gövde'), members: ['suv', 'wagon'] }] };
/** In the order of D_TYPES: hatchback, sedan, suv, wagon. */
const D_PARTIAL = [[1, 0.6, 0.2, 0.3], [0.6, 1, 0.2, 0.3], [0.2, 0.2, 1, 0.5], [0.3, 0.3, 0.5, 1]];
const D_CPURPOSE = {
  use: frag('Where there is no scale, a hierarchy of the domain says which values are close.', 'Ölçeğin olmadığı yerde, alanın bir hiyerarşisi hangi değerlerin yakın olduğunu söyler.'),
  meaning: frag('In a recommender, a body type near the wanted one still earns part of the score instead of none.', 'Öneride, istenene yakın bir kasa tipi hiç yerine puanın bir kısmını alır.'),
};
const CATEGORICAL_SCHEMA = {
  type: 'object', additionalProperties: false, default: { types: D_TYPES, want: 'wagon', offer: 'sedan', tree: D_TREE, partial: D_PARTIAL, purpose: D_CPURPOSE }, title: 'the categorical view (page 10b)',
  description: '`types` are three to five body types (`id` one of hatchback, sedan, suv, wagon; `name`); `want` and `offer` are the two ids of the example pair (EIB gives 0); `tree.groups` put every type in exactly one branch (two or three branches, each with a `label` and its `members`); `partial` is the n x n matrix of the partial similarities in the order of `types` (symmetric, 1 on the diagonal, every other value above 0 and below 1, and every value inside a branch above every value across branches: near branches are more alike). The matrix is content: no rule computes it. `purpose` is the two lines of D-177 (`use`: what the measure is for, `meaning`: what it means in a recommender, as the panels of the numeric view have them); an empty `use.en` drops press 3.',
  properties: {
    types: { type: 'array', minItems: 3, maxItems: 5, default: D_TYPES, items: { type: 'object', required: ['id', 'name'], additionalProperties: false, properties: { id: { type: 'string', enum: [...BODY_TYPES] }, name: FRAGMENT } } },
    want: { type: 'string', enum: [...BODY_TYPES], default: 'wagon' }, offer: { type: 'string', enum: [...BODY_TYPES], default: 'sedan' },
    tree: { type: 'object', required: ['groups'], additionalProperties: false, default: D_TREE, properties: { groups: { type: 'array', minItems: 2, maxItems: 3, items: { type: 'object', required: ['label', 'members'], additionalProperties: false, properties: { label: FRAGMENT, members: { type: 'array', minItems: 1, maxItems: 4, items: { type: 'string', enum: [...BODY_TYPES] } } } } } } },
    partial: { type: 'array', minItems: 3, maxItems: 5, default: D_PARTIAL, items: { type: 'array', minItems: 3, maxItems: 5, items: { type: 'number', minimum: 0, maximum: 1 } } },
    purpose: { type: 'object', required: ['use', 'meaning'], additionalProperties: false, default: D_CPURPOSE, title: 'the two lines of D-177: what it is for and what it means in a recommender', properties: { use: FRAGMENT, meaning: FRAGMENT } },
  },
};

/** The fixed words of the pictures: the marker of the target on a curve and the word before the candidate's value (localsim-draw.js), and the words of the categorical picture (cat-scene.js). */
const D_LABELS = { target: frag('target', 'hedef'), candidate: frag('candidate', 'aday'), ...C_LABELS };
/** The params of the mode `local-sim`, merged into chart-draw's schema (the registry carries the whole); the param key is `localSim`. */
export const localSimSchema = {
  type: 'object', additionalProperties: false, title: 'the local similarity mode (mode local-sim)',
  description: '`view` is `numeric` (page 10a: MIB, LIB and NIB as curves with their computations, then the target-centred alpha family) or `categorical` (page 10b: EIB, the 1/0 match of body types, then the body-type tree and the partial similarities). Every score and formula is computed from the numbers given.',
  default: { view: 'numeric', numeric: { panels: D_PANELS, alpha: D_ALPHA }, categorical: { types: D_TYPES, want: 'wagon', offer: 'sedan', tree: D_TREE, partial: D_PARTIAL, purpose: D_CPURPOSE }, labels: D_LABELS },
  properties: { labels: labelsSchema(D_LABELS), view: { type: 'string', enum: ['numeric', 'categorical'], default: 'numeric' }, numeric: NUMERIC_SCHEMA, categorical: CATEGORICAL_SCHEMA },
};
export const localSimExamples = [{ mode: 'local-sim' }, { mode: 'local-sim', localSim: { view: 'categorical' } }];
/** The presses of a view: `numeric` one per panel and one for the alpha curves (none without them), `categorical` two and one for the one line (none when it is empty). @param {any} P the params of chart-draw (or of the mode) */
export const localSimPressesOf = (P) => {
  const Q = P?.localSim ?? P;
  return Q?.view === 'categorical' ? 2 + (Q.categorical?.purpose?.use?.en?.trim() ? 1 : 0) : (Q?.numeric?.panels?.length ?? 3) + (Q?.numeric?.alpha?.curves?.length ? 1 : 0);
};

// ---- the pure model ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The score of a value on one panel's measure, 0 to 1: MIB (v - min) / (max - min), LIB (max - v) / (max - min), NIB 1 - |v - t| / (max - min). @param {any} p a panel @param {number} v */
export function localScore(p, v) {
  const [lo, hi] = p.range;
  return p.kind === 'mib' ? (v - lo) / (hi - lo) : p.kind === 'lib' ? (hi - v) / (hi - lo) : 1 - Math.abs(v - p.target) / (hi - lo);
}
/** A number inside a formula: a whole number with its thousands separator, anything else with at most two decimals. @param {number} x @param {string} lang */
const numText = (x, lang) => (Number.isInteger(x) ? group(x, lang) : trimNum(x, 2, lang));
/**
 * The computation of a panel as formula mark-up (formula.js; symbol = fraction = the same fraction with the numbers = value, D-174), in a language. KNOWN LIMIT of the formatter (brief 12, B6, measured with
 * prototypes/w11-modes/measure/formula-markup-check.mjs): a fraction whose numerator starts with an absolute value cannot be written with bare bars, because the first bar of a numerator's own level is the separator
 * ("frac( has an empty numerator or denominator"); the bars of |v - t| are therefore escaped with a backslash. A deck that writes NIB by hand does the same (in YAML and JSON the backslash is doubled). The engine fix is code-agent's, later.
 * @param {any} p a panel @param {string} [lang]
 */
export function localSimFormula(p, lang = 'en') {
  const [lo, hi] = p.range, n = (/** @type {number} */ x) => numText(x, lang), s = trimNum(localScore(p, p.value), 2, lang);
  const BAR = String.fromCharCode(92) + '|';
  if (p.kind === 'mib') return `s_MIB = frac(v − min|max − min) = frac(${n(p.value)} − ${n(lo)}|${n(hi)} − ${n(lo)}) = ${s}`;
  if (p.kind === 'lib') return `s_LIB = frac(max − v|max − min) = frac(${n(hi)} − ${n(p.value)}|${n(hi)} − ${n(lo)}) = ${s}`;
  return `s_NIB = 1 − frac(${BAR}v − t${BAR}|max − min) = 1 − frac(${BAR}${n(p.value)} − ${n(p.target)}${BAR}|${n(hi)} − ${n(lo)}) = ${s}`;
}
/** @param {any} P the params of chart-draw @returns {any} */
export function localSimModel(P) {
  const Q = P.localSim;
  if (Q.view === 'categorical') {
    const c = Q.categorical, ids = c.types.map((/** @type {any} */ t) => t.id), i = ids.indexOf(c.want), j = ids.indexOf(c.offer);
    return { eib: ids.map((/** @type {string} */ a) => ids.map((/** @type {string} */ b) => (a === b ? 1 : 0))), eibPair: i === j ? 1 : 0, partialPair: c.partial[i][j] };
  }
  return { panels: Q.numeric.panels.map((/** @type {any} */ p) => ({ kind: p.kind, score: localScore(p, p.value), targetScore: localScore(p, p.target) })) };
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine). Pure.
 * @param {any} P the params of chart-draw @returns {Array<{path: string, detail: string}>}
 */
export function localSimProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const bad = (/** @type {string} */ path, /** @type {string} */ detail) => { out.push({ path, detail }); };
  const Q = P.localSim;
  if (Q.view === 'numeric') {
    const N = Q.numeric, kinds = N.panels.map((/** @type {any} */ p) => p.kind);
    if (new Set(kinds).size !== kinds.length) bad('$.localSim.numeric.panels', 'has two panels of the same kind');
    N.panels.forEach((/** @type {any} */ p, /** @type {number} */ i) => {
      const at = `$.localSim.numeric.panels[${i}]`;
      if (!(p.range[0] < p.range[1])) bad(`${at}.range`, 'must have a minimum below the maximum');
      for (const key of ['value', 'target']) if (!(p[key] >= p.range[0] && p[key] <= p.range[1])) bad(`${at}.${key}`, `is ${p[key]}, outside the range [${p.range[0]}, ${p.range[1]}]`);
      for (const key of ['expansion', 'purpose', 'meaning']) if (!p[key].en.trim()) bad(`${at}.${key}.en`, key === 'expansion' ? 'is empty: an abbreviation is written out on the slide (D-178)' : 'is empty: a measure on screen says what it is for and what it means (D-177)');
      fragFormulaProblems(p.purpose, `${at}.purpose`, out);
    });
    const nib = N.panels.find((/** @type {any} */ p) => p.kind === 'nib');
    if (N.alpha.curves.length > 0) {
      if (!nib) bad('$.localSim.numeric.alpha', 'has curves but there is no `nib` panel to draw them on');
      const alphas = N.alpha.curves.map((/** @type {any} */ c) => c.alpha);
      if (new Set(alphas).size !== alphas.length) bad('$.localSim.numeric.alpha.curves', 'has two curves with the same alpha');
      N.alpha.curves.forEach((/** @type {any} */ c, /** @type {number} */ i) => c.points.forEach((/** @type {any} */ pt, /** @type {number} */ j) => {
        if (nib && !(pt.x >= nib.range[0] && pt.x <= nib.range[1])) bad(`$.localSim.numeric.alpha.curves[${i}].points[${j}].x`, `is ${pt.x}, outside the NIB range [${nib.range[0]}, ${nib.range[1]}]`);
        if (j > 0 && !(pt.x > c.points[j - 1].x)) bad(`$.localSim.numeric.alpha.curves[${i}].points[${j}].x`, 'does not rise: the points of a curve go left to right');
      }));
    }
  } else {
    const C = Q.categorical, ids = C.types.map((/** @type {any} */ t) => t.id), n = ids.length;
    if (new Set(ids).size !== n) bad('$.localSim.categorical.types', 'names a body type twice');
    for (const key of ['want', 'offer']) if (!ids.includes(C[key])) bad(`$.localSim.categorical.${key}`, `is "${C[key]}", not one of the types`);
    if (C.want === C.offer) bad('$.localSim.categorical.offer', 'is the wanted type: the example pair must differ (EIB gives 0)');
    const members = C.tree.groups.flatMap((/** @type {any} */ g) => g.members);
    if (members.length !== n || ids.some((/** @type {string} */ id) => members.filter((/** @type {string} */ m) => m === id).length !== 1)) bad('$.localSim.categorical.tree.groups', 'must put every type in exactly one branch');
    similarityMatrixProblems(C.partial, n, '$.localSim.categorical.partial', out);
    if (C.purpose.use.en.trim() && !C.purpose.meaning.en.trim()) bad('$.localSim.categorical.purpose.meaning.en', 'is empty: a measure on screen says what it is for and what it means (D-177)');
    for (const key of ['use', 'meaning']) fragFormulaProblems(C.purpose[key], `$.localSim.categorical.purpose.${key}`, out);
    if (out.length === 0) {
      const branch = (/** @type {string} */ id) => C.tree.groups.findIndex((/** @type {any} */ g) => g.members.includes(id));
      let inMin = 2, crossMax = -1;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const v = C.partial[i][j];
        if (v <= 0 || v >= 1) bad(`$.localSim.categorical.partial[${i}][${j}]`, `is ${v}: a partial similarity is above 0 and below 1 (0 is EIB's, 1 is the same type)`);
        if (branch(ids[i]) === branch(ids[j])) inMin = Math.min(inMin, v); else crossMax = Math.max(crossMax, v);
      }
      if (inMin <= crossMax && !near(inMin, crossMax)) bad('$.localSim.categorical.partial', `follows no tree: a pair inside one branch (${inMin}) is not more alike than every pair across branches (${crossMax})`);
      else if (near(inMin, crossMax)) bad('$.localSim.categorical.partial', 'has a pair inside one branch as alike as one across branches: near branches must be more alike');
    }
  }
  return out;
}
