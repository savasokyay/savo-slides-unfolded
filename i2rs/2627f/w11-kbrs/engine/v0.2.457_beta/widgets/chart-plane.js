// @ts-check
// WP-104 (D-189, briefs 11 and 12; pages `critiquing` and `compound-dynamic` of the I2RS w11 deck, storyboard §3.12 and §3.13; design in prototypes/w11-modes/binding-proposal.md §4.2): the mode `plane` of chart-draw. The cars of the
// toy catalogue as dots on a plane (price on x, power on y by default) and what a critique does to the shown car there. Two views:
//   critique  (page 12, five presses)  a recommended car with change buttons; the path the critiques walk across the plane; a directional critique against a replacing one (another colour: the dot stays); the gold sentence; the evidence box of a real log
//   compound  (page 13, six presses)   the four fixed buttons of Car Navigator; the cars that are left; the compound critiques mined from them with the share they cover; the dynamic buttons; the trade-off (the same cars on power and
//             fuel use, a corner with no car); the evidence bar of a real user study
// A critique is a change request on the shown car (Chen and Pu 2012, p. 126; Burke et al. 1996, p. 463): "cheaper" means a car whose price is strictly lower than the shown one's. A compound critique changes several attributes at once; its share is
// the part of the remaining cars that satisfy every direction (McCarthy et al. 2005, p. 536). SCHEMA FIRST (brief 12): this file holds the schema, the step counts, the rules (`planeProblems`), the pure model (`planeModel`, kept in plane-model.js and re-exported here) and the examples;
// the picture is drawn by plane-draw.js (plane-scene.js, plane-frames.js, plane-grid.js; wired from chart-draw.js, D-192 and D-193). Shares, reach counts and the empty corner are computed, never params;
// tests/js/w11-plane.test.mjs works the examples out by hand, tests/js/w11-plane-draw.test.mjs the pictures and their layout rules (`planeLayoutProblems` of plane-compound.js, run by chart-draw's check when `planeProblems` is empty).
//
// By hand, the examples (the invented catalogue of w11-common.js):
//   critique  K (23,900 EUR, 120 hp) -cheaper-> B (21,500) -stronger-> C (140 hp) -roomier-> G (boot 600 > 480): every step goes the way its button says
//   compound  the shown car G (25,900 EUR, 130 hp, 5.8 L/100 km, boot 600, 4 stars); the eight cars left A B C E H I J K. Fixed buttons reach: classier (pricier and safer) E H = 2, roomier H = 1, cheaper A B C I J K = 6, sportier C E H = 3.
//             Mined shares: cheaper and stronger C = 1/8 = 12.5 %, pricier and stronger E H = 2/8 = 25 %, cheaper and thriftier A B I J = 4/8 = 50 %, cheaper and less powerful A B I J K = 5/8 = 62.5 %.
//             Stronger and thriftier (power above 130 and fuel below 5.8): C has 5.9, E 6.8, H 6.3: no car, 0 of 8.
import { NUMERIC_ATTRS, TOY_CARS, DIR_SCHEMA, catalogSchema, evidenceSchema, evidenceProblems, frag, FRAGMENT, fragSchema, labelsSchema, near, carsById } from './w11-common.js';
import { critiqueModel, compoundModel, planeModel } from './plane-model.js';            // the pure model: the scene and the layout rules use it too, so it lives apart (no import cycle)
import { D_PLABELS } from './plane-scene.js';                                       // the fixed words of the pictures (the mode's `labels`)

export { critiqueModel, compoundModel, planeModel };

