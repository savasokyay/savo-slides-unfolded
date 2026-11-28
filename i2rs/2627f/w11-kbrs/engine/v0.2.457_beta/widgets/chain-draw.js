// @ts-check
// WP-108 (D-198, D-199; previews prototypes/i2ai-ch28-29/chain.js and more.js `aroundA`): the pictures of the mode `chain` of pipeline (pipeline-chain.js has the schema, the step counts, the rules and the model): four views of boxes and arrows in the 1680 x 600 design box, each part a keyed
// part with the press it appears in (i2ai15-common.js `stage`; opacity and transform only, D-039). Nothing here is a param: the positions are fixed, the texts are the fragments of the params, the recommendation chips are placed by `ringChips`.
import { kit, stage, at, drawView, icon, h } from './i2ai15-common.js';
import { ringChips } from './pipeline-chain.js';

/** A card with a picture and a text, in the V and chain style. @param {import('./i2ai15-common.js').Scene} sc @param {string} css @param {Record<string, string>} label @param {string} [sym] @param {number} [symSize] */
function iconCard(sc, css, label, sym, symSize = 48) {
  const e = h(sc.doc, 'div', 'i2-card');
  e.style.cssText += `;${css}`;
  if (sym) e.append(icon(sc.doc, /** @type {any} */ (sym), symSize));
  const t = h(sc.doc, 'span'); sc.say(t, label);
  e.append(t);
  return e;
}

/** View ring (page 9). @param {import('./i2ai15-common.js').Scene} sc @param {any} R */
function ring(sc, R) {
  const k = kit(sc), st = stage(sc);
  const v = k.layer(), Y = 196, HG = 120;
  const arrows = k.S(v, 'g');
  R.nodes.forEach((/** @type {any} */ n, /** @type {number} */ i) => {
    const x = 60 + i * 580;
    st.rv(`node${i}`, iconCard(sc, 'display:flex;align-items:center;gap:16px;padding:0 24px;font:700 30px/1.1 var(--f-title)', n.label, n.icon), at(x, Y, 360, HG), 1, Infinity, 'rise', { delay: i * 140 });   // press 1: the chain defines the term
    if (i < 2) k.arrow(arrows, x + 372, Y + HG / 2, x + 568, Y + HG / 2, 'ink thick');
  });
  st.rv('chainarr', arrows, '', 1, Infinity, 'fade', { delay: 200 });
  st.rv('nohuman', k.chip(R.labels.noHuman, 'limit'), at(60, Y + HG + 16), 1, Infinity, 'rise', { delay: 420 });
  R.sides.forEach((/** @type {any} */ s, /** @type {number} */ i) => st.rv(`side${i}`, k.stack('i2-panel', [['i2-big', s.title], ['i2-soft', s.text]]), at(60 + i * 530, 392, 500, 150), 2, Infinity, 'rise', { delay: i * 140 }));
  st.rv('stamp', k.chip(R.labels.stamp, 'key'), at(60, 28, 760, 44), 3, Infinity, 'rise');
  st.rv('recsHead', k.box('i2-soft', R.labels.recsHead), at(60, 84), 4, Infinity, 'fade');
  ringChips(R.recs).forEach((/** @type {{x: number, w: number}} */ c, /** @type {number} */ i) => st.rv(`rec${i}`, k.chip(R.recs[i], 'way'), at(c.x, 128, c.w, 40), 4, Infinity, 'rise', { delay: 150 + i * 140 }));
  return { n: 4, ...st };
}

/** The model card (press 3) and its datasheet chip. @param {import('./i2ai15-common.js').Scene} sc @param {any} st @param {any} V */
function modelCard(sc, st, V) {
  const k = kit(sc);
  const card = h(sc.doc, 'div', 'i2-panel'); card.style.cssText += ';padding:0';
  const t = k.box('i2-title', V.labels.cardTitle); t.style.cssText += `;${at(20, 10)}`; card.append(t);
  V.card.forEach((/** @type {Record<string, string>} */ r, /** @type {number} */ i) => { const e = k.box('i2-cell', r); e.style.cssText += `;${at(20, 46 + i * 29, 360, 25)};justify-items:start;padding-left:12px;font-size:18px`; card.append(e); });
  st.rv('mcard', card, at(40, 396, 400, 200), 3, Infinity, 'rise');
  st.rv('dsheet', k.chip(V.labels.datasheet, 'way'), at(460, 406, 360, 44), 3, Infinity, 'rise', { delay: 200 });
}

