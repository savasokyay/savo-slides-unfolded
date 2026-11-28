// @ts-check
// WP-108 (D-198, D-199; the I2AI closing deck, AIMA chapters 28 and 29; previews prototypes/i2ai-ch28-29/series.js, bench.js, midas.js and more.js, binding order binding-proposal.md section 15): the mode `series` of chart-draw. Numbers drawn as bars, columns and curves, one view per page,
// every number a param with its source in the text and every shape that is not a source's number marked schematic:
//   bars     (page 8 "Principles are not enough", three presses)  how often each principle is cited by AI ethics guidelines (bars), then "vague, hard to measure" (red, dashed), then a green practice beside each principle
//   groups   (page 13 "Tasks, not jobs", four presses)             three sections of two bars each (two lenses on the same economy, exposure to language models, a measured effect), the green remedies in the fourth press
//   log      (page 21 "Data, compute, hardware", three presses)    training compute on a log axis: two slopes (a doubling every 20 months, then every 6), tiles with the sources' growth figures, the scaling laws as a straight line on a log-log plot, quality over quantity
//   energy   (page 21b "The energy bill", three presses)           the electricity of all data centres worldwide (two columns, the ratio computed), the energy of 1,000 inferences of three jobs on a log axis (the ratio computed), the green remedies
//   climb    (page 5 "From imitation to benchmarks", four presses)  benchmark scores climb toward the human line and saturate (only the marked values are sources', the curve shapes are schematic and the picture says so), a newer benchmark saturates within months, contamination
//   diverge  (page 16 "Be careful what you wish for", three presses) the score we wrote rises, the progress toward what we meant stays flat; the gap; the green remedies and the "What do we want?" card
//   curve    (page 19 "When human-level AI?", four presses)         cumulative probability curves of a survey, schematic through the two reported points of each (a logistic through the 50 % point and the 10 % point), the earlier surveys as marks on the 50 % line
// SCHEMA FIRST: schema, step counts, rules (`seriesProblems`: the texts and the room they have, the numbers inside the ranges the picture draws), the pure model (`seriesModel`: the ratios, the doublings, the logistic scale, the bar lengths) and examples; the pictures are drawn by series-draw.js.
// Texts are fragments (`en`, `tr`); a placeholder `{n}` (or `{m}`, `{x}`) inside a text is filled with the number the mode computes (a number is never typed twice). Tests: tests/js/i2ai15-series.test.mjs.
// By hand, the models: curve: the logistic with its 50 % point at m and its 10 % point at y10 has the scale s = (m - y10) / ln 9, because 1 / (1 + e^((m - y10) / s)) = 0.1 needs e^((m - y10) / s) = 9; HLMI (2027, 2047): s = 20 / 2.1972 = 9.103. log: 60 months at one doubling per
// 20 months are 3 doublings, 60 months at one per 6 months are 10: 13 steps of the axis. energy: 945 / 415 = 2.277 (about 2.3 times) and 1.35 / 0.042 = 32.1 (about 32 times).
import { frag, FRAGMENT, fragSchema, labelsSchema, textOf, longest, labelProblems, fitLabels, fitProblem, fragFormulaProblems } from './i2ai15-common.js';

/** The press count of every view. */
export const PRESSES = Object.freeze({ bars: 3, groups: 4, log: 3, energy: 3, climb: 4, diverge: 3, curve: 4 });
export const VIEWS = Object.freeze(Object.keys(PRESSES));
/** The remedies of a page (D-181): three green chips (the schema has exactly three: the picture holds that many). */
const FIX_SCHEMA = (/** @type {any[]} */ d) => ({ type: 'array', minItems: 3, maxItems: 3, default: d, items: FRAGMENT });

// ---- bars (page 8) ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_BARS = {
  of: 84,
  labels: {
    header: frag('guidelines that cite the principle (of {n} documents)', 'ilkeyi anan kılavuz sayısı ({n} belgeden)'),
    vague: frag('The principles are vague, hard to measure, and fit any software.', 'İlkeler belirsiz, ölçülmesi güç ve her yazılıma uyar.'),
    source: frag('Jobin et al. 2019 (arXiv version): {n} guidelines', 'Jobin vd. 2019 (arXiv sürümü): {n} kılavuz'),
  },
  items: [
    { name: frag('transparency', 'şeffaflık'), count: 73, practice: frag('model cards and datasheets', 'model kartları ve veri kâğıtları') },
    { name: frag('justice and fairness', 'adalet'), count: 68, practice: frag('audits group by group', 'grup grup denetim') },
    { name: frag('non-maleficence', 'zarar vermeme'), count: 60, practice: frag('verification and validation (page 12)', 'doğrulama ve geçerleme (12. sayfa)') },
    { name: frag('responsibility', 'sorumluluk'), count: 60, practice: frag('say who does what, and when', 'kimin neyi ne zaman yapacağını yaz') },
    { name: frag('privacy', 'mahremiyet'), count: 47, practice: frag('collect less data', 'daha az veri topla') },
  ],
};
const BARS_FIT = { header: [880, 10, 1], vague: [840, 12.5, 2], source: [640, 9.5, 1] };
const BARS_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_BARS, title: 'the bars view (page 8)',
  description: '`of` is the number of documents the counts are out of (the bars are `count` / `of` of the full length); `items` are two to five principles (`name`, `count` of the documents that cite it, `practice` a green chip beside the bar in press 3); `labels.header` and `labels.source` may hold `{n}`, filled with `of`. Three presses: the bars, the red dashed panel "vague, hard to measure", the practices.',
  properties: {
    of: { type: 'integer', minimum: 1, maximum: 9999, default: 84 },
    labels: labelsSchema(D_BARS.labels),
    items: { type: 'array', minItems: 2, maxItems: 5, default: D_BARS.items, items: { type: 'object', required: ['name', 'count', 'practice'], additionalProperties: false, properties: { name: FRAGMENT, count: { type: 'integer', minimum: 0, maximum: 9999 }, practice: FRAGMENT } } },
  },
};