const AXES = { type: 'object', additionalProperties: false, default: { x: 'price', y: 'power' }, title: 'the axes of the plane', properties: { x: { type: 'string', enum: [...NUMERIC_ATTRS], default: 'price' }, y: { type: 'string', enum: [...NUMERIC_ATTRS], default: 'power' } } };
const BUTTON = { type: 'object', required: ['label', 'attr', 'sign'], additionalProperties: false, properties: { label: FRAGMENT, attr: { type: 'string', enum: [...NUMERIC_ATTRS] }, sign: { type: 'integer', enum: [-1, 1] } } };
const D_BUTTONS = [{ label: frag('cheaper', 'daha ucuz'), attr: 'price', sign: -1 }, { label: frag('stronger', 'daha güçlü'), attr: 'power', sign: 1 }, { label: frag('roomier', 'daha geniş'), attr: 'boot', sign: 1 }];
const D_PATH = [{ button: 0, to: 'B' }, { button: 1, to: 'C' }, { button: 2, to: 'G' }];
const D_REPLACING = { label: frag('another colour', 'başka renk'), example: frag('"like this one, in another colour"', '"buna benzer, başka renkte"') };
const D_GOLD = frag('Users often find out what they want while they browse.', 'Kullanıcılar ne istediklerini çoğu zaman göz gezdirirken keşfeder.');
const D_ENTREE = {
  title: frag('What the critiques asked for', 'Değişiklik istekleri neyi istedi'),
  // The six critique kinds of the Entree log with their shares of all critiques (50.38, 14.89, 12.04, 10.81, 5.99 and 5.89 %: the content-agent's script, docs/research/i2rs-ch05-literature-r2.md §8; they add up to 100.00).
  bars: [
    { label: frag('nicer', 'daha güzel'), value: 0.5038 }, { label: frag('cheaper', 'daha ucuz'), value: 0.1489 }, { label: frag('more lively', 'daha canlı'), value: 0.1204 },
    { label: frag('more creative', 'daha yaratıcı'), value: 0.1081 }, { label: frag('more traditional', 'daha geleneksel'), value: 0.0599 }, { label: frag('quieter', 'daha sessiz'), value: 0.0589 },
  ],
  scale: 'share', unit: '', context: frag('a restaurant recommender\'s log, Chicago, 1996 to 1999; share of all critiques; aggregated counts', 'bir restoran önericisinin günlüğü, Chicago, 1996–1999; tüm değişiklik isteklerinin payı; toplulaştırılmış sayı'), source: 'EntreeUCI',
};
const D_SESSIONS = { label: frag('sessions with at least one critique', 'en az bir değişiklik isteği olan oturumlar'), value: 0.46 };
const CRITIQUE_SCHEMA = {
  type: 'object', additionalProperties: false, title: 'the critique view (page 12)',
  default: { start: 'K', buttons: D_BUTTONS, path: D_PATH, replacing: D_REPLACING, evidence: D_ENTREE, sessions: D_SESSIONS, gold: D_GOLD },
  description: '`start` is the catalogue id of the car first shown; `buttons` are two to four change buttons (`label`, the attribute and the direction: more +1 or less -1); `path` is one to three presses of a button (`button` is its index) with the car `to` that the critique leads to, each strictly the way the button says from the car before it; `replacing` is a critique that swaps a value instead of moving along an axis (the dot stays); `evidence` is the real log\'s shares with their context, `sessions` the share of sessions with at least one critique; `gold` is the sentence of press 4.',
  properties: {
    start: { type: 'string', minLength: 1, maxLength: 8, default: 'K' }, buttons: { type: 'array', minItems: 2, maxItems: 4, items: BUTTON, default: D_BUTTONS },
    path: { type: 'array', minItems: 1, maxItems: 3, items: { type: 'object', required: ['button', 'to'], additionalProperties: false, properties: { button: { type: 'integer', minimum: 0, maximum: 3 }, to: { type: 'string', minLength: 1, maxLength: 8 } } }, default: D_PATH },
    replacing: { type: 'object', required: ['label', 'example'], additionalProperties: false, default: D_REPLACING, properties: { label: FRAGMENT, example: FRAGMENT } },
    evidence: evidenceSchema(D_ENTREE), sessions: { type: 'object', required: ['label', 'value'], additionalProperties: false, default: D_SESSIONS, properties: { label: FRAGMENT, value: { type: 'number', minimum: 0, maximum: 1 } } },
    gold: fragSchema(D_GOLD),
  },
};

