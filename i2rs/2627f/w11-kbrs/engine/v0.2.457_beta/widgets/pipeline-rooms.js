// @ts-check
// WP-108 (D-198, D-199; the I2AI closing deck, AIMA chapters 28 and 29; previews prototypes/i2ai-ch28-29/rooms.js, binding order binding-proposal.md section 15): the mode `rooms` of pipeline. Two thought experiments about machines that talk, in two views:
//   imitation (page 3 "Replace the question with a test", four presses)  two chat transcripts side by side and the judge's question "Which one is the human?"; 1 Turing's own prediction (a share after five minutes, not a pass mark) as a gauge; 2 the first chatbot, a few rules that people read understanding into (the
//             words of the first exchange); 3 the share of the time each system was judged to be the human in a preregistered test, as bars with the chance line; 4 the gold sentence and the "What counts as intelligent?" card
//   chinese   (page 6 "Simulating or thinking?", five presses)           an observer sends symbols into two closed rooms (the arrow splits) and the same fluent answer comes out of both; 2 inside, room 1 is a person who does not know the language with a rule book, room 2 a lookup table with nobody in it;
//             the replies to the argument (the room as a whole, a submarine and swimming); 3 the "hard problem" and what a review says of today's systems; 4 and if it were conscious (rights); 5 the gold sentence
// SCHEMA FIRST: schema, step counts (four, five), rules (`roomsProblems`, texts and the room they have), the pure model (`barLengths`, `chanceX`) and examples; the pictures are drawn by rooms-draw.js. Texts are fragments (`en`, `tr`); a placeholder `{n}` inside a text is filled with the percentage the mode
// computes from `prediction.share` and `chance` (English "70%", Turkish "%70": a number is never typed twice). Tests: tests/js/i2ai15-rooms.test.mjs.
// By hand, imitation: the gauge bar is `share` of its track (660 px): 0.7 x 660 = 462; the bars are `value` of 380 px (0.73 -> 277, 0.56 -> 213, 0.36 -> 137, 0.23 -> 87, 0.21 -> 80) and the chance line stands at 0.5 x 380 = 190 px from the bars' origin.
import { frag, FRAGMENT, labelsSchema, textOf, longest, labelProblems, fitLabels, fitProblem, fragFormulaProblems } from './i2ai15-common.js';

/** The press count of every view. */
export const PRESSES = Object.freeze({ imitation: 4, chinese: 5 });
export const VIEWS = Object.freeze(Object.keys(PRESSES));
/** The pixels the gauge track and the bars' full length have in the picture. */
export const GAUGE_W = 660, BAR_W = 380;
/** Where the bars start in the bars panel (px from its left edge), and the room a bar, its value and the panel's right edge need after the bar's end (the value text and a margin). */
export const BAR_X = 330, BAR_TAIL = 70, PANEL_W = 694;

