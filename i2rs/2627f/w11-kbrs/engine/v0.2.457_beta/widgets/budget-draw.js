// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/budget`, page "Zero results" of the I2RS w11 deck; the user chose the budget bars, D-191): the build of the mode. Scene (budget-scene.js) -> frames and timing (budget-frames.js) -> DOM (budget-grid.js)
// -> the kit's steps (w07-common.js `finish`). Wired from chart-draw.js (the mode's own module chart-budget.js keeps the schema, the rules and the model).
import { scene, finish } from './w07-common.js';
import { budgetScene } from './budget-scene.js';
import { budgetFrames } from './budget-frames.js';
import { buildBudget } from './budget-grid.js';

/** @param {import('./kit.js').WidgetContext} ctx @param {any} P the params of chart-draw (with `budget`) @returns {import('./kit.js').WidgetBuild} */
export function budgetDraw(ctx, P) {
  const S = budgetScene(P), M = budgetFrames(S);
  const sc = scene(ctx, 'bg-root');
  buildBudget(sc, S, P.budget.labels);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