const DIRS = (/** @type {number} */ min) => ({ type: 'array', minItems: min, maxItems: 3, items: DIR_SCHEMA });
const d = (/** @type {string} */ attr, /** @type {number} */ sign) => ({ attr, sign });
const D_FIXED = [
  { label: frag('classier', 'daha şık'), dirs: [d('price', 1), d('safety', 1)] }, { label: frag('roomier', 'daha geniş'), dirs: [d('boot', 1)] },
  { label: frag('cheaper', 'daha ucuz'), dirs: [d('price', -1)] }, { label: frag('sportier', 'daha sportif'), dirs: [d('power', 1)] },
];
const D_MINED = [
  { label: frag('cheaper and stronger', 'daha ucuz ve daha güçlü'), dirs: [d('price', -1), d('power', 1)] }, { label: frag('pricier and stronger', 'daha pahalı ve daha güçlü'), dirs: [d('price', 1), d('power', 1)] },
  { label: frag('cheaper and thriftier', 'daha ucuz ve daha az yakan'), dirs: [d('price', -1), d('fuel', -1)] }, { label: frag('cheaper and less powerful', 'daha ucuz ve daha az güçlü'), dirs: [d('price', -1), d('power', -1)] },
];
const D_REMAINING = ['A', 'B', 'C', 'E', 'H', 'I', 'J', 'K'];
const D_TRADEOFF = { axes: { x: 'power', y: 'fuel' }, empty: [d('power', 1), d('fuel', -1)], label: frag('more power and less fuel use together: no car is left', 'daha çok güç ve daha az yakıt birlikte: hiç araba kalmaz') };
const D_USERSTUDY = {
  title: frag('Compound critiques and the length of a search (average cycles per session)', 'Bileşik değişiklik istekleri ve aramanın uzunluğu (oturum başına ortalama döngü)'),
  bars: [{ label: frag('sessions that used compound critiques often', 'bileşik isteği sık kullanan oturumlar'), value: 11 }, { label: frag('sessions that used them seldom', 'seyrek kullanan oturumlar'), value: 21.8 }],
  scale: 'max', unit: '', context: frag('digital cameras; 76 real users, 1,092 sessions; the task was to find a given target camera; an observational comparison (McCarthy et al. 2005)', 'dijital kameralar; 76 gerçek kullanıcı, 1.092 oturum; görev verilen hedef kamerayı bulmak; gözlemsel karşılaştırma (McCarthy vd. 2005)'), source: 'McCarthy2005AAAI',
};
const COMPOUND_SCHEMA = {
  type: 'object', additionalProperties: false, title: 'the compound view (page 13)',
  default: { current: 'G', remaining: D_REMAINING, fixed: D_FIXED, mined: D_MINED, tradeoff: D_TRADEOFF, evidence: D_USERSTUDY },
  description: '`current` is the shown car; `remaining` are the other cars still in play (three to ten catalogue ids). `fixed` are the fixed buttons (Car Navigator: classier, roomier, cheaper, sportier; one or two directions each, relative to `current`); `mined` are the compound critiques mined from the remaining cars (two or three directions each; the share of the remaining cars that satisfy all of them is computed; list them lowest share first: low-support critiques are preferred, McCarthy et al. 2005, p. 536; each covers at least one car). `tradeoff` re-plots the same cars on its own `axes` and hatches the corner `empty` (directions relative to `current`) in which no remaining car lies (checked) with its `label`. `evidence` is the real study with its context.',
  properties: {
    current: { type: 'string', minLength: 1, maxLength: 8, default: 'G' }, remaining: { type: 'array', minItems: 3, maxItems: 10, items: { type: 'string', minLength: 1, maxLength: 8 }, default: D_REMAINING },
    fixed: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'object', required: ['label', 'dirs'], additionalProperties: false, properties: { label: FRAGMENT, dirs: DIRS(1) } }, default: D_FIXED },
    mined: { type: 'array', minItems: 2, maxItems: 4, items: { type: 'object', required: ['label', 'dirs'], additionalProperties: false, properties: { label: FRAGMENT, dirs: DIRS(2) } }, default: D_MINED },
    tradeoff: { type: 'object', required: ['axes', 'empty', 'label'], additionalProperties: false, default: D_TRADEOFF, properties: { axes: AXES, empty: DIRS(2), label: FRAGMENT } },
    evidence: evidenceSchema(D_USERSTUDY),
  },
};