// ---- groups (page 13) ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** @param {string} en @param {string} tr @param {number} value @param {string} [kind] @param {string} [prefix] */
const row = (en, tr, value, kind = '', prefix = '') => ({ label: frag(en, tr), value, kind, prefix });
const D_GROUPS = {
  sections: [
    { head: frag('Two lenses on the same economy', 'Aynı ekonomiye iki mercek'), rows: [row('occupations: share of US employment at high risk', 'meslekler: ABD istihdamının yüksek riskli payı', 0.47), row('tasks: average over 21 OECD countries', 'görevler: 21 OECD ülkesinin ortalaması', 0.09)], caption: frag('Frey and Osborne 2017: 702 US occupations · Arntz et al. 2016 (abstract only)', 'Frey ve Osborne 2017: 702 ABD mesleği · Arntz vd. 2016 (yalnız özet)') },
    { head: frag('Generative AI reaches white-collar work too: tasks exposed to language models', 'Üretken yapay zekâ beyaz yakayı da etkiliyor: dil modellerine açık görevler'), rows: [row('workers with at least 10% of tasks exposed', "görevlerinin en az %10'u açık olan çalışanlar", 0.8), row('workers with at least 50% of tasks exposed', "görevlerinin en az %50'si açık olan çalışanlar", 0.19)], caption: frag('Eloundou et al. (arXiv 2023): US workers, exposure, not impact', 'Eloundou vd. (arXiv 2023): ABD, maruz kalma, etki değil') },
    { head: frag('A measured effect: an AI assistant in a call centre', 'Ölçülmüş bir etki: çağrı merkezinde yapay zekâ yardımcısı'), rows: [row('cases resolved per hour: all agents', 'saatte çözülen vaka: tüm çalışanlar', 0.15, 'pos', '+'), row('cases resolved per hour: new agents (NBER 2023)', 'saatte çözülen vaka: yeni çalışanlar (NBER 2023)', 0.34, 'pos', '+')], caption: frag('Brynjolfsson, Li and Raymond, QJE 2025: 5,172 agents', 'Brynjolfsson, Li ve Raymond, QJE 2025: 5.172 çalışan') },
  ],
  fix: [frag('reskilling', 'yeniden beceri kazandırma'), frag('redesigning the tasks', 'görevlerin yeniden tasarımı'), frag('social policy', 'sosyal politika')],
};
const ROW_SCHEMA = { type: 'object', required: ['label', 'value'], additionalProperties: false, properties: { label: FRAGMENT, value: { type: 'number', minimum: 0, maximum: 1 }, kind: { type: 'string', enum: ['', 'pos'], default: '' }, prefix: { type: 'string', enum: ['', '+'], default: '' } } };
const GROUPS_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_GROUPS, title: 'the groups view (page 13)',
  description: '`sections` are three sections, each a `head`, two bar rows (`label`, `value` as a share 0 to 1: the bar is that share of the full length and the text is the percentage; `kind` `pos` colours a measured gain green; `prefix` `+` writes a plus) and a `caption` (the source); one section comes in per press (three presses) and the three green remedies (`fix`) in the fourth.',
  properties: {
    sections: { type: 'array', minItems: 3, maxItems: 3, default: D_GROUPS.sections, items: { type: 'object', required: ['head', 'rows', 'caption'], additionalProperties: false, properties: { head: FRAGMENT, rows: { type: 'array', minItems: 2, maxItems: 2, items: ROW_SCHEMA }, caption: FRAGMENT } } },
    fix: FIX_SCHEMA(D_GROUPS.fix),
  },
};

