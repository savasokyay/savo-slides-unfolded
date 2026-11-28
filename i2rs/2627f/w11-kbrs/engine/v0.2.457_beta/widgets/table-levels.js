// @ts-check
// WP-108 (D-198, D-199; the I2AI closing deck, AIMA chapters 28 and 29; previews prototypes/i2ai-ch28-29/levels.js and more.js `fmeaB`, binding order binding-proposal.md section 15): the mode `levels` of table-highlight. Levels, tiers and tables made of cards and cells, in three views:
//   ladder (page 2 "Acting smart or being smart?", three presses)  1 two cards, weak AI and strong AI; 2 the meaning of "strong" shifts (human-level, general AI); 3 one ladder of five levels with two lanes, a narrow one that reaches the top and a general one that reaches the first step, each with an example; 4 the gold sentence
//   tiers  (page 18 "Rules for a shared resource", three presses)  1 a pyramid of four risk tiers with the rule and an example of each, the dates of the Act (a chip each, placed by the texts' lengths) and the source line; 2 the principles that sit under the rules (three chips); 3 the national strategy chip
//   fmea   (page 15 "Safe by design", three presses)               a failure modes and effects table of a toy car: 1 the components and how each fails, 2 what follows, 3 what helps (green); the term chip names the method (FMEA is expanded, D-178)
// SCHEMA FIRST: schema, step counts (three each), rules (`levelsProblems`, texts and the room they have), the pure model (`dateChips`: where the date chips of the tiers stand; `tierLabelOk`) and examples; the pictures are drawn by levels-draw.js. Texts are fragments (`en`, `tr`); positions are computed from
// the LONGER text of the two languages (so a picture is the same in both and nothing depends on the language on screen). Tests: tests/js/i2ai15-levels.test.mjs.
// By hand, tiers: an example chip is as wide as its longer text x 11.5 + 40 (22 px text), a date chip as wide as its longer text x 9.4 + 38 (19 px text, about 8.6 px a character, 32 px of padding and a little air), 10 px between neighbours. The text column starts at x = 760. Row 0 (the first tier): the example "social scoring" (the Turkish
// "toplumsal puanlama" is 18 characters) is 18 x 11.5 + 40 = 247 wide, so its date chips start at 760 + 247 + 10 = 1017: "non-consensual sexual deepfakes" (31 characters) 31 x 9.4 + 38 = 329 wide, then 1017 + 329 + 10 = 1356 for "child abuse material" (the Turkish is 25): 273 wide, the row ends at 1629 of 1680.
import { frag, FRAGMENT, labelsSchema, textOf, longest, labelProblems, fitLabels, fitProblem, fragFormulaProblems } from './i2ai15-common.js';

/** The press count of every view. */
export const PRESSES = Object.freeze({ ladder: 3, tiers: 3, fmea: 3 });
export const VIEWS = Object.freeze(Object.keys(PRESSES));