// ---- imitation (page 3) -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const line = (/** @type {string} */ who, /** @type {string} */ en, /** @type {string} */ tr) => ({ who, text: frag(en, tr) });
const D_IMITATION = {
  chats: [
    { title: frag('Chat A', 'Sohbet A'), lines: [line('j', 'What did you do this weekend?', 'Hafta sonu ne yaptın?'), line('r', 'Mostly slept. You?', 'Çoğunlukla uyudum. Sen?'), line('j', 'Describe your favourite colour.', 'En sevdiğin rengi anlat.'), line('r', 'Blue, like deep water.', 'Mavi, derin su gibi.')] },
    { title: frag('Chat B', 'Sohbet B'), lines: [line('j', 'What did you do this weekend?', 'Hafta sonu ne yaptın?'), line('r', 'I attended a seminar and then rested.', 'Bir seminere katıldım, sonra dinlendim.'), line('j', 'Describe your favourite colour.', 'En sevdiğin rengi anlat.'), line('r', 'I do not have a favourite colour.', 'Sevdiğim bir renk yok.')] },
  ],
  prediction: { share: 0.7, text: frag("Turing's prediction for about 2000, not a pass mark: right identification after 5 minutes, at most {n}", "Turing'in 2000 civarı için öngörüsü, geçme eşiği değil: beş dakika sonra en çok {n} doğru tanıma") },
  eliza: { head: frag('ELIZA (1966): a few rules, and people read understanding into them', 'ELIZA (1966): birkaç kural, insanlar anlayış atfeder'), lines: [frag('"Men are all alike."', '"Erkekler hep aynı."'), frag('"IN WHAT WAY"', '"NE BAKIMDAN"'), frag('"They\'re always bugging us about something or other."', '"Hep bir şeyler için başımızın etini yerler."')] },
  bars: {
    rows: [
      { label: frag('GPT-4.5 with a persona', 'GPT-4.5, kişilik talimatıyla'), value: 0.73, top: true }, { label: frag('LLaMa with a persona', 'LLaMa, kişilik talimatıyla'), value: 0.56, top: false },
      { label: frag('GPT-4.5, no persona', 'GPT-4.5, kişilik talimatı yok'), value: 0.36, top: false }, { label: frag('ELIZA (rules-based)', 'ELIZA (kural tabanlı)'), value: 0.23, top: false },
      { label: frag('GPT-4o, no persona', 'GPT-4o, kişilik talimatı yok'), value: 0.21, top: false },
    ],
    chance: 0.5,
  },
  labels: {
    judge: frag('Which one is the human?', 'Hangisi insan?'), title: frag('judged to be the human (Jones and Bergen, PNAS 2026)', 'insan sanılma oranı (Jones ve Bergen, PNAS 2026)'), context: frag('experiment, 5 min', 'deney, 5 dk'),
    chance: frag('chance: {n}', 'şans: {n}'), gold: frag('The test measures the machine, and our own judgement too.', 'Test makineyi ölçtüğü kadar bizim yargımızı da ölçer.'), wish: frag('What counts as intelligent?', 'Neye zeki diyeceğiz?'),
  },
};
const IM_FIT = { judge: [400, 14, 1], title: [660, 9.5, 1], context: [660, 9.5, 1], chance: [180, 9.5, 1], gold: [860, 14.5, 1], wish: [458, 14.5, 1] };
const IMITATION_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_IMITATION, title: 'the imitation view (page 3)',
  description: '`chats` are exactly two transcripts (a `title` and four `lines`, each a `who` of `j` (the judge, left) or `r` (the one answering, indented) and a `text`); `prediction`: Turing\'s prediction as a gauge (`share`, 0 to 1: the bar is that share of the track) with its sentence (`{n}` is the percentage); `eliza`: the first chatbot (`head` and three quoted `lines`); `bars`: the share of the time each of five systems was judged to be the human (`rows`: `label`, `value` 0 to 1, `top` draws it filled, the others dashed) and the `chance` line; `labels` are the words of the judge\'s panel, the bar block (`title`, `context`: what kind of test, `chance` with `{n}`), the gold sentence and the "What counts as intelligent?" card (`wish`). Four presses: the gauge, the chatbot, the bars, the gold sentence and the card.',
  properties: {
    chats: { type: 'array', minItems: 2, maxItems: 2, default: D_IMITATION.chats, items: { type: 'object', required: ['title', 'lines'], additionalProperties: false, properties: { title: FRAGMENT, lines: { type: 'array', minItems: 4, maxItems: 4, items: { type: 'object', required: ['who', 'text'], additionalProperties: false, properties: { who: { type: 'string', enum: ['j', 'r'] }, text: FRAGMENT } } } } } },
    prediction: { type: 'object', required: ['share', 'text'], additionalProperties: false, default: D_IMITATION.prediction, properties: { share: { type: 'number', minimum: 0, maximum: 1 }, text: FRAGMENT } },
    eliza: { type: 'object', required: ['head', 'lines'], additionalProperties: false, default: D_IMITATION.eliza, properties: { head: FRAGMENT, lines: { type: 'array', minItems: 3, maxItems: 3, items: FRAGMENT } } },
    bars: { type: 'object', required: ['rows', 'chance'], additionalProperties: false, default: D_IMITATION.bars, properties: { rows: { type: 'array', minItems: 2, maxItems: 5, items: { type: 'object', required: ['label', 'value'], additionalProperties: false, properties: { label: FRAGMENT, value: { type: 'number', minimum: 0, maximum: 1 }, top: { type: 'boolean', default: false } } } }, chance: { type: 'number', minimum: 0, maximum: 1 } } },
    labels: labelsSchema(D_IMITATION.labels),
  },
};

