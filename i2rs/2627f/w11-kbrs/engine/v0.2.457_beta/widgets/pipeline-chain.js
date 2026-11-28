// @ts-check
// WP-108 (D-198, D-199; the I2AI closing deck, AIMA chapters 28 and 29; previews prototypes/i2ai-ch28-29/chain.js and more.js `aroundA`, binding order binding-proposal.md section 15): the mode `chain` of pipeline. Boxes and arrows that read as a chain, in four views:
//   ring    (page 9 "Weapons that choose", four presses)  1 a chain of three boxes (locates, selects, engages) and the red chip "after activation, no human intervenes"; 2 the three sides of the debate (legal, ethical, practical); 3 the status stamp of the international debate (a text, no
//           vote numbers); 4 the recommendations of a neutral source as green chips
//   vv      (page 12 "Verified, validated, explained", three presses)  the V diagram: the left arm from the need (people) through the specification (a clipboard) to the build, the right arm from its test through the system test to use in the world; 1 the two horizontal links with
//           their definition sentences (validation: does it meet the need? verification: does it meet the specification?); 2 transparency: the system opens to view (a dashed box with an eye) and the explanation chip; 3 the model card and the datasheet chip
//   merge   (page 23 "From many models to one", three presses)  separate pipelines (data, model, task) for each task, then one foundation model trained once and adapted to every task; 2 the tag "not AGI yet"; 3 the gold sentence
//   around  (page 24 "From experiment to engineering", opt, three presses)  a few pioneers become an engineering discipline; the model code is a small box among much bigger ones (data collection, feature extraction, configuration, serving, monitoring, resource management); the engineering chips
// SCHEMA FIRST: schema, step counts (four, three, three, three), rules (`chainProblems`, texts and the room they have), the pure model (`ringChips`: where the recommendation chips stand) and examples; the pictures are drawn by chain-draw.js. Texts are fragments (`en`, `tr`); positions are computed.
// The weapons page is a sensitive topic: the picture names no product, company or country, and the numbers of a vote are not on the slide. Tests: tests/js/i2ai15-chain.test.mjs.
// By hand, ring: a recommendation chip is as wide as its longer text (11.5 px a character) + 64 and the chips stand in one row from x = 60, 16 apart: "prohibit unpredictable autonomous weapons" (41 characters) 536 px, "prohibit those that target people" (33) 444 px, "regulate the rest" (the Turkish
// "geri kalanları düzenle" is 22) 317 px: x = 60, 612, 1072, the row ends at 1389 of 1620.
import { frag, FRAGMENT, labelsSchema, textOf, longest, labelProblems, fitLabels, fitProblem, fragFormulaProblems } from './i2ai15-common.js';
import { ICON_NAMES } from './pictos.js';

/** The press count of every view. */
export const PRESSES = Object.freeze({ ring: 4, vv: 3, merge: 3, around: 3 });
export const VIEWS = Object.freeze(Object.keys(PRESSES));
const NODE = { type: 'object', required: ['label', 'icon'], additionalProperties: false, properties: { label: FRAGMENT, icon: { type: 'string', enum: [...ICON_NAMES] } } };