// ---- ladder (page 2) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_LADDER = {
  levels: [frag('Emerging', 'Başlangıç'), frag('Competent', 'Yetkin'), frag('Expert', 'Uzman'), frag('Exceptional', 'Olağanüstü'), frag('Superhuman', 'İnsanüstü')],
  cards: {
    weak: { title: frag('Weak AI', 'Zayıf yapay zekâ'), text: frag('machines act as if they were intelligent', 'makineler zekiymiş gibi davranır') },
    strong: { title: frag('Strong AI', 'Güçlü yapay zekâ'), text: frag('machines that act so are actually thinking', 'öyle davranan makineler gerçekten düşünür') },
  },
  shift: frag('over time it came to mean: human-level AI, general AI (AGI: artificial general intelligence)', 'zamanla anlamı kaydı: insan düzeyi yapay zekâ, genel yapay zekâ (AGI: artificial general intelligence)'),
  lanes: [
    { name: frag('Narrow', 'Dar'), reached: 5, example: frag('a chess or Go program', 'bir satranç ya da Go programı') },
    { name: frag('General', 'Genel'), reached: 1, example: frag("today's chat models", 'bugünün sohbet modelleri') },
  ],
  gold: frag('Most AI work is about intelligent behaviour; whether a machine is conscious is a separate question.', 'Yapay zekâ işinin çoğu zeki davranışla ilgilidir; makinenin bilinçli olup olmadığı ayrı bir sorudur.'),
};
const CARD = { type: 'object', required: ['title', 'text'], additionalProperties: false, properties: { title: FRAGMENT, text: FRAGMENT } };
const LADDER_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_LADDER, title: 'the ladder view (page 2)',
  description: '`levels` are the five steps of the ladder, lowest first (the framework of Morris et al., in our own drawing; step 4 is "Exceptional" in version 5 of the paper); `cards` are the two cards of the first press (`weak`, `strong`, each a `title` and a `text`); `shift` is the chip of the second press (what "strong" came to mean); `lanes` are exactly two lanes (a `name`, `reached`: how many steps are filled, 0 to 5, and an `example` system as a chip). Press 3 draws the two lanes, press 4 the gold sentence (`gold`). Three presses after the first state.',
  properties: {
    levels: { type: 'array', minItems: 5, maxItems: 5, default: D_LADDER.levels, items: FRAGMENT },
    cards: { type: 'object', additionalProperties: false, default: D_LADDER.cards, properties: { weak: CARD, strong: CARD } },
    shift: { ...FRAGMENT, default: D_LADDER.shift },
    lanes: { type: 'array', minItems: 2, maxItems: 2, default: D_LADDER.lanes, items: { type: 'object', required: ['name', 'reached', 'example'], additionalProperties: false, properties: { name: FRAGMENT, reached: { type: 'integer', minimum: 0, maximum: 5 }, example: FRAGMENT } } },
    gold: { ...FRAGMENT, default: D_LADDER.gold },
  },
};

// ---- tiers (page 18) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_TIERS = {
  tiers: [
    { name: frag('Unacceptable risk', 'Kabul edilemez risk'), rule: frag('banned', 'yasak'), example: frag('social scoring', 'toplumsal puanlama') },
    { name: frag('High risk', 'Yüksek risk'), rule: frag('obligations', 'yükümlülükler'), example: frag('hiring tools', 'işe alım araçları') },
    { name: frag('Limited risk', 'Sınırlı risk'), rule: frag('transparency', 'şeffaflık'), example: frag('a chatbot says it is a machine', 'sohbet botu makine olduğunu söyler') },
    { name: frag('Minimal risk', 'Asgari risk'), rule: frag('no extra rule', 'ek kural yok'), example: frag('a spam filter', 'istenmeyen posta süzgeci') },
  ],
  labels: {
    ostrom: frag('Ostrom (1990): eight design principles for a shared resource', 'Ostrom (1990): ortak bir kaynak için sekiz tasarım ilkesi'), general: frag('general application since 2 Aug 2026', "genel uygulama 2 Ağustos 2026'dan beri"), omnibus: frag('Omnibus 2026/1744', 'Omnibus 2026/1744'),
    summary: frag("the Commission's summary of the Act", "Komisyon'un yasa özeti"), principles: frag('principles that sit under the rules', 'kuralların altındaki ilkeler'), turkey: frag('Türkiye: AI Action Plan 2026–2030 (Circular 2026/9)', 'Türkiye: Yapay Zekâ Eylem Planı 2026–2030 (Genelge 2026/9)'),
  },
  dates: {
    since: frag('since 2 Feb 2025', "2 Şubat 2025'ten"), newBans: frag('2 Dec 2026: new bans', '2 Aralık 2026: yeni yasaklar'), deepfakes: frag('non-consensual sexual deepfakes', 'rızasız cinsel deepfake içerik'), childAbuse: frag('child abuse material', 'çocuk istismarı materyali'),
    annex3: frag('Annex III: 2 Dec 2027', 'Ek III: 2 Aralık 2027'), annex1: frag('Annex I: 2 Aug 2028', 'Ek I: 2 Ağustos 2028'), marking: frag('Art. 50(2) marking: 2 Dec 2026', 'Madde 50(2) işaretleme: 2 Aralık 2026'),
  },
  bands: [frag('OECD (2019, 2024)', 'OECD (2019, 2024)'), frag('UNESCO (2021)', 'UNESCO (2021)'), frag('Council of Europe (2024)', 'Avrupa Konseyi (2024)')],
};
const TIERS_FIT = { ostrom: [702, 9.4, 1], general: [462, 9.4, 1], omnibus: [204, 9.4, 1], summary: [600, 9, 1], principles: [600, 9, 1], turkey: [702, 9.4, 1] };
const TIERS_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_TIERS, title: 'the tiers view (page 18)',
  description: '`tiers` are exactly four risk tiers of a regulation, highest first (a `name`, the `rule` and an `example`); a pyramid with a band each. `labels` are the chips on top (a source of the principles, the date of general application, the amendment), the source line under the pyramid (`summary`: the picture is the Commission\'s own summary), the caption of the principles (`principles`) and the national strategy chip (`turkey`). `dates` are the date chips of the tiers (each placed beside its tier, the position computed from the texts\' lengths): the first prohibitions, the new bans, the two kinds they ban, the moved dates of the high-risk rules (Annex III and Annex I) and the marking of generated content. `bands` are three chips of the principles under the rules. Three presses: the pyramid with its dates, the principles, the national strategy.',
  properties: {
    tiers: { type: 'array', minItems: 4, maxItems: 4, default: D_TIERS.tiers, items: { type: 'object', required: ['name', 'rule', 'example'], additionalProperties: false, properties: { name: FRAGMENT, rule: FRAGMENT, example: FRAGMENT } } },
    labels: labelsSchema(D_TIERS.labels),
    dates: labelsSchema(D_TIERS.dates),
    bands: { type: 'array', minItems: 3, maxItems: 3, default: D_TIERS.bands, items: FRAGMENT },
  },
};