// ---- chinese (page 6) ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
const card = (/** @type {string} */ he, /** @type {string} */ ht, /** @type {string} */ xe, /** @type {string} */ xt) => ({ head: frag(he, ht), text: frag(xe, xt) });
const D_CHINESE = {
  labels: {
    observer: frag('observer', 'gözlemci'), room: frag('Room {n}', 'Oda {n}'), seems: frag('from outside it looks like understanding', 'dışarıdan anlama gibi görünür'), answer: frag('a fluent answer', 'akıcı bir yanıt'),
    person: frag('a person who does not know the language', 'dili bilmeyen biri'), rulebook: frag('a rule book: symbols to symbols', 'kural kitabı: semboller → semboller'), table: frag('lookup table: nobody inside', 'arama tablosu: içeride kimse yok'),
    gold: frag('We can test behaviour; consciousness stays an open question.', 'Davranışı sınayabiliriz; bilinç açık bir soru olarak kalır.'),
  },
  cards: {
    reply: card('a reply: the room as a whole', 'bir yanıt: bütün olarak oda', 'perhaps the whole system understands, not the person', 'belki anlayan kişi değil, bütün sistemdir'),
    dijkstra: card('Dijkstra, EWD898 (1984)', 'Dijkstra, EWD898 (1984)', 'Turing “thought about criteria to settle the question of whether Machines Can Think, a question of which we now know that it is about as relevant as the question of whether Submarines Can Swim.”', 'Turing, “Makineler düşünebilir mi?” sorusunu çözecek ölçütler üzerinde düşündü; bugün biliyoruz ki bu soru, denizaltılar yüzebilir mi sorusu kadar ilgilidir.'),
    hard: card('consciousness: the "hard problem" stays unexplained', 'bilinç: "zor problem" açıklanamadı', 'Butlin et al.: no current AI system is conscious; no obvious technical barrier to building ones that meet the indicators', 'Butlin vd.: şu an bilinçli bir yapay zekâ sistemi yok; göstergeleri karşılayan sistemler kurmanın belirgin bir teknik engeli de yok'),
    rights: card('and if it were conscious?', 'ya bilinçli olsaydı?', 'rights? reprogramming as enslavement?', 'haklar? yeniden programlamak kölelik mi?'),
  },
};
const CH_FIT = { observer: [104, 9.5, 1], seems: [480, 9.5, 2], answer: [172, 10.6, 1], person: [200, 9.5, 2], rulebook: [200, 9.5, 2], table: [460, 9.5, 1], gold: [880, 13.5, 1] };
const CARD_SCHEMA = { type: 'object', required: ['head', 'text'], additionalProperties: false, properties: { head: FRAGMENT, text: FRAGMENT } };
const CHINESE_SCHEMA = {
  type: 'object', additionalProperties: false, default: D_CHINESE, title: 'the chinese view (page 6)',
  description: '`labels` are the words of the picture: the observer, the tab of a room (`room`, `{n}` is its number), the line under the observer\'s arrow (`seems`), the answer both rooms give (`answer`), what room 1 holds (`person`, `rulebook`) and room 2 (`table`), the gold sentence. `cards` are the four cards of the right column (`head` and `text` each): `reply` (the room as a whole, press 2), `dijkstra` (the submarine, press 2), `hard` (the hard problem and what a review of today\'s systems says, press 3), `rights` (if it were conscious, press 4). Five presses: the closed rooms with the symbols and the answer, the rooms open, the hard problem, the rights question, the gold sentence.',
  properties: { labels: labelsSchema(D_CHINESE.labels), cards: { type: 'object', additionalProperties: false, default: D_CHINESE.cards, properties: { reply: CARD_SCHEMA, dijkstra: CARD_SCHEMA, hard: CARD_SCHEMA, rights: CARD_SCHEMA } } },
};

/** The params of the mode `rooms`, merged into pipeline's schema (the registry carries the whole); the param key is `rooms`. */
export const roomsSchema = {
  type: 'object', additionalProperties: false, title: 'two thought experiments about machines that talk (mode rooms)',
  description: '`view` is `imitation` (page 3: two chat transcripts and the judge\'s question, Turing\'s prediction as a gauge, the first chatbot, the shares of the time each system was judged to be the human, the gold sentence; four presses) or `chinese` (page 6: an observer and two closed rooms, a person with a rule book and a lookup table, the replies, the hard problem, rights; five presses); each view has its own params (`imitation`, `chinese`), all with defaults. Texts are fragments (`en`, `tr`); a text may hold `frac(NUM|DEN)`, `sqrt(BODY)` and `{A+}` (engine/widgets/formula.js). Nothing derived (a bar length, a percentage) is a param.',
  default: { view: 'imitation', imitation: D_IMITATION, chinese: D_CHINESE },
  properties: { view: { type: 'string', enum: [...VIEWS], default: 'imitation', title: 'the picture' }, imitation: IMITATION_SCHEMA, chinese: CHINESE_SCHEMA },
};
export const roomsExamples = VIEWS.map((view) => ({ mode: 'rooms', rooms: { view } }));
/** The presses of a view. @param {any} P the params of pipeline (or of the mode) */
export const roomsPressesOf = (P) => /** @type {Record<string, number>} */ (PRESSES)[(P?.rooms ?? P)?.view] ?? PRESSES.imitation;

