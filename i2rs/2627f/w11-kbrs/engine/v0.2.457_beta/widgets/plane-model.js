// @ts-check
// WP-104 (D-189; the plane mode): the PURE model of the two views, moved out of chart-plane.js so the layout rules of plane-scene.js (which chart-plane.js's `planeProblems` calls) and the scene can both use it without an import cycle. chart-plane.js
// re-exports `critiqueModel`, `compoundModel` and `planeModel` from here, so every old importer keeps working. By hand, the default examples are in chart-plane.js's header; tests/js/w11-plane.test.mjs works them out.
import { stepsAlong, satisfiesAll } from './w11-common.js';

/** @param {any} Q @param {string} id */
export const carOf = (Q, id) => Q.catalog.find((/** @type {any} */ c) => c.id === id);
/** The critique path as steps (from, the button, to) and whether each goes the way its button says. @param {any} Q the params of the mode */
export function critiqueModel(Q) {
  const k = Q.critique;
  let from = k.start;
  const steps = k.path.map((/** @type {any} */ p) => { const b = k.buttons[p.button]; const s = { from, to: p.to, button: p.button, ok: !!b && stepsAlong(carOf(Q, from), carOf(Q, p.to), b) }; from = p.to; return s; });
  return { steps, route: [k.start, ...k.path.map((/** @type {any} */ p) => p.to)] };
}
/** The compound view's numbers: the cars each fixed button reaches, the share of the remaining cars each mined critique covers, and how many remaining cars lie in the traded-off corner. @param {any} Q @returns {{fixedReach: string[][], mined: Array<{ids: string[], count: number, share: number}>, emptyCount: number}} */
export function compoundModel(Q) {
  const c = Q.compound, cur = carOf(Q, c.current), rem = c.remaining.map((/** @type {string} */ id) => carOf(Q, id));
  const reach = (/** @type {any[]} */ dirs) => rem.filter((x) => satisfiesAll(cur, x, dirs)).map((x) => x.id);
  return {
    fixedReach: c.fixed.map((/** @type {any} */ f) => reach(f.dirs)),
    mined: c.mined.map((/** @type {any} */ m) => { const ids = reach(m.dirs); return { ids, count: ids.length, share: ids.length / rem.length }; }),
    emptyCount: reach(c.tradeoff.empty).length,
  };
}
/** @param {any} P the params of chart-draw @returns {any} */
export function planeModel(P) { return P.plane.view === 'compound' ? compoundModel(P.plane) : critiqueModel(P.plane); }