// ---- fmea (page 15) -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_FMEA = {
  labels: { component: frag('component', 'bileşen'), how: frag('how it fails', 'nasıl bozulur'), effect: frag('what follows', 'sonuç'), helps: frag('what helps', 'ne yardım eder'), intro: frag('failure modes and effects analysis (FMEA): think of every way each component can fail', 'hata kipleri ve etkileri analizi (FMEA): her bileşenin her bozulma biçimini düşün') },
  rows: [
    { part: frag('sensor', 'algılayıcı'), fails: frag('misses the pedestrian', 'yayayı kaçırır'), effect: frag('no decision to brake', 'frenleme kararı yok'), helps: frag('redundant sensors', 'yedekli algılayıcılar') },
    { part: frag('perception', 'algı'), fails: frag('classifies the pedestrian as an object', 'yayayı nesne sanır'), effect: frag('wrong prediction of movement', 'hareket tahmini yanlış'), helps: frag('tests on rare cases', 'seyrek durumlarda sınama') },
    { part: frag('planner', 'planlayıcı'), fails: frag('chooses the wrong action', 'yanlış eylemi seçer'), effect: frag('the car does not stop', 'araç durmaz'), helps: frag('an independent safety monitor', 'bağımsız bir güvenlik izleyicisi') },
    { part: frag('brakes', 'fren'), fails: frag('do not act', 'çalışmaz'), effect: frag('collision', 'çarpışma'), helps: frag('a second brake path, monitoring', 'ikinci fren yolu, izleme') },
  ],
};
/** The columns of the table: x, width (design px) and the room a cell text has (the width less 8 px between columns and 20 px of padding). */
export const FMEA_COLS = Object.freeze([{ x: 40, w: 310 }, { x: 360, w: 430 }, { x: 800, w: 430 }, { x: 1240, w: 400 }]);
const FMEA_FIT = { component: [282, 11, 1], how: [402, 11, 1], effect: [402, 11, 1], helps: [372, 11, 1], intro: [1030, 9.4, 1] };
const FMEA_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_FMEA, title: 'the fmea view (page 15)',
  description: '`labels` are the four column heads (`component`, `how`, `effect`, `helps`) and the chip that names the method (`intro`: failure modes and effects analysis, FMEA is expanded); `rows` are exactly four rows of a toy (plainly invented, no label, D-129): a component (`part`), how it fails (`fails`), what follows (`effect`) and what helps (`helps`, a green cell). Three presses: the components and how each fails, what follows, what helps.',
  properties: {
    labels: labelsSchema(D_FMEA.labels),
    rows: { type: 'array', minItems: 4, maxItems: 4, default: D_FMEA.rows, items: { type: 'object', required: ['part', 'fails', 'effect', 'helps'], additionalProperties: false, properties: { part: FRAGMENT, fails: FRAGMENT, effect: FRAGMENT, helps: FRAGMENT } } },
  },
};