// ---- log (page 21) ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_LOG = {
  phases: { months: 60, doubling: [20, 6] },
  mats: [frag('data', 'veri'), frag('storage', 'depolama'), frag('compute', 'hesaplama'), frag('software', 'yazılım'), frag('skilled people', 'yetişmiş insan')],
  labels: {
    axisY: frag('training compute (log scale: each step up is a doubling)', 'eğitim hesaplaması (log ölçek: her basamak bir iki katına çıkış)'), axisX: frag('time (spans not to scale)', 'zaman (süreler ölçekli değil)'),
    slow: frag('×2 every ~{m} months', 'her ~{m} ayda ×2'), slowNote: frag('before deep learning', 'derin öğrenme öncesi'), fast: frag('×2 every ~{m} months', 'her ~{m} ayda ×2'), fastNote: frag('deep-learning era (Sevilla et al. 2022)', 'derin öğrenme dönemi (Sevilla vd. 2022)'),
    scaling: frag('loss falls predictably with compute, data and parameters', 'kayıp, ölçekle öngörülebilir biçimde düşer'), scalingSource: frag('Kaplan et al. 2020; Hoffmann et al. 2022 (both axes logarithmic)', 'Kaplan vd. 2020; Hoffmann vd. 2022 (log-log)'),
    quality: frag('quality over quantity', 'nicelikten çok kalite'), gpu: frag('GPU (graphics processing unit)', 'GPU (graphics processing unit)'), tpu: frag('TPU (tensor processing unit)', 'TPU (tensor processing unit)'),
  },
  tiles: [
    frag('Epoch AI 2024: training compute grows 4–5 times a year', 'Epoch AI 2024: eğitim hesaplaması yılda 4–5 kat artıyor'), frag('AI Index 2025: training compute doubles every 5 months', 'AI Index 2025: eğitim hesaplaması her 5 ayda iki katına çıkıyor'),
    frag('language-model training datasets double every 8 months', 'dil modeli eğitim veri kümeleri her 8 ayda iki katına çıkıyor'), frag('the cost of a GPT-3.5-level answer fell 280 times in 2022–2024', "GPT-3.5 düzeyinde bir yanıtın maliyeti 2022–2024'te 280 kat düştü"),
  ],
};
const LOG_FIT = { axisY: [690, 9.5, 1], axisX: [700, 9.5, 1], slow: [420, 11, 1], slowNote: [420, 9.5, 1], fast: [420, 11, 1], fastNote: [440, 9.5, 1], scaling: [570, 10, 1], scalingSource: [570, 8.8, 1], quality: [300, 10, 1], gpu: [440, 10, 1], tpu: [440, 10, 1] };
const LOG_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_LOG, title: 'the log view (page 21)',
  description: '`phases`: the training-compute story in two stretches of `months` each, with a doubling time in months for each (`doubling`: before and after deep learning); the axis counts the doublings (months / doubling time, a whole number each, twenty steps at most) and `{m}` in `labels.slow` and `labels.fast` is the doubling time. `mats` are the five ingredients (chips on top); `tiles` are four growth figures of the sources (a panel each, press 1); `labels` are the other texts (the scaling laws in press 2, the closing chips in press 3). The slopes are the sources\' own, the spans are not to scale (the picture says so).',
  properties: {
    phases: { type: 'object', additionalProperties: false, default: D_LOG.phases, properties: { months: { type: 'integer', minimum: 1, maximum: 600, default: 60 }, doubling: { type: 'array', minItems: 2, maxItems: 2, default: [20, 6], items: { type: 'integer', minimum: 1, maximum: 120 } } } },
    mats: { type: 'array', minItems: 3, maxItems: 5, default: D_LOG.mats, items: FRAGMENT },
    labels: labelsSchema(D_LOG.labels),
    tiles: { type: 'array', minItems: 2, maxItems: 4, default: D_LOG.tiles, items: FRAGMENT },
  },
};