/** The params of the mode `plane`, merged into chart-draw's schema (the registry carries the whole). */
export const planeSchema = {
  type: 'object', additionalProperties: false, title: 'the price x power plane mode (mode plane)',
  description: '`view` is `critique` (page 12: a path of change requests across the plane, directional against replacing, an evidence box) or `compound` (page 13: fixed buttons against mined compound critiques with their shares, the trade-off, an evidence bar). `axes` are the two numeric attributes of the plane (default price and power); `catalog` is the toy car catalogue (invented; no label on the slide, D-129). Reach counts, shares and the empty corner are computed. `labels` are the fixed words of the pictures (the attributes\' names, the two kinds of critique, the two titles of page 13).',
  default: { view: 'critique', axes: { x: 'price', y: 'power' }, catalog: structuredClone(TOY_CARS), critique: { start: 'K', buttons: D_BUTTONS, path: D_PATH, replacing: D_REPLACING, evidence: D_ENTREE, sessions: D_SESSIONS, gold: D_GOLD }, compound: { current: 'G', remaining: D_REMAINING, fixed: D_FIXED, mined: D_MINED, tradeoff: D_TRADEOFF, evidence: D_USERSTUDY }, labels: D_PLABELS },
  properties: { view: { type: 'string', enum: ['critique', 'compound'], default: 'critique' }, axes: AXES, catalog: catalogSchema(), critique: CRITIQUE_SCHEMA, compound: COMPOUND_SCHEMA, labels: labelsSchema(D_PLABELS) },
};
export const planeExamples = [{ mode: 'plane' }, { mode: 'plane', plane: { view: 'compound' } }];
/** The presses of a view: `critique` five, `compound` six. @param {any} P the params of chart-draw (or of the mode) */
export const planePressesOf = (P) => ((P?.plane ?? P)?.view === 'compound' ? 6 : 5);

// ---- the pure model: plane-model.js (re-exported above) ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine). Pure.
 * @param {any} P the params of chart-draw @returns {Array<{path: string, detail: string}>}
 */
export function planeProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const bad = (/** @type {string} */ path, /** @type {string} */ detail) => { out.push({ path, detail }); };
  const Q = P.plane;
  if (Q.axes.x === Q.axes.y) bad('$.plane.axes', `has the same attribute (${Q.axes.x}) on both axes`);
  if (Q.view === 'critique') {
    const k = Q.critique, ids = [k.start, ...k.path.map((/** @type {any} */ p) => p.to)];
    carsById(Q.catalog, ids, '$.plane.critique.path', out);
    if (new Set(ids).size !== ids.length) bad('$.plane.critique.path', 'visits a car twice: the walk goes in a circle');
    const dirs = k.buttons.map((/** @type {any} */ b) => `${b.attr}:${b.sign}`);
    if (new Set(dirs).size !== dirs.length) bad('$.plane.critique.buttons', 'has two buttons with the same attribute and direction');
    k.path.forEach((/** @type {any} */ p, /** @type {number} */ i) => { if (p.button >= k.buttons.length) bad(`$.plane.critique.path[${i}].button`, `is ${p.button}: there are ${k.buttons.length} buttons`); });
    if (!k.replacing.label.en.trim()) bad('$.plane.critique.replacing.label.en', 'is empty: the page tells a directional critique from a replacing one');
    evidenceProblems(k.evidence, '$.plane.critique.evidence', out);
    if (out.length === 0) critiqueModel(Q).steps.forEach((s, i) => { if (!s.ok) bad(`$.plane.critique.path[${i}]`, `leads from ${s.from} to ${s.to}, which is not strictly "${k.buttons[s.button].label.en}" (${k.buttons[s.button].attr} ${k.buttons[s.button].sign > 0 ? 'above' : 'below'} the shown car's)`); });
  } else {
    const c = Q.compound, ids = [c.current, ...c.remaining];
    carsById(Q.catalog, ids, '$.plane.compound.remaining', out);
    if (new Set(ids).size !== ids.length) bad('$.plane.compound.remaining', 'names a car twice or names the shown car among the remaining ones');
    if (c.tradeoff.axes.x === c.tradeoff.axes.y) bad('$.plane.compound.tradeoff.axes', `has the same attribute (${c.tradeoff.axes.x}) on both axes`);
    evidenceProblems(c.evidence, '$.plane.compound.evidence', out);
    if (out.length === 0) {
      const m = compoundModel(Q);
      m.mined.forEach((x, i) => {
        if (x.count === 0) bad(`$.plane.compound.mined[${i}]`, 'covers no remaining car: a mined critique has support');
        if (i > 0 && x.share < m.mined[i - 1].share && !near(x.share, m.mined[i - 1].share)) bad(`$.plane.compound.mined[${i}]`, `covers ${Math.round(x.share * 100)} % but comes after one that covers ${Math.round(m.mined[i - 1].share * 100)} %: list the lowest share first`);
      });
      if (m.emptyCount !== 0) bad('$.plane.compound.tradeoff.empty', `holds ${m.emptyCount} remaining car(s): the page says no car is left there`);
    }
  }
  return out;
}
