// @ts-check
// WP-108 (D-198, D-199; previews prototypes/i2ai-ch28-29/levels.js and more.js `fmeaB`): the pictures of the mode `levels` of table-highlight (table-levels.js has the schema, the step counts, the rules and the model): three views of levels, tiers and tables in the 1680 x 600 design box, each part a keyed part
// with the press it appears in (i2ai15-common.js `stage`; opacity and transform only, D-039). Nothing here is a param: the positions are fixed, the texts are the fragments of the params, the date chips of the tiers are placed by `dateChips` from the longer text of the two languages.
import { kit, stage, at, drawView, h } from './i2ai15-common.js';
import { TIER, FMEA_COLS, dateChips, exampleWidth } from './table-levels.js';

/** The fragment `a: b` in every language the two have. @param {Record<string, string>} a @param {Record<string, string>} b */
const joined = (a, b) => Object.fromEntries(Object.keys(a).map((l) => [l, `${a[l]}: ${b[l] ?? b.en}`]));

/** View ladder (page 2). @param {import('./i2ai15-common.js').Scene} sc @param {any} D */
function ladder(sc, D) {
  const k = kit(sc), st = stage(sc), { S } = k;
  // the first two presses: the two cards and the shift of what "strong" came to mean (they leave when the ladder comes)
  st.rv('weak', k.stack('i2-panel', [['i2-big', D.cards.weak.title], ['i2-txt', D.cards.weak.text]]), at(60, 150, 700, 190), 0, 2, 'rise');
  st.rv('strong', k.stack('i2-panel', [['i2-big', D.cards.strong.title], ['i2-txt', D.cards.strong.text]]), at(920, 150, 700, 190), 0, 2, 'rise', { delay: 140 });
  const shift = k.chip(D.shift, 'term');
  shift.style.height = 'auto'; shift.style.whiteSpace = 'normal'; shift.style.padding = '10px 18px'; shift.style.textAlign = 'center';
  st.rv('shift', shift, at(920, 380, 700, 96), 1, 2, 'rise');
  const arr = k.layer(); S(arr, 'path', { d: 'M1270 342V374' }, 'ink thick'); S(arr, 'path', { d: 'M1260 366l10 12 10 -12' }, 'ink thick');
  st.rv('shiftarr', arr, '', 1, 2, 'fade');
  // press 2: one ladder with two lanes, the steps filled as far as each lane reaches
  const v = k.layer();
  D.lanes.forEach((/** @type {any} */ lane, /** @type {number} */ i) => {
    const y = [100, 320][i], g = S(v, 'g');
    S(g, 'text', { x: 60, y: y + 66 }, 'b', lane.name);
    D.levels.forEach((/** @type {Record<string, string>} */ lv, /** @type {number} */ j) => {
      const hgt = 40 + j * 28, x = 330 + j * 250, filled = j < lane.reached;
      S(g, 'rect', { x, y: y + 130 - hgt, width: 220, height: hgt, rx: 6 }, filled ? 'emph node' : 'ink thin dash node');
      if (filled) S(g, 'rect', { x, y: y + 130 - hgt, width: 220, height: hgt, rx: 6, 'fill-opacity': '0.16' }, 'fillemph');
      S(g, 'text', { x: x + 110, y: y + 154, 'text-anchor': 'middle' }, 'sm', lv);
    });
    st.rv(`lane${i}`, g, '', 2, Infinity, 'fade');
    const [cx, cy, cw] = [[1250, 28, 380], [330, 364, 300]][i];
    st.rv(`ex${i}`, k.chip(lane.example, 'key'), at(cx, cy, cw, 40), 2, Infinity, 'pop', { delay: 400 + i * 120 });
  });
  st.rv('gold', k.box('i2-gold', D.gold), at(60, 540, 1560, 56), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

/** View tiers (page 18). @param {import('./i2ai15-common.js').Scene} sc @param {any} T */
function tiers(sc, T) {
  const k = kit(sc), st = stage(sc), { S } = k, L = T.labels;
  const v = k.layer();
  const cx = 380, top = TIER.rowTop, th = TIER.rowPitch, base = 620;   // the pyramid: four bands of 84 px, 620 px wide at the foot
  T.tiers.forEach((/** @type {any} */ t, /** @type {number} */ i) => {
    const y0 = top + i * th, y1 = y0 + th - 6, w0 = (i * base) / 4, w1 = ((i + 1) * base) / 4;
    const g = S(v, 'g');
    const shape = S(g, 'path', { d: `M${cx - w0 / 2} ${y0}L${cx + w0 / 2} ${y0}L${cx + w1 / 2} ${y1}L${cx - w1 / 2} ${y1}Z` }, i === 0 ? 'neg thick fillneg' : i === 1 ? 'key thick node' : 'ink thick node');
    if (i === 0) shape.setAttribute('fill-opacity', '0.18');
    st.rv(`band${i}`, g, '', 1, Infinity, 'rise', { delay: i * 160 });
    st.rv(`tl${i}`, k.stack('i2-abs', [['i2-txt', joined(t.name, t.rule)]], 'padding:0'), at(TIER.x0, y0 + 8, 560, 40), 1, Infinity, 'rise', { delay: 200 + i * 160 });
    st.rv(`te${i}`, k.chip(t.example, i === 0 ? 'limit' : i === 3 ? 'soft' : ''), at(TIER.x0, y0 + TIER.line2, exampleWidth(t.example), 36), 1, Infinity, 'pop', { delay: 320 + i * 160 });
    S(v, 'path', { d: `M${cx + w1 / 2 + 6} ${y0 + th / 2}H740` }, 'ink thin dash');
  });
  // the chips on top and the dates of the Act, each beside its tier
  st.rv('ostrom', k.chip(L.ostrom, 'term'), at(60, 24, 760, 40), 0, Infinity, 'fade');
  st.rv('general', k.chip(L.general, 'key'), at(880, 24, 520, 40), 1, Infinity, 'rise');
  st.rv('omnibus', k.chip(L.omnibus, 'key'), at(1412, 24, 236, 40), 1, Infinity, 'rise', { delay: 120 });
  dateChips(T).forEach((c) => { const e = k.chip(T.dates[c.key], c.kind); e.style.fontSize = '19px'; st.rv(`date:${c.key}`, e, at(c.x, c.y, c.w, 36), 1, Infinity, 'rise', { delay: c.delay }); });
  const sum = k.box('i2-soft', L.summary); sum.style.fontSize = '19px';
  st.rv('sum', sum, at(60, 444), 1, Infinity, 'fade', { delay: 700 });
  const cap = k.box('i2-soft', L.principles); cap.style.fontSize = '19px';
  st.rv('ibc', cap, at(60, 480), 2, Infinity, 'fade');
  T.bands.forEach((/** @type {Record<string, string>} */ b, /** @type {number} */ i) => st.rv(`ib${i}`, k.chip(b, 'term'), at(60 + i * 520, 514, 480, 38), 2, Infinity, 'rise', { delay: i * 120 }));
  st.rv('tr', k.chip(L.turkey, 'soft'), at(60, 560, 760, 34), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

/** View fmea (page 15). @param {import('./i2ai15-common.js').Scene} sc @param {any} F */
function fmea(sc, F) {
  const k = kit(sc), st = stage(sc);
  const Y0 = 170, RH = 80, press = (/** @type {number} */ c) => (c === 3 ? 3 : c === 2 ? 2 : 1);
  ['component', 'how', 'effect', 'helps'].forEach((key, c) => st.rv(`hd${c}`, k.box('i2-cell head', F.labels[key]), at(FMEA_COLS[c].x, Y0 - 54, FMEA_COLS[c].w - 8, 46), press(c), Infinity, 'fade'));
  F.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => ['part', 'fails', 'effect', 'helps'].forEach((key, c) => {
    const e = k.box(`i2-cell${c === 0 ? ' id' : c === 3 ? ' pos' : ''}`, r[key]);
    e.style.cssText += ';font-size:22px;text-align:center;padding:0 10px';
    st.rv(`c${i}:${c}`, e, at(FMEA_COLS[c].x, Y0 + i * RH, FMEA_COLS[c].w - 8, RH - 10), press(c), Infinity, 'rise', { delay: i * 120 });
  }));
  st.rv('risk', k.chip(F.labels.intro, 'term'), at(40, 24, 1100, 40), 1, Infinity, 'fade');
  return { n: 3, ...st };
}

const VIEWS = { ladder, tiers, fmea };

/**
 * The picture of the mode `levels` (params of table-highlight with the mode's defaults filled in).
 * @param {import('./kit.js').WidgetContext} ctx @param {any} P @returns {import('./kit.js').WidgetBuild}
 */
export function levelsDraw(ctx, P) {
  const L = P.levels;
  return drawView(ctx, 'i2-root i2-lv', (sc) => /** @type {any} */ (VIEWS)[L.view](sc, L[L.view]));
}