// ---- energy (page 21b) --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_ENERGY = {
  columns: [{ label: frag('2024', '2024'), twh: 415, approx: false }, { label: frag('2030, base case', '2030, temel senaryo'), twh: 945, approx: true }],
  rows: [{ label: frag('image generation', 'görüntü üretimi'), kwh: 1.35 }, { label: frag('text generation', 'metin üretimi'), kwh: 0.042 }, { label: frag('text classification', 'metin sınıflandırma'), kwh: 0.0023 }],
  labels: {
    heading: frag('electricity used by all data centres worldwide (IEA 2025)', 'dünyadaki tüm veri merkezlerinin elektrik tüketimi (IEA 2025)'), share: frag("1.5% of the world's electricity in 2024", "2024'te dünya elektriğinin %1,5'i"),
    ratio: frag('about {x} times in six years', 'altı yılda yaklaşık {x} kat'), driver: frag('IEA: AI is the most important driver of this growth', 'IEA: bu büyümenin en önemli sürücüsü yapay zekâ'),
    axis: frag('kWh per 1,000 inferences (median; open models, one hardware setup)', '1.000 çıkarım için kWh (medyan; açık modeller, tek donanım)'), times: frag('image generation: {x} times text generation', 'görüntü üretimi: metin üretiminin {x} katı'),
    uncertain: frag('measurement methods differ; the uncertainty is large', 'ölçüm yöntemleri farklı; belirsizlik büyük'),
  },
  fix: [frag('efficiency', 'verimlilik'), frag('smaller models', 'daha küçük modeller'), frag('measuring and reporting', 'ölçüm ve raporlama')],
};
const ENERGY_FIT = { heading: [520, 10, 2], share: [488, 10, 1], ratio: [268, 9.4, 1], driver: [300, 10, 3], axis: [640, 9.5, 1], times: [608, 10, 1], uncertain: [688, 10, 1] };
/** The log axis of the energy view: from 10^-3 to 10 kWh (four decades). */
export const KWH_AXIS = Object.freeze({ lo: -3, hi: 1 });
const ENERGY_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_ENERGY, title: 'the energy view (page 21b)',
  description: '`columns` are two columns of the electricity of all data centres (a `label`, `twh`, and `approx` writes "≈" before the number; the second is the bigger); `rows` are two to four jobs with the energy of 1,000 inferences in `kwh` (biggest first, each between 0.001 and 10 on a logarithmic axis). `{x}` in `labels.ratio` is the ratio of the two columns, in `labels.times` the ratio of the first two jobs, both computed. Three presses: the columns, the log bars, the green remedies (`fix`).',
  properties: {
    columns: { type: 'array', minItems: 2, maxItems: 2, default: D_ENERGY.columns, items: { type: 'object', required: ['label', 'twh'], additionalProperties: false, properties: { label: FRAGMENT, twh: { type: 'number', minimum: 1, maximum: 100000 }, approx: { type: 'boolean', default: false } } } },
    rows: { type: 'array', minItems: 2, maxItems: 4, default: D_ENERGY.rows, items: { type: 'object', required: ['label', 'kwh'], additionalProperties: false, properties: { label: FRAGMENT, kwh: { type: 'number', minimum: 0.001, maximum: 10 } } } },
    labels: labelsSchema(D_ENERGY.labels),
    fix: FIX_SCHEMA(D_ENERGY.fix),
  },
};

// ---- climb (page 5) -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_CLIMB = {
  range: [2019, 2026],
  human: 0.86,
  curves: [
    { t0: 2021, v0: 0.288, t1: 2025, v1: 0.93, k: 2.2, tone: 'emph', dot: 'start', label: frag('HumanEval: 28.8%', 'HumanEval: %28,8') },
    { t0: 2020.2, v0: 0.3, t1: 2024.7, v1: 0.92, k: 2.6, tone: 'ink', dot: 'end', label: frag('MMLU: above 90%', "MMLU: %90'ın üstü") },
  ],
  newer: { t0: 2025.1, v0: 0.1, t1: 2025.55, v1: 0.88, k: 1.4, label: frag('a newer benchmark', 'yeni bir benchmark') },
  labels: {
    axisY: frag('score on the benchmark', 'benchmark skoru'), axisX: frag('year', 'yıl'), human: frag('human baseline', 'insan çizgisi'), schematic: frag('schematic: curve shapes and years, except the marked values', 'şematik: eğri biçimleri ve yıllar, işaretli değerler hariç'),
    sourceHE: frag('HumanEval, coding (Chen et al. 2021)', 'HumanEval, kodlama (Chen vd. 2021)'), sourceMM: frag("MMLU, knowledge (Humanity's Last Exam paper)", "MMLU, bilgi (Humanity's Last Exam makalesi)"),
    saturation1: frag('AI Index 2025: saturation of several benchmarks', "AI Index 2025: birkaç benchmark'ta doyma"), saturation2: frag('AI Index 2026: newer benchmarks are "saturated in months"', 'AI Index 2026: yeni benchmark\'lar "aylar içinde" doyuyor'),
    contamination: frag('contamination: benchmark items can leak into training data', 'kirlilik: benchmark maddeleri eğitim verisine sızabilir'), contaminationSource: frag('Sainz 2023; Deng 2024', 'Sainz 2023; Deng 2024'),
    gold: frag('The point is better science and tools, not fooling judges.', 'Amaç, yargıçları kandırmak değil; daha iyi bilim ve daha iyi araçlar.'),
  },
};
const CLIMB_FIT = { axisY: [600, 9.5, 1], axisX: [200, 9.5, 1], human: [300, 10.5, 1], schematic: [900, 9.6, 1], sourceHE: [588, 10, 1], sourceMM: [588, 10, 1], saturation1: [588, 10, 1], saturation2: [588, 10, 1], contamination: [588, 10, 1], contaminationSource: [588, 12, 1], gold: [960, 13.5, 1] };
const CURVE_SCHEMA = { type: 'object', required: ['t0', 'v0', 't1', 'v1', 'k', 'label'], additionalProperties: false, properties: { t0: { type: 'number' }, v0: { type: 'number', minimum: 0, maximum: 1 }, t1: { type: 'number' }, v1: { type: 'number', minimum: 0, maximum: 1 }, k: { type: 'number', minimum: 0.1, maximum: 10 }, tone: { type: 'string', enum: ['emph', 'ink'], default: 'emph' }, dot: { type: 'string', enum: ['start', 'end'], default: 'start' }, label: FRAGMENT } };
const CLIMB_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_CLIMB, title: 'the climb view (page 5)',
  description: '`range` are the first and last year of the axis; `human` is the level of the dashed human line (0 to 1, a level, no number is shown); `curves` are exactly two benchmark curves from (`t0`, `v0`) to (`t1`, `v1`) saturating with the steepness `k`, dashed because the shape is schematic, with a solid dot at the documented end (`dot` start or end) and its `label` (the documented value); `newer` is a steep curve of a newer benchmark. Every other number is schematic and the picture says so. Four presses: the axes and the human line, the two curves and their sources, the newer benchmark and the AI Index words, contamination and the gold sentence.',
  properties: {
    range: { type: 'array', minItems: 2, maxItems: 2, default: [2019, 2026], items: { type: 'integer', minimum: 1900, maximum: 2200 } },
    human: { type: 'number', minimum: 0, maximum: 1, default: 0.86 },
    curves: { type: 'array', minItems: 2, maxItems: 2, default: D_CLIMB.curves, items: CURVE_SCHEMA },
    newer: { ...CURVE_SCHEMA, default: D_CLIMB.newer },
    labels: labelsSchema(D_CLIMB.labels),
  },
};