// ---- ring (page 9) ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_RING = {
  nodes: [{ label: frag('locates', 'bulur'), icon: 'eye' }, { label: frag('selects', 'seçer'), icon: 'target' }, { label: frag('engages', 'vurur'), icon: 'funnel' }],
  sides: [
    { title: frag('legal', 'hukuki'), text: frag('can it tell who may be targeted, and weigh the harm?', 'kimin hedef olabileceğini ayırt edip zararı tartabilir mi?') },
    { title: frag('ethical', 'etik'), text: frag('a life-and-death decision handed to a machine', 'yaşam ve ölüm kararı makineye devredilir') },
    { title: frag('practical', 'pratik'), text: frag('scale, spread and accidents', 'ölçek, yayılma ve kazalar') },
  ],
  labels: {
    noHuman: frag('after activation, no human intervenes', 'etkinleştirildikten sonra insan müdahale etmez'), stamp: frag('UN General Assembly resolution 78/241, December 2023', 'BM Genel Kurulu 78/241 sayılı karar, Aralık 2023'),
    recsHead: frag("the ICRC's three recommendations", "ICRC'nin üç önerisi"),
  },
  recs: [frag('prohibit unpredictable autonomous weapons', 'öngörülemeyen otonom silahları yasakla'), frag('prohibit those that target people', 'insanları hedef alanları yasakla'), frag('regulate the rest', 'geri kalanları düzenle')],
};
const RING_FIT = { noHuman: [440, 9.4, 1], stamp: [700, 9.4, 1], recsHead: [900, 10.5, 1] };
const RING_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_RING, title: 'the ring view (page 9)',
  description: '`nodes` are the three boxes of the chain (a `label` and an `icon` of the picture set); `sides` the three sides of the debate (a `title` and a `text` each); `labels.noHuman` the red chip under the chain, `labels.stamp` the status stamp (the text of the resolution only: no vote numbers on the slide), `labels.recsHead` the line above the recommendations; `recs` the three recommendations of the neutral source as green chips in one row. Four presses: the chain, the sides, the stamp, the recommendations. The picture names no product, company or country.',
  properties: {
    nodes: { type: 'array', minItems: 3, maxItems: 3, default: D_RING.nodes, items: NODE },
    sides: { type: 'array', minItems: 3, maxItems: 3, default: D_RING.sides, items: { type: 'object', required: ['title', 'text'], additionalProperties: false, properties: { title: FRAGMENT, text: FRAGMENT } } },
    labels: labelsSchema(D_RING.labels),
    recs: { type: 'array', minItems: 3, maxItems: 3, default: D_RING.recs, items: FRAGMENT },
  },
};

// ---- vv (page 12) -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_VV = {
  labels: {
    need: frag('need', 'ihtiyaç'), specification: frag('specification', 'şartname'), build: frag('build', 'yapım'), testBuild: frag('test the build', 'yapımı sına'), testSystem: frag('test the system', 'sistemi sına'), use: frag('use in the world', 'gerçek kullanım'),
    validation: frag('validation: does it meet the need?', 'geçerleme: ihtiyacı karşılıyor mu?'), verification: frag('verification: does it meet the specification?', 'doğrulama: şartnameyi karşılıyor mu?'),
    glass: frag('system (open to view)', 'sistem (içi görülür)'), explain: frag('transparency: explanations (XAI: explainable AI)', 'şeffaflık: açıklamalar (XAI: açıklanabilir yapay zekâ)'),
    cardTitle: frag('Model card', 'Model kartı'), datasheet: frag('datasheet for the dataset', 'veri kümesi için veri kâğıdı'),
  },
  card: [frag('intended use', 'kullanım amacı'), frag('training data', 'eğitim verisi'), frag('results by group', 'gruplara göre sonuçlar'), frag('known limits', 'bilinen sınırlar'), frag('contact', 'iletişim')],
};
const VV_FIT = { need: [180, 13, 2], specification: [180, 13, 2], build: [210, 13, 2], testBuild: [210, 13, 2], testSystem: [210, 13, 2], use: [210, 13, 2], validation: [520, 10, 1], verification: [520, 10, 1], glass: [288, 12, 1], explain: [608, 9.4, 1], cardTitle: [300, 14, 1], datasheet: [300, 10, 1] };
const VV_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_VV, title: 'the vv view (page 12)',
  description: '`labels` are the six boxes of the V (`need`, `specification`, `build` on the left arm, `testBuild`, `testSystem`, `use` on the right arm: the need and the specification carry the pictures of people and a clipboard), the two definition sentences of the horizontal links (`validation`, `verification`), the dashed box of the system that opens to view (`glass`, with an eye) and the explanation chip (`explain`, XAI is expanded), the title of the model card and the `datasheet` chip; `card` are the five rows of the model card. Three presses: the two links, transparency, the model card and the datasheet.',
  properties: { labels: labelsSchema(D_VV.labels), card: { type: 'array', minItems: 5, maxItems: 5, default: D_VV.card, items: FRAGMENT } },
};

