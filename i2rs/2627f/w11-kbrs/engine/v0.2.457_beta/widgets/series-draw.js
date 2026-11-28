// @ts-check
// WP-108 (D-198, D-199; previews prototypes/i2ai-ch28-29/series.js, bench.js, midas.js and more.js): the pictures of the mode `series` of chart-draw (chart-series.js has the schema, the step counts, the rules and the model): seven views of numbers drawn as bars, columns and curves, in the 1680 x 600
// design box, each part a keyed part with the press it appears in (i2ai15-common.js `stage`; opacity and transform only, D-039). Every shape that is not a source's number is schematic and the picture says so. Nothing here is a param: the positions are fixed, the lengths, ratios and curves are computed from the params.
import { kit, stage, at, drawView, h, num, fmt } from './i2ai15-common.js';
import { fillFrag, fillFragL } from './w07-common.js';
import { barLen, saturating, logisticAt, logPos, KWH_AXIS } from './chart-series.js';

/** A percentage as a fragment in the style of the engine: English "47%", Turkish "%47"; `prefix` is "+" for a gain. @param {number} share @param {string} [prefix] */
const pctFrag = (share, prefix = '') => ({ en: `${prefix}${fmt(share * 100, 0, 'en')}%`, tr: `${prefix}%${fmt(share * 100, 0, 'tr')}` });
/** A flow of green chips (the remedies of a page), as a column or a row. @param {import('./i2ai15-common.js').Scene} sc @param {Array<Record<string, string>>} texts @param {boolean} [row] */
function greens(sc, texts, row = false) {
  const k = kit(sc);
  const g = h(sc.doc, 'div', 'i2-group i2-chips');
  g.style.cssText += `;flex-direction:${row ? 'row' : 'column'};flex-wrap:nowrap;align-items:flex-start;margin:0`;
  texts.forEach((t) => g.append(k.chip(t, 'way', true)));
  return g;
}
/**
 * The 'dashed' small tag a picture that could be read as a measurement carries (D-129): ONE element of the picture, whose class ends in `-tag`, the engine's convention for it (tests/js/widgets-story.html reads the label as that
 * tag element and refuses it as loose text). Page 5 (climb) says what is schematic, page 16 (diverge) "synthetic data" and page 19 (curve) that the curve shape is schematic (D-198, the chosen pictures). The class was `i2-synth`
 * before: the label was right, but it did not follow the convention, so the check read it as loose text.
 * @param {import('./i2ai15-common.js').Scene} sc @param {Record<string, string>} text
 */
const tag = (sc, text) => kit(sc).box('i2-synth-tag', text);

/** View bars (page 8). @param {import('./i2ai15-common.js').Scene} sc @param {any} B */
function bars(sc, B) {
  const k = kit(sc), st = stage(sc), { doc } = sc;
  const X0 = 360, XW = 520, Y0 = 120, RH = 72, n = { n: B.of };
  st.rv('hd', k.box('i2-soft', fillFrag(B.labels.header, n)), at(60, 76), 1, Infinity, 'fade');
  B.items.forEach((/** @type {any} */ it, /** @type {number} */ i) => {
    const y = Y0 + i * RH, len = barLen(it.count, B.of, XW);
    const nm = k.box('i2-txt', it.name); nm.style.cssText += ';text-align:right;line-height:40px';
    st.rv(`n${i}`, nm, at(40, y, 300, 40), 1, Infinity, 'fade', { delay: i * 90 });
    st.rv(`b${i}`, h(doc, 'div', 'i2-bar'), `${at(X0, y + 4, len, 32)};transform-origin:0 50%`, 1, Infinity, 'grow', { delay: i * 90 });
    st.rv(`v${i}`, k.box('i2-txt i2-num', String(it.count)), at(X0 + len + 12, y, 80, 40), 1, Infinity, 'fade', { delay: i * 90 });
    st.rv(`p${i}`, k.chip(it.practice, 'way'), at(1000, y, 640, 40), 3, Infinity, 'rise', { delay: i * 110 });
  });
  st.rv('vague', k.stack('i2-panel neg', [['i2-txt', B.labels.vague]]), at(60, 500, 880, 80), 2, Infinity, 'rise');
  st.rv('ph', k.box('i2-cap', fillFrag(B.labels.source, n)), at(1000, 560), 0, Infinity, 'fade');
  return { n: 3, ...st };
}