/** The params of the mode `levels`, merged into table-highlight's schema (the registry carries the whole); the param key is `levels`. */
export const levelsSchema = {
  type: 'object', additionalProperties: false, title: 'levels, tiers and tables (mode levels)',
  description: '`view` is `ladder` (page 2: two cards, the shift of a meaning, one ladder of five levels with two lanes; three presses), `tiers` (page 18: a pyramid of four risk tiers with dates, the principles under the rules, the national strategy; three presses) or `fmea` (page 15: a failure modes and effects table; three presses); each view has its own params (`ladder`, `tiers`, `fmea`), all with defaults. Texts are fragments (`en`, `tr`); a text may hold `frac(NUM|DEN)`, `sqrt(BODY)` and `{A+}` (engine/widgets/formula.js). Positions are computed from the longer text of the two languages.',
  default: { view: 'ladder', ladder: D_LADDER, tiers: D_TIERS, fmea: D_FMEA },
  properties: { view: { type: 'string', enum: [...VIEWS], default: 'ladder', title: 'the picture' }, ladder: LADDER_SCHEMA, tiers: TIERS_SCHEMA, fmea: FMEA_SCHEMA },
};
export const levelsExamples = VIEWS.map((view) => ({ mode: 'levels', levels: { view } }));
/** The presses of a view. @param {any} P the params of table-highlight (or of the mode) */
export const levelsPressesOf = (P) => /** @type {Record<string, number>} */ (PRESSES)[(P?.levels ?? P)?.view] ?? PRESSES.ladder;

// ---- the pure model -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The text column of the tiers and the room under it. */
export const TIER = Object.freeze({ x0: 760, rowTop: 110, rowPitch: 84, line1: 6, line2: 44, edge: 1670, labelRoom: 340 });
/** The width of an example chip: the longer text x 11.5 + 40. @param {any} f */
export const exampleWidth = (f) => Math.round(longest(f) * 11.5 + 40);
/** The width of a date chip: the longer text x 9.4 + 38. @param {any} f */
export const dateWidth = (f) => Math.round(longest(f) * 9.4 + 38);
/**
 * Where the date chips of the tiers stand: `[key, x, y, width, kind]`, each beside its tier (line 1 beside the label, line 2 beside the example chip), the positions from the texts' lengths.
 * @param {any} T the params of the tiers view @returns {Array<{key: string, x: number, y: number, w: number, kind: string, delay: number}>}
 */
export function dateChips(T) {
  const D = T.dates, rowY = (/** @type {number} */ i) => TIER.rowTop + i * TIER.rowPitch, out = [];
  const put = (/** @type {string} */ key, /** @type {number} */ x, /** @type {number} */ y, /** @type {string} */ kind, /** @type {number} */ delay) => { const w = dateWidth(D[key]); out.push({ key, x, y, w, kind, delay }); return x + w + 10; };
  const x0 = put('since', 1110, rowY(0) + TIER.line1, 'key', 300);
  put('newBans', x0, rowY(0) + TIER.line1, 'key', 380);
  const x1 = put('deepfakes', TIER.x0 + exampleWidth(T.tiers[0].example) + 10, rowY(0) + TIER.line2, 'limit', 440);
  put('childAbuse', x1, rowY(0) + TIER.line2, 'limit', 500);
  const x2 = put('annex3', TIER.x0 + exampleWidth(T.tiers[1].example) + 10, rowY(1) + TIER.line2, 'key', 460);
  put('annex1', x2, rowY(1) + TIER.line2, 'key', 560);
  put('marking', 1130, rowY(2) + TIER.line1, 'key', 620);
  return out;
}
/** The numbers of a view, all computed. @param {any} P the params of table-highlight (or of the mode) */
export function levelsModel(P) {
  const L = P?.levels ?? P;
  const out = { presses: levelsPressesOf(L) };
  if (L.view === 'tiers') { const chips = dateChips(L.tiers); return { ...out, chips, rowEnd: Math.max(...chips.map((c) => c.x + c.w)) }; }
  return out;
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine): every text is there and parses and has its room (the chosen view only). Pure.
 * @param {any} P the params of table-highlight @returns {Array<{path: string, detail: string}>}
 */
