// @ts-check
// WP-108 (D-198, D-199; previews prototypes/i2ai-ch28-29/rooms.js `imitationB` and `chineseC`): the pictures of the mode `rooms` of pipeline (pipeline-rooms.js has the schema, the step counts, the rules and the model): two views in the 1680 x 600 design box, each part a keyed part with the press it appears in
// (i2ai15-common.js `stage`; opacity and transform only, D-039). Nothing here is a param: the positions are fixed, the texts are the fragments of the params, the lengths come from the model (`roomsModel`).
//   imitation  left: two chat transcripts and the judge's panel; right: the gauge (press 1), the first chatbot (press 2), the bars with the chance line (press 3); press 4: the gold sentence and the card
//   chinese    left: the observer, the symbols that go in along one trunk that splits to two closed rooms, the same answer that comes out of both; press 2: a person with a rule book in room 1 and a lookup table in room 2;
//              right: the replies (press 2), the hard problem (press 3), the rights question (press 4), then the gold sentence (press 5)
import { kit, stage, at, drawView, icon, glyph, h, num } from './i2ai15-common.js';
import { fillFragL, pct } from './w07-common.js';
import { roomsModel, BAR_X } from './pipeline-rooms.js';

/** The share as a fragment of a number written the engine's way: English "70%", Turkish "%70". @param {number} x */
const share = (x) => pct(x, 0);

/** View imitation (page 3). @param {import('./i2ai15-common.js').Scene} sc @param {any} I the params of the view @param {ReturnType<typeof roomsModel>} M */
function imitation(sc, I, M) {
  const k = kit(sc), st = stage(sc), { doc } = sc, L = I.labels;
  // the two transcripts: the judge asks (framed in the emphasis colour), the other answers (indented)
  I.chats.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
    k.D('i2-card', '', at(40 + i * 450, 100, 430, 320));
    k.D('i2-tab', c.title, at(70 + i * 450, 84));
    c.lines.forEach((/** @type {any} */ l, /** @type {number} */ j) => k.D(`i2-bubble${l.who === 'j' ? ' me' : ''}`, l.text, at(60 + i * 450 + (l.who === 'j' ? 0 : 60), 130 + j * 74, 340, 60)));
  });
  // the judge's panel: the question and two answers to choose from
  const judge = k.D('i2-panel', '', `${at(40, 436, 880, 84)};display:flex;align-items:center;gap:20px;padding:0 24px;font:700 28px/1.1 var(--f-title);color:var(--ink)`);
  const jt = h(doc, 'span'); sc.say(jt, L.judge); judge.append(jt);
  ['A', 'B'].forEach((n) => { const b = h(doc, 'div', 'i2-no'); b.textContent = n; b.style.width = '56px'; b.style.height = '56px'; judge.append(b); });
  const qq = h(doc, 'div', 'i2-big'); qq.textContent = '?'; qq.style.cssText += ';position:static;color:var(--ink-soft)'; judge.append(qq);

  // press 1: Turing's own sentence is a prediction for about 2000, not a pass mark: a bar of its share on a track
  const gauge = k.box('i2-panel'); gauge.style.cssText += ';padding:10px 20px';
  const gt = k.box('i2-soft', fillFragL(I.prediction.text, (lg) => ({ n: /** @type {any} */ (share(I.prediction.share))[lg] }))); gt.style.position = 'static'; gauge.append(gt);
  const track = h(doc, 'div', 'i2-track'); track.style.cssText += `;${at(20, 74, 660, 26)}`; gauge.append(track);
  const fill = h(doc, 'div', 'i2-bar'); fill.style.cssText += `;${at(20, 74, M.gauge, 26)}`; gauge.append(fill);
  const mk = k.box('i2-cap', share(I.prediction.share)); mk.style.cssText += `;${at(20 + M.gauge - 20, 100)}`; gauge.append(mk);
  st.rv('gauge', gauge, at(940, 100, 700, 134), 1, Infinity, 'rise');
  // press 2: the first chatbot, a few rules that people read understanding into
  const E = I.eliza;
  st.rv('eliza', k.stack('i2-panel', [['i2-soft', E.head], ['i2-txt', E.lines[0]], ['i2-txt', E.lines[1]], ['i2-txt', E.lines[2]]], 'gap:0'), at(940, 244, 700, 138), 2, Infinity, 'rise');
  // press 3: the share of the time each system was judged to be the human; the dashed line is chance
  const bars = k.box('i2-panel'); bars.style.cssText += ';padding:0';
  const cap = (/** @type {Record<string, string>} */ text, /** @type {string} */ css, /** @type {string} */ cls = 'i2-cap') => { const e = k.box(cls, text); e.style.cssText += `;${css}`; bars.append(e); return e; };
  cap(L.title, at(20, 6));
  cap(L.context, `${at(20, 32)};color:var(--ink-soft)`);
  I.bars.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => {
    const y = 62 + i * 28;
    cap(r.label, `${at(20, y)};line-height:24px`);
    const bar = h(doc, 'div', `i2-bar${r.top ? '' : ' dash'}`); bar.style.cssText += `;${at(BAR_X, y, M.bars[i], 24)}`; bars.append(bar);
    cap(num(r.value, 2), `${at(BAR_X + M.bars[i] + 10, y)};line-height:24px`, 'i2-cap i2-num');
  });
  const chance = h(doc, 'div', 'i2-abs'); chance.style.cssText += `;${at(BAR_X + M.chance, 58, 0, 144)};border-left:3px dashed var(--ink)`; bars.append(chance);
  cap(fillFragL(L.chance, (lg) => ({ n: /** @type {any} */ (share(I.bars.chance))[lg] })), `${at(BAR_X + M.chance + 8, 150)};line-height:24px`);
  st.rv('bars', bars, at(940, 392, 700, 206), 3, Infinity, 'rise');
  // press 4: the gold sentence and the card of the page's own question
  st.rv('gold', k.box('i2-gold', L.gold), at(40, 534, 860, 58), 4, Infinity, 'rise');
  st.rv('wish', k.wishCard(L.wish), at(1120, 0, 560, 86), 4, Infinity, 'rise');
  return { n: 4, ...st };
}