/** View groups (page 13). @param {import('./i2ai15-common.js').Scene} sc @param {any} G */
function groups(sc, G) {
  const k = kit(sc), st = stage(sc), { doc } = sc;
  const HEAD_Y = [90, 252, 414], X0 = 640, FULL = 760;
  G.sections.forEach((/** @type {any} */ sec, /** @type {number} */ i) => {
    const y = HEAD_Y[i], press = i + 1;
    st.rv(`h${i}`, k.box('i2-title', sec.head), at(40, y), press, Infinity, 'fade');
    sec.rows.forEach((/** @type {any} */ r, /** @type {number} */ j) => {
      const ry = y + 40 + j * 46, len = Math.max(4, Math.round(r.value * FULL)), delay = j * 160, key = `s${i}r${j}`;
      const lab = k.box('i2-txt', r.label); lab.style.cssText += ';line-height:34px;font-size:22px;text-align:right';
      st.rv(`${key}:l`, lab, at(40, ry, 580, 36), press, Infinity, 'fade', { delay });
      st.rv(`${key}:b`, h(doc, 'div', `i2-bar${r.kind ? ` ${r.kind}` : ''}`), `${at(X0, ry + 2, len, 32)};transform-origin:0 50%`, press, Infinity, 'grow', { delay });
      const val = k.box('i2-txt i2-num', pctFrag(r.value, r.prefix)); val.style.cssText += ';line-height:34px';
      st.rv(`${key}:v`, val, at(X0 + len + 12, ry + 1, 200, 36), press, Infinity, 'fade', { delay: delay + 200 });
    });
    const cap = k.box('i2-cap', sec.caption); cap.style.whiteSpace = 'normal';
    st.rv(`c${i}`, cap, at(X0, y + 124, 760), press, Infinity, 'fade');
  });
  st.rv('fix', greens(sc, G.fix), at(1320, 130, 340, 160), 4, Infinity, 'rise');
  return { n: 4, ...st };
}