// ---- diverge (page 16) --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_DIVERGE = {
  labels: {
    axisX: frag('time (steps)', 'zaman (adım)'), axisY: frag('amount', 'miktar'), score: frag('score', 'puan'), progress: frag('progress toward what we meant', 'kastettiğimize ilerleme'), gap: frag('the gap', 'açıklık'),
    goalHead: frag('the goal we wrote', 'yazdığımız amaç'), goal: frag('score points', 'puan topla'), note: frag('what we got is not what we meant', 'elde ettiğimiz, kastettiğimiz değil'), synthetic: frag('synthetic data', 'sentetik veri'),
    wish: frag('What do we want the agent to do?', 'Ajandan ne yapmasını istiyoruz?'),
  },
  fix: [frag('ask people what they meant', 'insana ne kastettiğini sor'), frag('learn from human feedback', 'insan geri bildiriminden öğren'), frag('watch and test the behaviour', 'davranışı izle ve sına')],
};
const DIVERGE_FIT = { axisX: [300, 9.5, 1], axisY: [200, 9.5, 1], score: [200, 11, 1], progress: [420, 11, 1], gap: [160, 11, 1], goalHead: [510, 10, 1], goal: [510, 12, 1], note: [510, 16.5, 3], synthetic: [200, 9.5, 1], wish: [458, 14.5, 2] };
const DIVERGE_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_DIVERGE, title: 'the diverge view (page 16)',
  description: 'Two curves over time on one axis, a toy tagged synthetic data: the score of the goal we wrote rises, the progress toward what we meant stays flat (the shapes are fixed, the picture computes them); the gap between them is marked. Three presses: the score, the flat progress and the gap, the three green remedies (`fix`) with the "What do we want?" card (`labels.wish`). The documented example behind it (CoastRunners: the agent scored on average 20% higher than human players and did not finish the race) belongs to the notes.',
  properties: { labels: labelsSchema(D_DIVERGE.labels), fix: FIX_SCHEMA(D_DIVERGE.fix) },
};

