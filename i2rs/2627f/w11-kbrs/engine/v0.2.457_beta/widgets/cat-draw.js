// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/local-sim`, view categorical): the build of the view. Scene (cat-scene.js) -> frames and timing (cat-frames.js) -> DOM (cat-grid.js) -> the kit's steps (w07-common.js `finish`). Wired from localsim-draw.js (the mode's own
// module chart-localsim.js keeps the schema, the rules and the model).
import { scene, finish } from './w07-common.js';
import { categoricalScene } from './cat-scene.js';
import { categoricalFrames } from './cat-frames.js';
import { buildCategorical } from './cat-grid.js';

/** @param {import('../../../engine/widgets/kit.js').WidgetContext} ctx @param {any} P the params of chart-draw (with `localSim`, view categorical) @returns {import('../../../engine/widgets/kit.js').WidgetBuild} */
export function categoricalDraw(ctx, P) {
  const S = categoricalScene(P), M = categoricalFrames(S), sc = scene(ctx, 'cq-root');
  buildCategorical(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