/** View log (page 21). @param {import('./i2ai15-common.js').Scene} sc @param {any} Lg */
function log(sc, Lg) {
  const k = kit(sc), st = stage(sc), { doc } = sc, { S } = k;
  const v = k.layer();
  const mats = h(doc, 'div', 'i2-group i2-chips'); mats.style.cssText += ';flex-direction:row;margin:0';
  Lg.mats.forEach((/** @type {Record<string, string>} */ m) => mats.append(k.chip(m, '', true)));
  st.rv('mats', mats, at(40, 20, 1200, 44), 0, Infinity, 'fade');
  // press 1: training compute on a log axis, two slopes: the doublings are the months of a stretch over its doubling time (60 / 20 = 3 and 60 / 6 = 10)
  const [d0, d1] = Lg.phases.doubling, D1 = Lg.phases.months / d0, D2 = Lg.phases.months / d1, tot = D1 + D2;
  const X0 = 110, X1 = 800, Y0 = 130, Y1 = 500;
  const px = (/** @type {number} */ t) => X0 + t * (X1 - X0), py = (/** @type {number} */ d) => Y1 - (d / tot) * (Y1 - Y0 - 20);
  S(v, 'path', { d: `M${X0} ${Y0 - 10}V${Y1}H${X1 + 10}` }, 'ink');
  S(v, 'text', { x: X0 + 8, y: Y0 - 18 }, 'sm', Lg.labels.axisY);
  S(v, 'text', { x: X1 + 6, y: Y1 + 30, 'text-anchor': 'end' }, 'sm', Lg.labels.axisX);
  for (let d = 0; d <= tot; d++) S(v, 'path', { d: `M${X0 - 6} ${py(d)}h6` }, 'ink thin');
  const g = S(v, 'g');
  S(g, 'path', { d: `M${px(0)} ${py(0)}L${px(0.5)} ${py(D1)}` }, 'ink thick');
  S(g, 'path', { d: `M${px(0.5)} ${py(D1)}L${px(1)} ${py(tot)}` }, 'emph thick');
  S(g, 'circle', { cx: px(0.5), cy: py(D1), r: 8 }, 'fillink');
  S(g, 'text', { x: px(0.04), y: py(0) - 86 }, 'b', fillFrag(Lg.labels.slow, { m: d0 }));
  S(g, 'text', { x: px(0.04), y: py(0) - 62 }, 'sm', Lg.labels.slowNote);
  S(g, 'text', { x: px(0.5) + 30, y: py(D1) + 34 }, 'b', fillFrag(Lg.labels.fast, { m: d1 }));
  S(g, 'text', { x: px(0.5) + 30, y: py(D1) + 58 }, 'sm', Lg.labels.fastNote);
  st.rv('slopes', g, '', 1, Infinity, 'fade');
  Lg.tiles.forEach((/** @type {Record<string, string>} */ t, /** @type {number} */ i) => st.rv(`tile${i}`, k.stack('i2-panel', [['i2-txt', t]]), at(900, 112 + i * 86, 750, 80), 1, Infinity, 'rise', { delay: 200 + i * 140 }));
  // press 2: scaling laws, a straight line on a log-log plot (a schematic)
  const sl = S(v, 'g');
  S(sl, 'path', { d: 'M930 466V538H1090' }, 'ink thin');
  S(sl, 'path', { d: 'M936 474L1084 532' }, 'emph thick');
  S(sl, 'text', { x: 1110, y: 490 }, 'b', Lg.labels.scaling);
  S(sl, 'text', { x: 1110, y: 518 }, 'sm', Lg.labels.scalingSource);
  st.rv('scaling', sl, '', 2, Infinity, 'fade');
  const q = h(doc, 'div', 'i2-group i2-chips'); q.style.cssText += ';flex-direction:row;margin:0;flex-wrap:nowrap';
  q.append(k.chip(Lg.labels.quality, 'key', true), k.chip(Lg.labels.gpu, '', true), k.chip(Lg.labels.tpu, '', true));
  st.rv('qual', q, at(110, 556, 1500, 40), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

/** View energy (page 21b). @param {import('./i2ai15-common.js').Scene} sc @param {any} E */
function energy(sc, E) {
  const k = kit(sc), st = stage(sc), { doc } = sc, { S } = k;
  const v = k.layer();
  // press 1: two columns, the heights in proportion (the bigger is 220 px)
  const base0 = 470, top = Math.max(...E.columns.map((/** @type {any} */ c) => c.twh)), kk = 220 / top, xs = [140, 380];
  const col = S(v, 'g');
  E.columns.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
    S(col, 'rect', { x: xs[i], y: base0 - c.twh * kk, width: 150, height: c.twh * kk, rx: 6 }, i === 0 ? 'ink thick node' : 'emph thick node');
    S(col, 'text', { x: xs[i] + 75, y: base0 - c.twh * kk - 14, 'text-anchor': 'middle' }, 'b', num(c.twh, 0, c.approx ? '≈ ' : '', ' TWh'));
    S(col, 'text', { x: xs[i] + 75, y: base0 + 30, 'text-anchor': 'middle' }, 'sm', c.label);
  });
  S(col, 'path', { d: `M60 ${base0}H560` }, 'ink');
  st.rv('cols', col, '', 1, Infinity, 'fade');
  st.rv('t1', k.stack('i2-abs', [['i2-soft', E.labels.heading]], 'padding:0'), at(60, 82, 520, 60), 1, Infinity, 'fade');
  st.rv('pct', k.chip(E.labels.share, 'term'), at(60, 150, 520, 40), 1, Infinity, 'rise', { delay: 300 });
  const ratio = E.columns[1].twh / E.columns[0].twh;
  st.rv('ratio', k.chip(fillFragL(E.labels.ratio, (/** @type {string} */ l) => ({ x: fmt(ratio, 1, l) })), 'key'), at(60, 196, 300, 40), 1, Infinity, 'rise', { delay: 500 });
  const drv = k.box('i2-soft', E.labels.driver); drv.style.whiteSpace = 'normal';
  st.rv('drv', drv, at(60, 250, 300), 1, Infinity, 'fade', { delay: 700 });
  // press 2: the energy of 1,000 inferences of each job on a log axis (four decades, 0.001 to 10 kWh)
  const X0 = 880, XW = 640, ax = (/** @type {number} */ val) => X0 + logPos(val, KWH_AXIS.lo, KWH_AXIS.hi) * XW;
  const lg = S(v, 'g');
  [[0.001, 3], [0.01, 2], [0.1, 1], [1, 0], [10, 0]].forEach(([t, d]) => { S(lg, 'path', { d: `M${ax(t)} 470v10` }, 'ink thin'); S(lg, 'text', { x: ax(t), y: 504, 'text-anchor': 'middle' }, 'sm', num(t, d)); });
  S(lg, 'path', { d: `M${X0} 470H${X0 + XW}` }, 'ink');
  S(lg, 'text', { x: X0 + XW, y: 532, 'text-anchor': 'end' }, 'sm', E.labels.axis);
  st.rv('lg', lg, '', 2, Infinity, 'fade');
  E.rows.forEach((/** @type {any} */ r, /** @type {number} */ i) => {
    const y = 150 + i * 90, len = Math.round(ax(r.kwh) - X0);
    const lab = k.box('i2-txt', r.label); lab.style.cssText += ';line-height:34px;text-align:right';
    st.rv(`lab${i}`, lab, at(620, y, 240, 36), 2, Infinity, 'fade', { delay: i * 160 });
    st.rv(`bar${i}`, h(doc, 'div', `i2-bar${i === 0 ? '' : ' dash'}`), `${at(X0, y + 2, len, 32)};transform-origin:0 50%`, 2, Infinity, 'grow', { delay: i * 160 });
    const val = k.box('i2-txt i2-num', num(r.kwh, r.kwh < 0.01 ? 4 : r.kwh < 1 ? 3 : 2, '', ' kWh')); val.style.cssText += ';line-height:34px';
    st.rv(`val${i}`, val, at(Math.round(ax(r.kwh)) + 12, y + 1, 200, 36), 2, Infinity, 'fade', { delay: i * 160 + 200 });
  });
  const jobs = E.rows[0].kwh / E.rows[1].kwh;
  st.rv('x32', k.chip(fillFragL(E.labels.times, (/** @type {string} */ l) => ({ x: fmt(jobs, 0, l) })), 'key'), at(880, 410, 640, 40), 2, Infinity, 'rise', { delay: 500 });
  st.rv('unc', k.chip(E.labels.uncertain, 'limit'), at(760, 546, 720, 40), 2, Infinity, 'rise', { delay: 700 });
  st.rv('fix', greens(sc, E.fix, true), at(40, 546, 650, 44), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

/** View climb (page 5). @param {import('./i2ai15-common.js').Scene} sc @param {any} C */
function climb(sc, C) {
  const k = kit(sc), st = stage(sc), { S } = k;
  const v = k.layer();
  const [r0, r1] = C.range, X0 = 110, X1 = 980, Y0 = 120, Y1 = 450;
  const px = (/** @type {number} */ yr) => X0 + ((yr - r0) / (r1 - r0)) * (X1 - X0);
  const py = (/** @type {number} */ val) => Y1 - val * (Y1 - Y0 - 20);
  S(v, 'path', { d: `M${X0} ${Y0 - 10}V${Y1}H${X1 + 10}` }, 'ink');
  for (let yr = r0; yr < r1; yr += 2) { S(v, 'path', { d: `M${px(yr)} ${Y1}v8` }, 'ink thin'); S(v, 'text', { x: px(yr), y: Y1 + 30, 'text-anchor': 'middle' }, 'sm', String(yr)); }
  S(v, 'text', { x: X0 + 6, y: Y0 - 18 }, 'sm', C.labels.axisY);
  S(v, 'text', { x: X1, y: Y1 + 58, 'text-anchor': 'end' }, 'sm', C.labels.axisX);
  // press 1: the human line (a level, not a number) and the tag that says what is schematic
  const hu = S(v, 'g');
  S(hu, 'path', { d: `M${X0} ${py(C.human)}H${X1}` }, 'ink thick dash');
  S(hu, 'text', { x: X0 + 8, y: py(C.human) - 12 }, 'b', C.labels.human);
  st.rv('human', hu, '', 1, Infinity, 'fade');
  st.rv('schem', tag(sc, C.labels.schematic), at(14, 14), 1, Infinity, 'fade');
  /** a saturating curve as a path (schematic between its ends) @param {any} c */
  const path = (c) => { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([px(c.t0 + u * (c.t1 - c.t0)), py(saturating(u, c.v0, c.v1, c.k))]); } return `M${pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`; };
  // press 2: the two marked benchmarks: a dashed curve and a solid dot at the documented end
  C.curves.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
    const g = S(v, 'g'), tone = c.tone === 'ink' ? 'ink' : 'emph', start = c.dot === 'start';
    S(g, 'path', { d: path(c) }, `${tone} thick dash`);
    const dx = px(start ? c.t0 : c.t1), dy = py(start ? c.v0 : c.v1);
    S(g, 'circle', { cx: dx, cy: dy, r: 10 }, tone === 'ink' ? 'fillink' : 'fillemph');
    S(g, 'text', start ? { x: dx + 16, y: dy + 30 } : { x: dx - 16, y: dy - 22, 'text-anchor': 'end' }, 'b', c.label);
    st.rv(`curve${i}`, g, '', 2, Infinity, 'fade', { delay: i * 160 });
  });
  // press 3: a newer benchmark climbs within months (short and steep)
  const nw = S(v, 'g');
  S(nw, 'path', { d: path(C.newer) }, 'neg thick dash');
  S(nw, 'text', { x: px(C.newer.t0) - 12, y: py(C.newer.v0) + 4, 'text-anchor': 'end' }, 'b', C.newer.label);
  st.rv('newer', nw, '', 3, Infinity, 'fade');
  // the right-hand column: the sources (press 2), the saturation words (3), the contamination line (4)
  st.rv('srcHE', k.stack('i2-panel', [['i2-soft', C.labels.sourceHE]]), at(1030, 110, 620, 72), 2, Infinity, 'rise');
  st.rv('srcMM', k.stack('i2-panel', [['i2-soft', C.labels.sourceMM]]), at(1030, 190, 620, 72), 2, Infinity, 'rise', { delay: 140 });
  st.rv('sat', k.stack('i2-panel neg', [['i2-soft', C.labels.saturation1], ['i2-soft', C.labels.saturation2]]), at(1030, 270, 620, 96), 3, Infinity, 'rise');
  st.rv('contam', k.stack('i2-panel', [['i2-soft', C.labels.contamination], ['i2-txt', C.labels.contaminationSource]]), at(1030, 374, 620, 96), 4, Infinity, 'rise');
  const gold = k.box('i2-gold', C.labels.gold); gold.style.fontSize = '28px';
  st.rv('gold', gold, at(40, 536, 960, 58), 4, Infinity, 'rise');
  return { n: 4, ...st };
}