// ---- curve (page 19) ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const D_CURVE = {
  range: [2025, 2130],
  curves: [{ p10: 2027, p50: 2047, tone: 'emph', label: frag('HLMI: 2047', 'HLMI: 2047') }, { p10: 2037, p50: 2116, tone: 'neg', label: frag('all occupations: 2116', 'tüm meslekler: 2116') }],
  earlier: [{ name: '2016', year: 2061 }, { name: '2022', year: 2060 }],
  labels: {
    axisY: frag('chance that it exists by this year', 'bu yıla kadar var olma olasılığı'), shape: frag('curve shape: schematic, through the reported points', 'eğri biçimi: şematik, bildirilen noktalardan geçer'),
    definition: frag('high-level machine intelligence (HLMI): every task done better and more cheaply by machines than by people', 'insan düzeyi makine zekâsı (HLMI): her işi makineler insandan daha iyi ve ucuz yapar'),
    read: frag('The 50% year moved earlier; the answer depends on how the question is put.', '%50 yılı öne kaydı; cevap, sorunun soruluş biçimine bağlı.'),
    gold: frag('Forecasts change: read them as a distribution, not a date.', 'Tahminler değişir: onları tarih olarak değil, dağılım olarak okuruz.'),
    source: frag('Grace et al. 2024, JAIR, Table E1 (p. 9:40): survey, 2,778 AI authors, 2023; Grace et al. 2018 (2016 survey)', 'Grace vd. 2024, JAIR, Tablo E1 (s. 9:40): anket, 2.778 yapay zekâ yazarı, 2023; Grace vd. 2018 (2016 anketi)'),
  },
};
const CURVE_FIT = { axisY: [700, 9.5, 1], shape: [560, 9.5, 1], definition: [610, 10, 3], read: [610, 12.5, 3], gold: [610, 14.5, 3], source: [1500, 9.5, 1] };
const PROB_CURVE = { type: 'object', required: ['p10', 'p50', 'label'], additionalProperties: false, properties: { p10: { type: 'integer', minimum: 1900, maximum: 2300 }, p50: { type: 'integer', minimum: 1900, maximum: 2300 }, tone: { type: 'string', enum: ['emph', 'neg'], default: 'emph' }, label: FRAGMENT } };
const CURVE_VIEW_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_CURVE, title: 'the curve view (page 19)',
  description: '`range` are the first and last year of the axis; `curves` are two cumulative probability curves of one survey, each through its 10% year (`p10`) and its 50% year (`p50`): the shape between is a logistic and the picture says so (schematic); `earlier` are the 50% years of earlier surveys, drawn as marks on the 50% line (no curve is invented for them). Four presses: the first curve (with the definition panel), the earlier surveys (with the reading), the second curve, the gold sentence; `labels.source` stands under the picture.',
  properties: {
    range: { type: 'array', minItems: 2, maxItems: 2, default: [2025, 2130], items: { type: 'integer', minimum: 1900, maximum: 2300 } },
    curves: { type: 'array', minItems: 2, maxItems: 2, default: D_CURVE.curves, items: PROB_CURVE },
    earlier: { type: 'array', minItems: 0, maxItems: 3, default: D_CURVE.earlier, items: { type: 'object', required: ['name', 'year'], additionalProperties: false, properties: { name: { type: 'string', minLength: 1, maxLength: 12 }, year: { type: 'integer', minimum: 1900, maximum: 2300 } } } },
    labels: labelsSchema(D_CURVE.labels),
  },
};

/** The params of the mode `series`, merged into chart-draw's schema (the registry carries the whole); the param key is `series`. */
export const seriesSchema = {
  type: 'object', additionalProperties: false, title: 'numbers as bars, columns and curves (mode series)',
  description: '`view` is `bars` (page 8), `groups` (page 13), `log` (page 21), `energy` (page 21b), `climb` (page 5), `diverge` (page 16) or `curve` (page 19); each view has its own params (`bars`, `groups`, `log`, `energy`, `climb`, `diverge`, `curve`), all with defaults. Texts are fragments (`en`, `tr`); a text may hold `frac(NUM|DEN)`, `sqrt(BODY)` and `{A+}` (engine/widgets/formula.js). Every shape that is not a source\'s number is schematic and the picture says so; nothing derived (a ratio, a bar length, a doubling count, a scale) is a param.',
  default: { view: 'bars', bars: D_BARS, groups: D_GROUPS, log: D_LOG, energy: D_ENERGY, climb: D_CLIMB, diverge: D_DIVERGE, curve: D_CURVE },
  properties: {
    view: { type: 'string', enum: [...VIEWS], default: 'bars', title: 'the picture' },
    bars: BARS_SCHEMA, groups: GROUPS_SCHEMA, log: LOG_SCHEMA, energy: ENERGY_SCHEMA, climb: CLIMB_SCHEMA, diverge: DIVERGE_SCHEMA, curve: CURVE_VIEW_SCHEMA,
  },
};
export const seriesExamples = VIEWS.map((view) => ({ mode: 'series', series: { view } }));
/** The presses of a view. @param {any} P the params of chart-draw (or of the mode) */
export const seriesPressesOf = (P) => /** @type {Record<string, number>} */ (PRESSES)[(P?.series ?? P)?.view] ?? PRESSES.bars;

// ---- the pure model -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The scale of the logistic that has 50% at `m` and 10% at `y10`: s = (m - y10) / ln 9. @param {number} m @param {number} y10 */
export const logisticScale = (m, y10) => (m - y10) / Math.log(9);
/** The value of that logistic in the year `yr`. @param {number} yr @param {number} m @param {number} y10 */
export const logisticAt = (yr, m, y10) => 1 / (1 + Math.exp(-(yr - m) / logisticScale(m, y10)));
/** The saturating curve from v0 to v1 at u in [0, 1] with steepness k: v0 + e(u) (v1 - v0), e(u) = (1 - exp(-k u)) / (1 - exp(-k)). @param {number} u @param {number} v0 @param {number} v1 @param {number} k */
export const saturating = (u, v0, v1, k) => v0 + ((1 - Math.exp(-k * u)) / (1 - Math.exp(-k))) * (v1 - v0);
/** The position of `v` on a log axis from 10^lo to 10^hi: 0 at the first decade, 1 at the last. @param {number} v @param {number} lo @param {number} hi */
export const logPos = (v, lo, hi) => (Math.log10(v) - lo) / (hi - lo);
/** The length of a bar in px: its share of `total` of `full`. @param {number} count @param {number} total @param {number} full */
export const barLen = (count, total, full) => Math.round((count / total) * full);