// ---- merge (page 23) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_MERGE = {
  tasks: [frag('chess', 'satranç'), frag('translation', 'çeviri'), frag('vision', 'görme'), frag('speech', 'konuşma')],
  labels: {
    data: frag('data', 'veri'), model: frag('model', 'model'), foundation: frag('one foundation model', 'tek bir temel model'), once: frag('trained once on broad data', 'bir kez geniş veriyle eğitilir'),
    notAgi: frag('not AGI yet: see the levels on page 2', 'henüz AGI değil: 2. sayfadaki düzeylere bak'), gold: frag('A truly intelligent agent should be able to do more than one thing.', 'Gerçekten zeki bir ajan birden çok iş yapabilmelidir.'),
  },
};
const MERGE_FIT = { data: [140, 10, 1], model: [140, 10, 1], foundation: [380, 16, 2], once: [388, 9.4, 1], notAgi: [608, 9.4, 1], gold: [860, 15, 2] };
const MERGE_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_MERGE, title: 'the merge view (page 23)',
  description: '`tasks` are two to four jobs: first each has its own pipeline (data, model, the job), then they merge into one foundation model that is adapted to every job (a chip each). `labels` are the words of the boxes (`data`, `model`), of the big box (`foundation`) and its chip (`once`), the tag `notAgi` (a link to the page of the levels: "not AGI yet") and the gold sentence. Three presses: the merge, the tag, the gold sentence.',
  properties: { tasks: { type: 'array', minItems: 2, maxItems: 4, default: D_MERGE.tasks, items: FRAGMENT }, labels: labelsSchema(D_MERGE.labels) },
};

// ---- around (page 24) ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_AROUND = {
  labels: { pioneers: frag('a few pioneers', 'birkaç öncü'), discipline: frag('an engineering discipline', 'bir mühendislik dalı'), core: frag('model code', 'model kodu') },
  areas: [frag('data collection', 'veri toplama'), frag('feature extraction', 'özellik çıkarma'), frag('configuration', 'yapılandırma'), frag('serving', 'sunum'), frag('monitoring', 'izleme'), frag('resource management', 'kaynak yönetimi')],
  chips: [frag('reliability', 'güvenilirlik'), frag('testing', 'sınama'), frag('operations', 'işletim'), frag('standard tools', 'standart araçlar')],
};
const AROUND_FIT = { pioneers: [220, 9.4, 1], discipline: [320, 9.4, 1], core: [190, 12, 1] };
const AROUND_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_AROUND, title: 'the around view (page 24)',
  description: 'The idea of Sculley et al. 2015, adapted: `labels.pioneers` become `labels.discipline` (two chips and an arrow on top); in a real machine-learning system the `core` (the model code) is a small box among six much bigger ones (`areas`); `chips` are the four green chips of what the engineering is. Three presses: the model code, the big boxes around it, the chips.',
  properties: {
    labels: labelsSchema(D_AROUND.labels),
    areas: { type: 'array', minItems: 6, maxItems: 6, default: D_AROUND.areas, items: FRAGMENT },
    chips: { type: 'array', minItems: 2, maxItems: 4, default: D_AROUND.chips, items: FRAGMENT },
  },
};

/** The params of the mode `chain`, merged into pipeline's schema (the registry carries the whole); the param key is `chain`. */
export const chainSchema = {
  type: 'object', additionalProperties: false, title: 'boxes and arrows that read as a chain (mode chain)',
  description: '`view` is `ring` (page 9: a chain, the sides of a debate, a status stamp, the recommendations of a neutral source; four presses), `vv` (page 12: the V diagram with its two links, transparency and the model card; three presses), `merge` (page 23: separate pipelines merge into one foundation model; three presses) or `around` (page 24: the model code is a small box among much bigger ones; three presses); each view has its own params (`ring`, `vv`, `merge`, `around`), all with defaults. Texts are fragments (`en`, `tr`); a text may hold `frac(NUM|DEN)`, `sqrt(BODY)` and `{A+}` (engine/widgets/formula.js). Positions are computed.',
  default: { view: 'ring', ring: D_RING, vv: D_VV, merge: D_MERGE, around: D_AROUND },
  properties: { view: { type: 'string', enum: [...VIEWS], default: 'ring', title: 'the picture' }, ring: RING_SCHEMA, vv: VV_SCHEMA, merge: MERGE_SCHEMA, around: AROUND_SCHEMA },
};
export const chainExamples = VIEWS.map((view) => ({ mode: 'chain', chain: { view } }));
/** The presses of a view. @param {any} P the params of pipeline (or of the mode) */
export const chainPressesOf = (P) => /** @type {Record<string, number>} */ (PRESSES)[(P?.chain ?? P)?.view] ?? PRESSES.ring;