/** View diverge (page 16). @param {import('./i2ai15-common.js').Scene} sc @param {any} D */
function diverge(sc, D) {
  const k = kit(sc), st = stage(sc), { S } = k;
  const v = k.layer();
  const X0 = 120, X1 = 1040, Y0 = 130, Y1 = 500;
  S(v, 'path', { d: `M${X0} ${Y0 - 10}V${Y1}H${X1 + 10}` }, 'ink');
  S(v, 'text', { x: X1 + 10, y: Y1 + 34, 'text-anchor': 'end' }, 'sm', D.labels.axisX);
  S(v, 'text', { x: X0 + 12, y: Y0 - 4 }, 'sm', D.labels.axisY);
  const xy = (/** @type {number} */ t, /** @type {number} */ val) => [X0 + t * (X1 - X0), Y1 - val * (Y1 - Y0 - 30)];
  const line = (/** @type {(t: number) => number} */ f) => { const a = []; for (let t = 0; t <= 1.0001; t += 0.05) a.push(xy(t, f(t))); return a; };
  const d = (/** @type {number[][]} */ a) => `M${a.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}`;
  const score = (/** @type {number} */ t) => saturating(t, 0.04, 0.96, 4), progress = (/** @type {number} */ t) => 0.03 + 0.04 * t;
  const g1 = S(v, 'g'); S(g1, 'path', { d: d(line(score)) }, 'emph thick'); S(g1, 'text', { x: X1 - 6, y: Y0 + 2, 'text-anchor': 'end' }, 'b', D.labels.score);
  st.rv('score', g1, '', 1, Infinity, 'fade');
  const g2 = S(v, 'g');
  S(g2, 'path', { d: `${d(line(score))}L${line(progress).reverse().map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L')}Z` }, 'neg fillneg').setAttribute('fill-opacity', '0.18');
  S(g2, 'path', { d: d(line(progress)) }, 'ink thick dash'); S(g2, 'text', { x: X1 - 6, y: Y1 - 40, 'text-anchor': 'end' }, 'b', D.labels.progress);
  const mid = xy(0.62, 0.5);
  S(g2, 'path', { d: `M${mid[0]} ${xy(0.62, 0.78)[1]}V${xy(0.62, 0.12)[1]}` }, 'neg thick'); S(g2, 'text', { x: mid[0] + 12, y: mid[1] + 8 }, 'b', D.labels.gap);
  st.rv('progress', g2, '', 2, Infinity, 'fade');
  st.rv('goal', k.stack('i2-panel', [['i2-soft', D.labels.goalHead], ['i2-txt', D.labels.goal]]), at(1110, 110, 550, 100), 1, Infinity, 'rise');
  st.rv('note', k.stack('i2-panel neg', [['i2-big', D.labels.note]]), at(1110, 236, 550, 130), 2, Infinity, 'rise');
  st.rv('syn', tag(sc, D.labels.synthetic), at(14, 14), 1, Infinity, 'fade');
  st.rv('fix', greens(sc, D.fix), at(1110, 392, 550, 150), 3, Infinity, 'rise');
  st.rv('wish', k.wishCard(D.labels.wish), at(1120, 0, 560, 86), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

/** View curve (page 19). @param {import('./i2ai15-common.js').Scene} sc @param {any} C */
function curve(sc, C) {
  const k = kit(sc), st = stage(sc), { S } = k;
  const v = k.layer();
  const [r0, r1] = C.range, X0 = 150, X1 = 940, Y0 = 130, Y1 = 520;
  const xx = (/** @type {number} */ yr) => X0 + ((yr - r0) / (r1 - r0)) * (X1 - X0);
  const yy = (/** @type {number} */ p) => Y1 - p * (Y1 - Y0);
  S(v, 'path', { d: `M${X0} ${Y0 - 10}V${Y1}H${X1}` }, 'ink');
  for (let yr = Math.floor(r0 / 25) * 25 + 25; yr <= r1; yr += 25) { S(v, 'path', { d: `M${xx(yr)} ${Y1}v8` }, 'ink thin'); S(v, 'text', { x: xx(yr), y: Y1 + 30, 'text-anchor': 'middle' }, 'sm', String(yr)); }
  [0, 0.1, 0.5, 1].forEach((p) => { S(v, 'path', { d: `M${X0 - 8} ${yy(p)}h8` }, 'ink thin'); S(v, 'text', { x: X0 - 14, y: yy(p) + 7, 'text-anchor': 'end' }, 'sm', pctFrag(p)); });
  S(v, 'path', { d: `M${X0} ${yy(0.5)}H${X1}` }, 'ink thin dash');
  S(v, 'text', { x: X0 + 6, y: Y0 - 18 }, 'sm', C.labels.axisY);
  /** the logistic through the 10% and the 50% year as a path, one point every two years @param {any} c */
  const path = (c) => { const a = []; for (let yr = r0; yr <= r1; yr += 2) a.push(`${xx(yr).toFixed(1)} ${yy(logisticAt(yr, c.p50, c.p10)).toFixed(1)}`); return `M${a.join('L')}`; };
  const [c1, c2] = C.curves;
  const g1 = S(v, 'g');
  S(g1, 'path', { d: path(c1) }, 'emph thick');
  S(g1, 'circle', { cx: xx(c1.p10), cy: yy(0.1), r: 8 }, 'emph thick node'); S(g1, 'circle', { cx: xx(c1.p50), cy: yy(0.5), r: 9 }, 'fillemph');
  S(g1, 'text', { x: xx(c1.p50) - 18, y: yy(0.5) - 14, 'text-anchor': 'end' }, 'b', c1.label);
  st.rv('c1', g1, '', 1, Infinity, 'fade');
  // the earlier surveys: only their 50% years are known, drawn as marks on the 50% line (no curve is invented for them)
  const g0 = S(v, 'g');
  C.earlier.forEach((/** @type {any} */ e, /** @type {number} */ i) => { S(g0, 'circle', { cx: xx(e.year), cy: yy(0.5), r: 8 }, 'ink thick node'); S(g0, 'text', { x: xx(e.year) + 14, y: yy(0.5) + (i % 2 ? 36 : -14) }, 'sm', `${e.name}: ${e.year}`); });
  st.rv('c0', g0, '', 2, Infinity, 'fade');
  const g2 = S(v, 'g');
  S(g2, 'path', { d: path(c2) }, 'neg thick dash');
  S(g2, 'circle', { cx: xx(c2.p10), cy: yy(0.1), r: 8 }, 'neg thick node'); S(g2, 'circle', { cx: xx(c2.p50), cy: yy(0.5), r: 9 }, 'fillneg');
  S(g2, 'text', { x: xx(c2.p50) - 8, y: yy(0.5) - 16, 'text-anchor': 'end' }, 'b', c2.label);
  st.rv('c2', g2, '', 3, Infinity, 'fade');
  st.rv('shape', tag(sc, C.labels.shape), at(14, 14), 1, Infinity, 'fade');
  st.rv('def', k.stack('i2-panel', [['i2-soft', C.labels.definition]]), at(1000, 190, 650, 96), 1, Infinity, 'rise');
  st.rv('read', k.stack('i2-panel', [['i2-txt', C.labels.read]]), at(1000, 310, 650, 100), 2, Infinity, 'rise');
  st.rv('gold', k.box('i2-gold', C.labels.gold), at(1000, 440, 650, 80), 4, Infinity, 'rise');
  st.rv('src', k.box('i2-cap', C.labels.source), at(150, 570), 0, Infinity, 'fade');
  return { n: 4, ...st };
}

const VIEWS = { bars, groups, log, energy, climb, diverge, curve };

/**
 * The picture of the mode `series` (params of chart-draw with the mode's defaults filled in).
 * @param {import('./kit.js').WidgetContext} ctx @param {any} P @returns {import('./kit.js').WidgetBuild}
 */
export function seriesDraw(ctx, P) {
  const S = P.series;
  return drawView(ctx, 'i2-root i2-sr', (sc) => /** @type {any} */ (VIEWS)[S.view](sc, S[S.view]));
}
