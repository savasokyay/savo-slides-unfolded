// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/local-sim`, view numeric: page 10a "More is not always better" of the I2RS w11 deck, storyboard §3.10; the user chose three equal panels, D-191): the PURE scene, no DOM. One panel per measure, side by
// side (two or three, 540 px wide each for three), each a small world of its own: the measure's name written out (D-178), the attribute and the candidate's value, a curve of the score over the attribute's range with the target marked and the candidate's
// score on it, the whole computation (symbol = fraction = the same fraction with the numbers = value, D-174) and the two lines of D-177 (what it is for, what it means in a recommender). One press per panel, then (press 4) the target-centred curves of NIB:
// the other panels dim, the NIB panel gets one curve per alpha (solid, dashed, dotted: a curve is never told by its stroke alone, each carries its label "alpha = 0.5" at its end).
// Every number comes from the mode's own model (chart-localsim.js `localScore`, `localSimFormula`); nothing is computed twice. The alpha curves are the points the deck gives (their formula is not sourced yet: the mode draws what it is given).
import { localScore, localSimFormula } from './chart-localsim.js';
import { trimNum } from './w11-common.js';
import { group } from './w07-common.js';

/** Design px of the 1680 x 600 box (a panel is 580 tall; inside it everything is relative to the panel). */
export const LS = Object.freeze({ GAP: 30, H: 580, HEAD_Y: 10, ATTR_Y: 50, PX0: 56, PY0: 130, PH: 136, FM_Y: 322, USE_Y: 396, MEANING_Y: 490 });

/** The width and the x of each of `n` panels (two or three, a gap of 30 between them). @param {number} n */
export function panelGeometry(n) {
  const w = (1680 - LS.GAP * (n - 1)) / n;
  return { w, xs: Array.from({ length: n }, (_, i) => i * (w + LS.GAP)) };
}

/** A number as text in a language: a whole number with its separator, anything else at most two decimals. @param {number} x @param {string} lang */
const numText = (x, lang) => (Number.isInteger(x) ? group(x, lang) : trimNum(x, 2, lang));
/** A number with its unit, as a fragment. @param {number} x @param {string} unit */
const withUnit = (x, unit) => ({ en: `${numText(x, 'en')}${unit ? ` ${unit}` : ''}`, tr: `${numText(x, 'tr')}${unit ? ` ${unit}` : ''}` });

/**
 * @typedef {object} Panel
 * @property {string} kind mib, lib or nib @property {Record<string, string>} expansion @property {Record<string, string>} attrLine the attribute and the candidate's value @property {number} x @property {number} w the panel's place
 * @property {{x0: number, y0: number, w: number, h: number}} plot the plot area inside the panel @property {Array<[number, number]>} pts the curve inside the panel
 * @property {Record<string, string>} lo @property {Record<string, string>} hi the end labels of the axis @property {number} tx the x of the target @property {Record<string, string>} targetText
 * @property {number} vx @property {number} vy the candidate's dot @property {Record<string, string>} scoreText the candidate's score
 * @property {Record<string, string>} formula @property {Record<string, string>} use @property {Record<string, string>} meaning
 * @typedef {object} AlphaCurve
 * @property {number} alpha @property {Array<[number, number]>} pts the curve inside the NIB panel @property {Record<string, string>} label @property {number} lx @property {number} ly where the label stands (the curve's right end)
 * @typedef {object} LocalScene
 * @property {number} presses @property {Panel[]} panels @property {number} nib the index of the NIB panel, -1 when there is none @property {AlphaCurve[]} alpha @property {Record<string, Record<string, string>>} words the mode's `labels`
 */

/** The numeric scene. @param {any} P the params of chart-draw (with `localSim`) @returns {LocalScene} */
export function localSimScene(P) {
  const Q = P.localSim, N = Q.numeric, n = N.panels.length, { w, xs } = panelGeometry(n), W = Q.labels;
  const plot = { x0: LS.PX0, y0: LS.PY0, w: w - LS.PX0 - 100, h: LS.PH };   // the right 100 px keep the labels of the alpha curves inside the panel
  /** @param {any} p a panel's params @param {number} v a value of its attribute */
  const px = (p, v) => plot.x0 + ((v - p.range[0]) / (p.range[1] - p.range[0])) * plot.w;
  const py = (/** @type {number} */ score) => plot.y0 + plot.h - score * plot.h;
  const panels = N.panels.map((/** @type {any} */ p, /** @type {number} */ i) => {
    const [lo, hi] = p.range, pts = (p.kind === 'nib' ? [[lo, localScore(p, lo)], [p.target, 1], [hi, localScore(p, hi)]] : [[lo, localScore(p, lo)], [hi, localScore(p, hi)]]).map(([x, sc]) => /** @type {[number, number]} */ ([px(p, x), py(sc)]));
    const sc = localScore(p, p.value);
    return {
      kind: p.kind, expansion: p.expansion, x: xs[i], w, plot, pts,
      attrLine: Object.fromEntries(['en', 'tr'].map((lang) => [lang, `${p.label[lang] ?? p.label.en}: ${W.candidate[lang] ?? W.candidate.en} ${withUnit(p.value, p.unit)[lang]}`])),
      lo: { en: numText(lo, 'en'), tr: numText(lo, 'tr') }, hi: withUnit(hi, p.unit), tx: px(p, p.target),
      targetText: Object.fromEntries(['en', 'tr'].map((lang) => [lang, `${W.target[lang] ?? W.target.en} ${withUnit(p.target, p.unit)[lang]}`])),
      vx: px(p, p.value), vy: py(sc), scoreText: { en: trimNum(sc, 2, 'en'), tr: trimNum(sc, 2, 'tr') },
      formula: { en: localSimFormula(p, 'en'), tr: localSimFormula(p, 'tr') }, use: p.purpose, meaning: p.meaning,
    };
  });
  const nib = N.panels.findIndex((/** @type {any} */ p) => p.kind === 'nib');
  /** @type {AlphaCurve[]} */
  const alpha = nib < 0 ? [] : N.alpha.curves.map((/** @type {any} */ c) => {
    const p = N.panels[nib], pts = c.points.map((/** @type {{x: number, y: number}} */ q) => /** @type {[number, number]} */ ([px(p, q.x), py(q.y)])), last = pts[pts.length - 1];
    return { alpha: c.alpha, pts, label: { en: `α = ${trimNum(c.alpha, 2, 'en')}`, tr: `α = ${trimNum(c.alpha, 2, 'tr')}` }, lx: last[0], ly: last[1] };
  });
  return { presses: n + (alpha.length ? 1 : 0), panels, nib, alpha, words: W };
}