/** View vv (page 12): the V diagram with the pictures of people, a clipboard and an eye. @param {import('./i2ai15-common.js').Scene} sc @param {any} V */
function vv(sc, V) {
  const k = kit(sc), st = stage(sc), { S } = k, L = V.labels;
  const v = k.layer();
  const box = (/** @type {number} */ x, /** @type {number} */ y, /** @type {Record<string, string>} */ label, /** @type {string} */ key, /** @type {string} */ sym = '') =>
    st.rv(key, iconCard(sc, 'display:flex;align-items:center;justify-content:center;gap:12px;font:700 25px/1.1 var(--f-title);text-align:center', label, sym, 38), at(x, y, 260, 64), 0, Infinity, 'rise');
  box(40, 110, L.need, 'l0', 'users'); box(220, 210, L.specification, 'l1', 'clipboard'); box(400, 310, L.build, 'l2');
  box(1020, 310, L.testBuild, 'r2'); box(1200, 210, L.testSystem, 'r1'); box(1380, 110, L.use, 'r0');
  S(v, 'path', { d: 'M170 174L350 210M350 274L530 310M1150 310L1330 274M1330 210L1510 174' }, 'ink thin');
  const link = (/** @type {number} */ y, /** @type {number} */ x0, /** @type {number} */ x1, /** @type {Record<string, string>} */ text, /** @type {string} */ key) => {
    const g = S(v, 'g'); S(g, 'path', { d: `M${x0} ${y}H${x1}` }, 'emph thick dash');
    st.rv(`${key}g`, g, '', 1, Infinity, 'fade'); st.rv(key, k.chip(text, 'term'), at((x0 + x1) / 2 - 290, y - 54, 580, 44), 1, Infinity, 'rise', { delay: 200 });
  };
  link(142, 320, 1380, L.validation, 'vl');
  link(242, 480, 1200, L.verification, 'fl');
  // press 2: the system opens to view (a dashed box and an eye) and the explanation chip
  st.rv('glass', iconCard(sc, 'display:flex;align-items:center;justify-content:center;gap:12px;font:700 23px/1.1 var(--f-title);border-style:dashed', L.glass, 'eye', 40), at(668, 310, 344, 64), 2, Infinity, 'fade');
  st.rv('xai', k.chip(L.explain, 'key'), at(840, 396, 640, 44), 2, Infinity, 'rise');
  modelCard(sc, st, V);
  return { n: 3, ...st };
}