/**
 * The numbers of a view, all computed. @param {any} P the params of chart-draw (or of the mode) @returns {Record<string, any>}
 */
export function seriesModel(P) {
  const S = P?.series ?? P;
  const out = { presses: seriesPressesOf(S) };
  if (S.view === 'log') { const d1 = S.log.phases.months / S.log.phases.doubling[0], d2 = S.log.phases.months / S.log.phases.doubling[1]; return { ...out, doublings: [d1, d2], steps: d1 + d2 }; }
  if (S.view === 'energy') return { ...out, ratio: S.energy.columns[1].twh / S.energy.columns[0].twh, jobRatio: S.energy.rows[0].kwh / S.energy.rows[1].kwh };
  if (S.view === 'curve') return { ...out, scales: S.curve.curves.map((/** @type {any} */ c) => logisticScale(c.p50, c.p10)) };
  if (S.view === 'bars') return { ...out, lengths: S.bars.items.map((/** @type {any} */ it) => barLen(it.count, S.bars.of, 520)) };
  return out;
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------

/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine): every text is there and parses and has its room, and the numbers lie inside what the view draws. Pure. Only the chosen view is checked (the others keep their defaults).
 * @param {any} P the params of chart-draw @returns {Array<{path: string, detail: string}>}
 */
export function seriesProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const S = P.series ?? P;
  const bad = (/** @type {string} */ path, /** @type {string} */ detail) => { out.push({ path, detail }); };
  /** a text must be there and parse @param {any} f @param {string} path @param {string} what */
  const need = (f, path, what) => { if (!textOf(f)) out.push({ path: `${path}.en`, detail: `is empty: ${what} needs its text` }); fragFormulaProblems(f, path, out); };
  if (S.view === 'bars') {
    const B = S.bars;
    labelProblems(B.labels, '$.series.bars.labels', out); fitLabels(B.labels, BARS_FIT, '$.series.bars.labels', out);
    B.items.forEach((/** @type {any} */ it, /** @type {number} */ i) => {
      need(it.name, `$.series.bars.items[${i}].name`, 'a principle'); fitProblem(it.name, 300, 12, `$.series.bars.items[${i}].name`, 'the name', out);
      need(it.practice, `$.series.bars.items[${i}].practice`, 'a practice'); fitProblem(it.practice, 582, 10, `$.series.bars.items[${i}].practice`, 'the practice chip', out);
      if (it.count > B.of) bad(`$.series.bars.items[${i}].count`, `is ${it.count}, more than the ${B.of} documents it is out of`);
    });
  } else if (S.view === 'groups') {
    const G = S.groups;
    G.sections.forEach((/** @type {any} */ sec, /** @type {number} */ i) => {
      need(sec.head, `$.series.groups.sections[${i}].head`, 'a heading'); fitProblem(sec.head, 1160, 14.5, `$.series.groups.sections[${i}].head`, 'the heading', out);
      need(sec.caption, `$.series.groups.sections[${i}].caption`, 'a caption'); fitProblem(sec.caption, 760, 9.6, `$.series.groups.sections[${i}].caption`, 'the caption', out);
      sec.rows.forEach((/** @type {any} */ r, /** @type {number} */ j) => { need(r.label, `$.series.groups.sections[${i}].rows[${j}].label`, 'a row label'); fitProblem(r.label, 580, 10.5, `$.series.groups.sections[${i}].rows[${j}].label`, 'the label', out); });
    });
    G.fix.forEach((/** @type {any} */ f, /** @type {number} */ i) => { need(f, `$.series.groups.fix[${i}]`, 'a remedy'); fitProblem(f, 282, 10, `$.series.groups.fix[${i}]`, 'the remedy chip', out); });
  } else if (S.view === 'log') {
    const L = S.log, m = seriesModel(S);
    labelProblems(L.labels, '$.series.log.labels', out); fitLabels(L.labels, LOG_FIT, '$.series.log.labels', out);
    L.mats.forEach((/** @type {any} */ f, /** @type {number} */ i) => need(f, `$.series.log.mats[${i}]`, 'an ingredient'));
    L.tiles.forEach((/** @type {any} */ f, /** @type {number} */ i) => { need(f, `$.series.log.tiles[${i}]`, 'a figure'); fitProblem(f, 694, 10.5, `$.series.log.tiles[${i}]`, 'the figure', out, 2); });
    if (!m.doublings.every((/** @type {number} */ d) => Number.isInteger(d) && d >= 1)) bad('$.series.log.phases', `have ${m.doublings.join(' and ')} doublings: months / doubling time must be a whole number each (the axis counts doublings)`);
    else if (m.steps > 20) bad('$.series.log.phases', `have ${m.steps} doublings: the axis holds twenty steps`);
  } else if (S.view === 'energy') {
    const E = S.energy;
    labelProblems(E.labels, '$.series.energy.labels', out); fitLabels(E.labels, ENERGY_FIT, '$.series.energy.labels', out);
    E.columns.forEach((/** @type {any} */ c, /** @type {number} */ i) => { need(c.label, `$.series.energy.columns[${i}].label`, 'a column label'); fitProblem(c.label, 230, 9, `$.series.energy.columns[${i}].label`, 'the column label', out); });
    if (!(E.columns[1].twh > E.columns[0].twh)) bad('$.series.energy.columns', 'must grow: the second column must be bigger than the first (the text says "about x times")');
    E.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => { need(r.label, `$.series.energy.rows[${i}].label`, 'a job'); fitProblem(r.label, 240, 11, `$.series.energy.rows[${i}].label`, 'the job label', out); if (i > 0 && !(r.kwh < E.rows[i - 1].kwh)) bad(`$.series.energy.rows[${i}].kwh`, `is ${r.kwh}, not below the job above it (biggest first)`); });
    E.fix.forEach((/** @type {any} */ f, /** @type {number} */ i) => need(f, `$.series.energy.fix[${i}]`, 'a remedy'));
    // the three remedies stand in one row left of the uncertainty chip: each chip is its longer text x 10 + 58, 10 px between them, 720 px of room (x 40 to 760, where the uncertainty chip starts)
    const rowWidth = E.fix.reduce((/** @type {number} */ n, /** @type {any} */ f) => n + longest(f) * 10 + 58, 0) + 20;
    if (rowWidth > 720) bad('$.series.energy.fix', `need ${rowWidth} px in one row and have 720 (shorten a remedy)`);
  } else if (S.view === 'climb') {
    const C = S.climb, [r0, r1] = C.range;
    labelProblems(C.labels, '$.series.climb.labels', out); fitLabels(C.labels, CLIMB_FIT, '$.series.climb.labels', out);
    if (!(r0 < r1)) bad('$.series.climb.range', 'must have a first year before the last');
    [...C.curves.map((/** @type {any} */ c, /** @type {number} */ i) => [c, `$.series.climb.curves[${i}]`]), [C.newer, '$.series.climb.newer']].forEach(([c, path]) => {
      if (!(c.t0 < c.t1)) bad(`${path}.t0`, 'must be before t1');
      if (c.t0 < r0 || c.t1 > r1) bad(path, `runs from ${c.t0} to ${c.t1}, outside the axis (${r0} to ${r1})`);
      if (!(c.v1 > c.v0)) bad(`${path}.v1`, 'must be above v0: the curve climbs');
      need(c.label, `${path}.label`, 'a curve label'); fitProblem(c.label, 330, 11, `${path}.label`, 'the curve label', out);
    });
  } else if (S.view === 'diverge') {
    const D = S.diverge;
    labelProblems(D.labels, '$.series.diverge.labels', out); fitLabels(D.labels, DIVERGE_FIT, '$.series.diverge.labels', out);
    D.fix.forEach((/** @type {any} */ f, /** @type {number} */ i) => { need(f, `$.series.diverge.fix[${i}]`, 'a remedy'); fitProblem(f, 482, 10, `$.series.diverge.fix[${i}]`, 'the remedy chip', out); });
  } else if (S.view === 'curve') {
    const C = S.curve, [r0, r1] = C.range;
    labelProblems(C.labels, '$.series.curve.labels', out); fitLabels(C.labels, CURVE_FIT, '$.series.curve.labels', out);
    if (!(r0 < r1)) bad('$.series.curve.range', 'must have a first year before the last');
    C.curves.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
      if (!(c.p10 < c.p50)) bad(`$.series.curve.curves[${i}].p10`, `is ${c.p10}, not before the 50% year ${c.p50}`);
      if (c.p10 < r0 || c.p50 > r1) bad(`$.series.curve.curves[${i}]`, `runs from ${c.p10} to ${c.p50}, outside the axis (${r0} to ${r1})`);
      need(c.label, `$.series.curve.curves[${i}].label`, 'a curve label'); fitProblem(c.label, 330, 11, `$.series.curve.curves[${i}].label`, 'the curve label', out);
    });
    C.earlier.forEach((/** @type {any} */ e, /** @type {number} */ i) => { if (e.year < r0 || e.year > r1) bad(`$.series.curve.earlier[${i}].year`, `is ${e.year}, outside the axis (${r0} to ${r1})`); });
  }
  return out;
}
export { fragSchema };
