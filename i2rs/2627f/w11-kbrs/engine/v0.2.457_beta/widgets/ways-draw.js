// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view ways): the build of the view. Scene (ways-scene.js) -> frames and timing (ways-frames.js) -> DOM (ways-grid.js) -> the kit's steps (w07-common.js `finish`). Wired from pipeline.js together with the inputs view.
import { scene, finish } from './w07-common.js';
import { waysScene } from './ways-scene.js';
import { waysFrames } from './ways-frames.js';
import { buildWays } from './ways-grid.js';

/** @param {import('../../../engine/widgets/kit.js').WidgetContext} ctx @param {any} P the params of pipeline (with `queries`, view ways) @returns {import('../../../engine/widgets/kit.js').WidgetBuild} */
export function waysDraw(ctx, P) {
  const S = waysScene(P), M = waysFrames(S), sc = scene(ctx, 'qy-root');
  buildWays(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