// ---- the pure model -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The row of recommendation chips: each as wide as its longer text x 11.5 + 64, from x = 60, 16 apart. @param {readonly any[]} recs @returns {Array<{x: number, w: number}>} */
export function ringChips(recs) {
  let x = 60;
  return recs.map((r) => { const w = Math.round(longest(r) * 11.5 + 64), c = { x, w }; x += w + 16; return c; });
}
/** The numbers of a view, all computed. @param {any} P the params of pipeline (or of the mode) */
export function chainModel(P) {
  const C = P?.chain ?? P;
  const out = { presses: chainPressesOf(C) };
  if (C.view === 'ring') { const chips = ringChips(C.ring.recs), last = chips[chips.length - 1]; return { ...out, chips, rowEnd: last.x + last.w }; }
  return out;
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine): every text is there and parses and has its room (the chosen view only). Pure.
 * @param {any} P the params of pipeline @returns {Array<{path: string, detail: string}>}
 */
export function chainProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const C = P.chain ?? P;
  const need = (/** @type {any} */ f, /** @type {string} */ path, /** @type {string} */ what) => { if (!textOf(f)) out.push({ path: `${path}.en`, detail: `is empty: ${what} needs its text` }); fragFormulaProblems(f, path, out); };
  if (C.view === 'ring') {
    const R = C.ring;
    labelProblems(R.labels, '$.chain.ring.labels', out); fitLabels(R.labels, RING_FIT, '$.chain.ring.labels', out);
    R.nodes.forEach((/** @type {any} */ n, /** @type {number} */ i) => { need(n.label, `$.chain.ring.nodes[${i}].label`, 'a box'); fitProblem(n.label, 220, 15, `$.chain.ring.nodes[${i}].label`, 'the box label', out); });
    R.sides.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
      need(s.title, `$.chain.ring.sides[${i}].title`, 'a side'); fitProblem(s.title, 460, 17.5, `$.chain.ring.sides[${i}].title`, 'the title', out);
      need(s.text, `$.chain.ring.sides[${i}].text`, 'a side text'); fitProblem(s.text, 460, 10.5, `$.chain.ring.sides[${i}].text`, 'the text', out, 3);
    });
    R.recs.forEach((/** @type {any} */ r, /** @type {number} */ i) => need(r, `$.chain.ring.recs[${i}]`, 'a recommendation'));
    if (!out.length) { const m = chainModel(C); if (m.rowEnd > 1620) out.push({ path: '$.chain.ring.recs', detail: `stand in one row of ${m.rowEnd} px: the picture holds 1,620 (shorten a recommendation)` }); }
  } else if (C.view === 'vv') {
    const V = C.vv;
    labelProblems(V.labels, '$.chain.vv.labels', out); fitLabels(V.labels, VV_FIT, '$.chain.vv.labels', out);
    V.card.forEach((/** @type {any} */ r, /** @type {number} */ i) => { need(r, `$.chain.vv.card[${i}]`, 'a card row'); fitProblem(r, 340, 9.5, `$.chain.vv.card[${i}]`, 'the card row', out); });
  } else if (C.view === 'merge') {
    const M = C.merge;
    labelProblems(M.labels, '$.chain.merge.labels', out); fitLabels(M.labels, MERGE_FIT, '$.chain.merge.labels', out);
    M.tasks.forEach((/** @type {any} */ t, /** @type {number} */ i) => { need(t, `$.chain.merge.tasks[${i}]`, 'a job'); fitProblem(t, 150, 10, `$.chain.merge.tasks[${i}]`, 'the job name', out); });
  } else if (C.view === 'around') {
    const A = C.around;
    labelProblems(A.labels, '$.chain.around.labels', out); fitLabels(A.labels, AROUND_FIT, '$.chain.around.labels', out);
    A.areas.forEach((/** @type {any} */ a, /** @type {number} */ i) => { need(a, `$.chain.around.areas[${i}]`, 'a box'); fitProblem(a, 260, 13.5, `$.chain.around.areas[${i}]`, 'the box label', out, 2); });
    A.chips.forEach((/** @type {any} */ c, /** @type {number} */ i) => need(c, `$.chain.around.chips[${i}]`, 'a chip'));
    const w = A.chips.reduce((/** @type {number} */ n, /** @type {any} */ c) => n + longest(c) * 10 + 58, 0) + (A.chips.length - 1) * 10;
    if (w > 1100) out.push({ path: '$.chain.around.chips', detail: `need ${w} px in one row and have 1,100 (shorten a chip)` });
  }
  return out;
}