/** View merge (page 23). @param {import('./i2ai15-common.js').Scene} sc @param {any} M */
function merge(sc, M) {
  const k = kit(sc), st = stage(sc), { S } = k, L = M.labels;
  const v = k.layer();
  M.tasks.forEach((/** @type {Record<string, string>} */ t, /** @type {number} */ i) => {
    const y = 120 + i * 92, g = S(v, 'g');
    [L.data, L.model, t].forEach((word, j) => { S(g, 'rect', { x: 60 + j * 190, y, width: 150, height: 64, rx: 10 }, 'ink thick node'); S(g, 'text', { x: 135 + j * 190, y: y + 40, 'text-anchor': 'middle' }, '', word); if (j < 2) S(g, 'path', { d: `M${214 + j * 190} ${y + 32}h22` }, 'ink thick'); });
    st.rv(`sep${i}`, g, '', 0, 1, 'fade');
  });
  const big = k.box('i2-card', L.foundation); big.style.cssText += ';display:grid;place-items:center;font:700 32px/1.15 var(--f-title);text-align:center;border:5px solid var(--ink)';
  st.rv('big', big, at(600, 190, 420, 200), 1, Infinity, 'pop');
  st.rv('once', k.chip(L.once, 'term'), at(600, 410, 420, 44), 1, Infinity, 'rise', { delay: 200 });
  const ad = S(v, 'g');
  M.tasks.forEach((/** @type {any} */ _t, /** @type {number} */ i) => k.route(ad, [[1030, 290], [1100, 140 + i * 100], [1180, 140 + i * 100]], 'ink thick'));
  st.rv('adapt', ad, '', 1, Infinity, 'fade', { delay: 300 });
  M.tasks.forEach((/** @type {Record<string, string>} */ t, /** @type {number} */ i) => st.rv(`tk${i}`, k.chip(t, ''), at(1190, 120 + i * 100, 220, 40), 1, Infinity, 'pop', { delay: 400 + i * 90 }));
  st.rv('notagi', k.chip(L.notAgi, 'key'), at(1000, 520, 640, 44), 2, Infinity, 'rise');
  st.rv('gold', k.box('i2-gold', L.gold), at(60, 520, 900, 60), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

/** View around (page 24): the model code is a small box among much bigger ones. @param {import('./i2ai15-common.js').Scene} sc @param {any} A */
function around(sc, A) {
  const k = kit(sc), st = stage(sc), { doc } = sc, { S } = k, L = A.labels;
  const v = k.layer();
  st.rv('p1', k.chip(L.pioneers, 'soft'), at(60, 24, 260, 40), 0, Infinity, 'fade');
  st.rv('p2', k.chip(L.discipline, 'term'), at(420, 24, 360, 40), 0, Infinity, 'fade', { delay: 200 });
  const pa = S(v, 'g'); k.arrow(pa, 330, 44, 410, 44, 'ink thick', 12); st.rv('pa', pa, '', 0, Infinity, 'fade', { delay: 100 });
  const core = k.box('i2-card', L.core); core.style.cssText += ';display:grid;place-items:center;font:700 22px/1.1 var(--f-title);text-align:center;border:4px solid var(--emph)';
  st.rv('core', core, at(740, 278, 200, 90), 1, Infinity, 'pop');
  const POS = [[330, 130], [710, 130], [1090, 130], [330, 420], [710, 420], [1090, 420]];
  A.areas.forEach((/** @type {Record<string, string>} */ a, /** @type {number} */ i) => {
    const e = k.box('i2-card', a); e.style.cssText += ';display:grid;place-items:center;font:700 26px/1.1 var(--f-title);text-align:center;background:color-mix(in srgb,var(--ink) 5%,var(--ground))';
    st.rv(`ar${i}`, e, at(POS[i][0], POS[i][1], 300, 110), 2, Infinity, 'rise', { delay: i * 110 });
  });
  const lines = S(v, 'g');
  [[480, 240, 790, 280], [860, 240, 840, 278], [1240, 240, 920, 280], [480, 420, 790, 366], [860, 420, 840, 368], [1240, 420, 920, 366]].forEach((l) => S(lines, 'line', { x1: l[0], y1: l[1], x2: l[2], y2: l[3] }, 'ink thin dash'));
  st.rv('lines', lines, '', 2, Infinity, 'fade', { delay: 500 });
  const eng = h(doc, 'div', 'i2-group i2-chips'); eng.style.cssText += ';flex-direction:row;margin:0';
  A.chips.forEach((/** @type {Record<string, string>} */ c) => eng.append(k.chip(c, 'way', true)));
  st.rv('eng', eng, at(330, 548, 1100, 44), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

const VIEWS = { ring, vv, merge, around };

/**
 * The picture of the mode `chain` (params of pipeline with the mode's defaults filled in).
 * @param {import('./kit.js').WidgetContext} ctx @param {any} P @returns {import('./kit.js').WidgetBuild}
 */
export function chainDraw(ctx, P) {
  const C = P.chain;
  return drawView(ctx, 'i2-root i2-ch', (sc) => /** @type {any} */ (VIEWS)[C.view](sc, C[C.view]));
}