// ---- the pure model -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The length of each bar in px (a value of 0 to 1 of 380), and the distance of the chance line from the bars' origin. @param {any} bars */
export const barLengths = (bars) => bars.rows.map((/** @type {any} */ r) => Math.round(r.value * BAR_W));
export const chanceX = (/** @type {any} */ bars) => Math.round(bars.chance * BAR_W);
/** The numbers of a view, all computed. @param {any} P the params of pipeline (or of the mode) */
export function roomsModel(P) {
  const R = P?.rooms ?? P;
  const out = { presses: roomsPressesOf(R) };
  if (R.view === 'imitation') return { ...out, gauge: Math.round(R.imitation.prediction.share * GAUGE_W), bars: barLengths(R.imitation.bars), chance: chanceX(R.imitation.bars) };
  return out;
}

// ---- the mode's own rules -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/**
 * What the picture needs of the params that the schema subset cannot say (empty: fine): every text is there and parses and has its room (the chosen view only). Pure.
 * @param {any} P the params of pipeline @returns {Array<{path: string, detail: string}>}
 */
export function roomsProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const R = P.rooms ?? P;
  const need = (/** @type {any} */ f, /** @type {string} */ path, /** @type {string} */ what) => { if (!textOf(f)) out.push({ path: `${path}.en`, detail: `is empty: ${what} needs its text` }); fragFormulaProblems(f, path, out); };
  if (R.view === 'imitation') {
    const I = R.imitation;
    labelProblems(I.labels, '$.rooms.imitation.labels', out); fitLabels(I.labels, IM_FIT, '$.rooms.imitation.labels', out);
    I.chats.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
      need(c.title, `$.rooms.imitation.chats[${i}].title`, 'a chat title'); fitProblem(c.title, 300, 15, `$.rooms.imitation.chats[${i}].title`, 'the chat title', out);
      c.lines.forEach((/** @type {any} */ l, /** @type {number} */ j) => { need(l.text, `$.rooms.imitation.chats[${i}].lines[${j}].text`, 'a line'); fitProblem(l.text, 308, 10.5, `$.rooms.imitation.chats[${i}].lines[${j}].text`, 'the chat line', out, 2); });
    });
    need(I.prediction.text, '$.rooms.imitation.prediction.text', 'the prediction'); fitProblem(I.prediction.text, 660, 10.5, '$.rooms.imitation.prediction.text', 'the prediction sentence', out, 2);
    need(I.eliza.head, '$.rooms.imitation.eliza.head', 'the chatbot line'); fitProblem(I.eliza.head, 660, 10, '$.rooms.imitation.eliza.head', 'the chatbot line', out);
    I.eliza.lines.forEach((/** @type {any} */ l, /** @type {number} */ i) => { need(l, `$.rooms.imitation.eliza.lines[${i}]`, 'an exchange line'); fitProblem(l, 660, 11.5, `$.rooms.imitation.eliza.lines[${i}]`, 'the exchange line', out); });
    I.bars.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => { need(r.label, `$.rooms.imitation.bars.rows[${i}].label`, 'a bar label'); fitProblem(r.label, BAR_X - 32, 9.8, `$.rooms.imitation.bars.rows[${i}].label`, 'the bar label', out); });
    const reach = BAR_X + Math.max(...barLengths(I.bars)) + BAR_TAIL;
    if (reach > PANEL_W) out.push({ path: '$.rooms.imitation.bars.rows', detail: `the longest bar and its value reach ${reach} px to the right: the bars panel holds ${PANEL_W}` });
  } else if (R.view === 'chinese') {
    const C = R.chinese;
    labelProblems(C.labels, '$.rooms.chinese.labels', out); fitLabels(C.labels, CH_FIT, '$.rooms.chinese.labels', out);
    // the room of each card in design px (the card less its border and padding: 374 in the right column, 664 in the wide ones) and the width a character has at the card's font size (22, 20, 19, 20 px)
    const CARD_FIT = { reply: [[374, 10.2, 1], [374, 10.4, 2]], dijkstra: [[374, 10.2, 1], [374, 9.2, 5]], hard: [[664, 10.2, 1], [664, 8.8, 2]], rights: [[664, 10.2, 1], [664, 9.4, 1]] };
    for (const [key, [h1, t1]] of Object.entries(CARD_FIT)) {
      need(C.cards[key].head, `$.rooms.chinese.cards.${key}.head`, 'a card head'); fitProblem(C.cards[key].head, h1[0], h1[1], `$.rooms.chinese.cards.${key}.head`, 'the card head', out, h1[2]);
      need(C.cards[key].text, `$.rooms.chinese.cards.${key}.text`, 'a card text'); fitProblem(C.cards[key].text, t1[0], t1[1], `$.rooms.chinese.cards.${key}.text`, 'the card text', out, t1[2]);
    }
  }
  return out;
}