/** A row of abstract symbols (circle, triangle, square) in an svg group. @param {(parent: Element, tag: string, attrs?: Record<string, string|number>, cls?: string) => Element} S @param {Element} parent @param {number} x @param {number} y @param {string} kinds */
function symbols(S, parent, x, y, kinds) {
  const g = S(parent, 'g');
  [...kinds].forEach((kind, i) => {
    const cx = x + i * 34;
    if (kind === 'o') S(g, 'circle', { cx, cy: y, r: 11 }, 'ink thin');
    else if (kind === 't') S(g, 'path', { d: `M${cx - 12} ${y + 10}L${cx + 12} ${y + 10}L${cx} ${y - 12}Z` }, 'ink thin');
    else S(g, 'rect', { x: cx - 11, y: y - 11, width: 22, height: 22 }, 'ink thin');
  });
  return g;
}

/** View chinese (page 6). @param {import('./i2ai15-common.js').Scene} sc @param {any} C the params of the view */
function chinese(sc, C) {
  const k = kit(sc), st = stage(sc), { doc } = sc, { S } = k, L = C.labels;
  const v = k.layer();
  const RX0 = 400, RX1 = 880, MID = 297, YA = 197, YB = 411, JOIN = 918;
  // the two closed rooms: a question mark each, until they open
  [104, 318].forEach((y, i) => {
    k.D('i2-env', '', at(RX0, y, RX1 - RX0, 186));
    k.D('i2-tab', fillFragL(L.room, () => ({ n: i + 1 })), at(430, y - 16));
    const q = h(doc, 'div', 'i2-big'); q.textContent = '?'; q.style.cssText += ';font-size:80px;color:var(--ink-soft)';
    st.rv(`closed${i}`, q, at(618, y + 42), 0, 2, 'fade');
  });
  // the observer; the symbols go in along one trunk that splits to the two rooms (press 1)
  const badge = k.D('i2-badge', '', `${at(40, 244)};width:104px;height:104px`); badge.append(icon(doc, 'user', 60));
  k.D('i2-cap', L.observer, `${at(40, 356, 104)};text-align:center`);
  const inn = S(v, 'g');
  S(inn, 'path', { d: `M160 ${MID}H280` }, 'ink thick');
  k.route(inn, [[280, MID], [280, YA], [RX0 - 6, YA]], 'ink thick');
  k.route(inn, [[280, MID], [280, YB], [RX0 - 6, YB]], 'ink thick');
  symbols(S, inn, 186, MID - 26, 'ots');
  st.rv('in', inn, '', 1, Infinity, 'fade');
  // the same fluent answer comes out of both
  const out = S(v, 'g');
  S(out, 'path', { d: `M${RX1 + 6} ${YA}H${JOIN}V${MID}` }, 'ink thick');
  S(out, 'path', { d: `M${RX1 + 6} ${YB}H${JOIN}V${MID}` }, 'ink thick');
  k.arrow(out, JOIN, MID, 984, MID, 'ink thick');
  st.rv('out', out, '', 1, Infinity, 'fade', { delay: 400 });
  st.rv('ans', k.box('i2-bubble', L.answer), at(992, MID - 31, 210, 62), 1, Infinity, 'rise', { delay: 600 });
  st.rv('seems', k.box('i2-cap', L.seems), `${at(30, 400, 240)};white-space:normal;text-align:center`, 1, 2, 'fade');
  // press 2, room 1: a person who does not know the language and a rule book; room 2: a lookup table, nobody inside
  const g1 = h(doc, 'div', 'i2-group'); g1.style.cssText += ';pointer-events:none';
  const place = (/** @type {Element} */ el, /** @type {string} */ css, /** @type {string} */ color) => { /** @type {HTMLElement} */ (el).style.cssText += `;position:absolute;color:${color};${css}`; g1.append(el); };
  place(icon(doc, 'user', 80), at(440, 122), 'var(--ink)');
  place(glyph(doc, 'book', 72), at(700, 128), 'var(--ink-soft)');
  const lab = (/** @type {Record<string, string>} */ text, /** @type {number} */ x) => { const e = k.box('i2-cap', text); e.style.cssText += `;${at(x, 214, 200)};white-space:normal;text-align:center`; g1.append(e); };
  lab(L.person, 410); lab(L.rulebook, 640);
  st.rv('inside1', g1, at(0, 0, 1680, 600), 2, Infinity, 'fade');
  const rows = S(v, 'g');
  [['ot', 'sq'], ['tq', 'oo'], ['sq', 'tt']].forEach((r, i) => {
    const y = 346 + i * 38;
    S(rows, 'rect', { x: 420, y, width: 440, height: 32, rx: 8 }, 'ink thin node');
    symbols(S, rows, 456, y + 16, r[0]); S(rows, 'path', { d: `M580 ${y + 16}h70` }, 'ink thin'); symbols(S, rows, 690, y + 16, r[1]);
  });
  st.rv('rows', rows, '', 2, Infinity, 'fade');
  st.rv('capb', k.box('i2-cap', L.table), at(418, 466), 2, Infinity, 'fade');
  // the right column: the replies (press 2), the hard problem (3), rights (4), the gold sentence (5)
  const cardOf = (/** @type {any} */ c, /** @type {string} */ cls, /** @type {string} */ textCls, /** @type {string} */ textCss, /** @type {string} */ css = '') => k.stack(cls, [['i2-soft', c.head], [textCls, c.text, textCss]], css);
  const C2 = C.cards;
  st.rv('sysrep', cardOf(C2.reply, 'i2-panel', 'i2-txt', 'font-size:22px'), at(1230, 44, 420, 120), 2, Infinity, 'rise');
  st.rv('sub', cardOf(C2.dijkstra, 'i2-panel', 'i2-soft', 'color:var(--ink);font-size:20px'), at(1230, 172, 420, 196), 2, Infinity, 'rise', { delay: 160 });
  st.rv('hard', cardOf(C2.hard, 'i2-panel neg', 'i2-soft', 'color:var(--ink);font-size:19px', 'padding:8px 20px'), at(940, 404, 710, 104), 3, Infinity, 'rise');
  st.rv('rights', cardOf(C2.rights, 'i2-panel', 'i2-soft', 'color:var(--ink);font-size:20px', 'padding:8px 20px'), at(940, 516, 710, 78), 4, Infinity, 'rise');
  st.rv('gold', k.box('i2-gold', L.gold), `${at(40, 536, 880, 58)};font-size:26px`, 5, Infinity, 'rise');
  return { n: 5, ...st };
}

/**
 * The picture of the mode `rooms` (params of pipeline with the mode's defaults filled in).
 * @param {import('./kit.js').WidgetContext} ctx @param {any} P @returns {import('./kit.js').WidgetBuild}
 */
export function roomsDraw(ctx, P) {
  const R = P.rooms;
  const M = roomsModel(P);
  return drawView(ctx, 'i2-root i2-rm', (sc) => (R.view === 'imitation' ? imitation(sc, R.imitation, M) : chinese(sc, R.chinese)));
}
