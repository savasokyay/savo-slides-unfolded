// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/local-sim`, view numeric): the DOM of the panels, built from a scene (localsim-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .ls; tokens only).
// Every part that appears or moves is registered under a key (`put`); the frames of localsim-frames.js name the same keys. A panel is one group (`pg:i`) whose parts are all placed inside it, so a panel can fade or dim as one.
// Layout inside a panel (design px; three panels are 540 wide): the name y 10, the attribute and the candidate's value y 50, the plot y 130 to 266 (the target's label above it), the end labels under it, the computation y 322, the two lines of D-177 at y 396 and y 490.
import { h, s } from './frames.js';
import { renderFormula } from './formula.js';
import { LS } from './localsim-scene.js';

/** An SVG as big as a panel's drawing area, positioned in its panel, nothing clipped. @param {Document} doc @param {number} w */
const svgBox = (doc, w) => {
  const v = s(doc, 'svg', { class: 'ls-svg', width: String(w), height: '330', viewBox: `0 0 ${w} 330`, 'aria-hidden': 'true', focusable: 'false' });
  v.style.cssText = 'left:0;top:0';
  return v;
};
/** @param {Element} parent @param {string} tag @param {Record<string, string|number>} attrs @param {string} [text] */
const el = (parent, tag, attrs, text) => { const e = s(parent.ownerDocument, tag, Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, String(v)]))); if (text !== undefined) e.textContent = text; parent.append(e); return e; };

/**
 * Build the numeric panels into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./localsim-scene.js').LocalScene} S
 */
export function buildLocalSim(sc, S) {
  const { doc, box, put, add, say } = sc;
  S.panels.forEach((p, i) => {
    const g = put(`pg:${i}`, h(doc, 'div', 'ls-panel'), box(p.x, 0, p.w, LS.H));
    const { x0, y0, w: pw, h: ph } = p.plot;
    put(`hd:${i}`, say(h(doc, 'div', 'ls-head'), p.expansion), box(20, LS.HEAD_Y, p.w - 40, 34), g);
    put(`at:${i}`, say(h(doc, 'div', 'ls-attr'), p.attrLine), box(20, LS.ATTR_Y, p.w - 40, 30), g);
    // the axes and their end labels
    const ax = svgBox(doc, p.w);
    el(ax, 'path', { d: `M${x0} ${y0 - 4}V${y0 + ph}H${x0 + pw + 4}`, class: 'ls-axis' });
    el(ax, 'text', { x: x0 - 10, y: y0 + 7, 'text-anchor': 'end', class: 'ls-tick' }, '1');
    el(ax, 'text', { x: x0 - 10, y: y0 + ph + 4, 'text-anchor': 'end', class: 'ls-tick' }, '0');
    put(`ax:${i}`, ax, '', g);
    const lo = el(ax, 'text', { x: x0, y: y0 + ph + 30, class: 'ls-tick' }), hi = el(ax, 'text', { x: x0 + pw, y: y0 + ph + 30, 'text-anchor': 'end', class: 'ls-tick' });
    say(/** @type {any} */ (lo), p.lo);
    say(/** @type {any} */ (hi), p.hi);
    // the curve, drawn from the left
    const cv = svgBox(doc, p.w);
    el(cv, 'polyline', { points: p.pts.map(([x, y]) => `${x},${y}`).join(' '), class: 'ls-curve' });
    put(`cv:${i}`, cv, '', g);
    // the target: a dashed line with its label
    const tg = svgBox(doc, p.w);
    el(tg, 'line', { x1: p.tx, y1: y0 - 6, x2: p.tx, y2: y0 + ph, class: 'ls-target' });
    say(/** @type {any} */ (el(tg, 'text', { x: p.tx, y: y0 - 14, 'text-anchor': 'middle', class: 'ls-tick ls-tick-b' })), p.targetText);
    put(`tg:${i}`, tg, '', g);
    // the candidate: a drop line, a dot and its score where the curve is not (above-left of a rising curve, below-left of a falling one, below-right of NIB's rising side)
    const vl = svgBox(doc, p.w), nibRise = p.kind === 'nib' && p.vx <= p.tx, left = p.kind !== 'nib', below = p.kind === 'lib' || nibRise;
    el(vl, 'line', { x1: p.vx, y1: p.vy, x2: p.vx, y2: y0 + ph, class: 'ls-drop' });
    el(vl, 'circle', { cx: p.vx, cy: p.vy, r: 8, class: 'ls-dot' });
    say(/** @type {any} */ (el(vl, 'text', { x: p.vx + (left ? -14 : 16), y: p.vy + (below ? 34 : -14), 'text-anchor': left ? 'end' : 'start', class: 'ls-score' })), p.scoreText);
    put(`vl:${i}`, vl, '', g);
    // the computation and the two lines of D-177
    const fm = say(h(doc, 'div', 'ls-fm'), p.formula);
    renderFormula(doc, fm);
    put(`fm:${i}`, fm, `left:20px;top:${LS.FM_Y}px`, g);
    put(`us:${i}`, say(h(doc, 'div', 'ls-note'), p.use), box(20, LS.USE_Y, p.w - 40, 76), g);
    put(`mn:${i}`, say(h(doc, 'div', 'ls-note ls-note-main'), p.meaning), box(20, LS.MEANING_Y, p.w - 40, 76), g);
  });
  // ---- press n + 1: the target-centred curves of NIB, one stroke each (solid, dashed, dotted) and each with its label at its end ----
  if (S.nib >= 0) {
    const g = sc.els.get(`pg:${S.nib}`), p = S.panels[S.nib];
    S.alpha.forEach((a, j) => {
      const cv = svgBox(doc, p.w);
      el(cv, 'polyline', { points: a.pts.map(([x, y]) => `${x},${y}`).join(' '), class: `ls-curve ls-alpha ls-alpha-${j % 3}` });
      put(`al:${j}`, cv, '', /** @type {Element} */ (g));
      const lb = svgBox(doc, p.w);
      say(/** @type {any} */ (el(lb, 'text', { x: a.lx + 12, y: a.ly + 7, class: 'ls-tick ls-tick-b' })), a.label);
      put(`all:${j}`, lb, '', /** @type {Element} */ (g));
    });
  }
  void add;
}