export function levelsProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const L = P.levels ?? P;
  const need = (/** @type {any} */ f, /** @type {string} */ path, /** @type {string} */ what) => { if (!textOf(f)) out.push({ path: `${path}.en`, detail: `is empty: ${what} needs its text` }); fragFormulaProblems(f, path, out); };
  if (L.view === 'ladder') {
    const D = L.ladder;
    L.ladder.levels.forEach((/** @type {any} */ f, /** @type {number} */ i) => { need(f, `$.levels.ladder.levels[${i}]`, 'a level'); fitProblem(f, 220, 9.2, `$.levels.ladder.levels[${i}]`, 'the level name', out); });
    for (const key of ['weak', 'strong']) {
      need(D.cards[key].title, `$.levels.ladder.cards.${key}.title`, 'a card title'); fitProblem(D.cards[key].title, 660, 17.5, `$.levels.ladder.cards.${key}.title`, 'the card title', out);
      need(D.cards[key].text, `$.levels.ladder.cards.${key}.text`, 'a card text'); fitProblem(D.cards[key].text, 660, 11, `$.levels.ladder.cards.${key}.text`, 'the card text', out, 3);
    }
    need(D.shift, '$.levels.ladder.shift', 'the shift'); fitProblem(D.shift, 664, 10, '$.levels.ladder.shift', 'the shift text', out, 3);
    D.lanes.forEach((/** @type {any} */ l, /** @type {number} */ i) => { need(l.name, `$.levels.ladder.lanes[${i}].name`, 'a lane name'); fitProblem(l.name, 240, 17, `$.levels.ladder.lanes[${i}].name`, 'the lane name', out); need(l.example, `$.levels.ladder.lanes[${i}].example`, 'an example'); fitProblem(l.example, i === 0 ? 348 : 268, 9.4, `$.levels.ladder.lanes[${i}].example`, 'the example chip', out); });
    need(D.gold, '$.levels.ladder.gold', 'the gold sentence'); fitProblem(D.gold, 1560, 15, '$.levels.ladder.gold', 'the gold sentence', out);
  } else if (L.view === 'tiers') {
    const T = L.tiers;
    labelProblems(T.labels, '$.levels.tiers.labels', out); fitLabels(T.labels, TIERS_FIT, '$.levels.tiers.labels', out);
    labelProblems(T.dates, '$.levels.tiers.dates', out);
    T.tiers.forEach((/** @type {any} */ t, /** @type {number} */ i) => {
      for (const key of ['name', 'rule', 'example']) need(t[key], `$.levels.tiers.tiers[${i}].${key}`, 'a tier text');
      const labelChars = longest(t.name) + 2 + longest(t.rule);
      if (labelChars * 12.5 > TIER.labelRoom) out.push({ path: `$.levels.tiers.tiers[${i}]`, detail: `has a label (name: rule) of ${labelChars} characters: at about 12.5 px a character it needs ${Math.round(labelChars * 12.5)} px and the date chips start ${TIER.labelRoom} px from the text column` });
      fitProblem(t.example, 560, 11.5, `$.levels.tiers.tiers[${i}].example`, 'the example chip', out);
    });
    T.bands.forEach((/** @type {any} */ b, /** @type {number} */ i) => { need(b, `$.levels.tiers.bands[${i}]`, 'a band chip'); fitProblem(b, 422, 9.4, `$.levels.tiers.bands[${i}]`, 'the band chip', out); });
    if (!out.length) { const m = levelsModel(L); if (m.rowEnd > TIER.edge) out.push({ path: '$.levels.tiers.dates', detail: `reach ${m.rowEnd} px to the right: the picture holds ${TIER.edge} (10 px air at the edge; shorten a date chip)` }); }
  } else if (L.view === 'fmea') {
    const F = L.fmea;
    labelProblems(F.labels, '$.levels.fmea.labels', out); fitLabels(F.labels, FMEA_FIT, '$.levels.fmea.labels', out);
    F.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => ['part', 'fails', 'effect', 'helps'].forEach((key, c) => { need(r[key], `$.levels.fmea.rows[${i}].${key}`, 'a cell'); fitProblem(r[key], FMEA_COLS[c].w - 28, 10, `$.levels.fmea.rows[${i}].${key}`, 'the cell text', out, 2); }));
  }
  return out;
}
