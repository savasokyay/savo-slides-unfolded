// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view inputs): the build of the view. Scene (inputs-scene.js) -> frames and timing (inputs-frames.js) -> DOM (inputs-grid.js) -> the kit's steps (w07-common.js `finish`). Wired from pipeline.js (the mode's own module
// pipeline-queries.js keeps the schema, the rules and the model).
import { scene, finish } from './w07-common.js';
import { inputsScene } from './inputs-scene.js';
import { inputsFrames } from './inputs-frames.js';
import { buildInputs } from './inputs-grid.js';

/** @param {import('../../../engine/widgets/kit.js').WidgetContext} ctx @param {any} P the params of pipeline (with `queries`, view inputs) @returns {import('../../../engine/widgets/kit.js').WidgetBuild} */
export function inputsDraw(ctx, P) {
  const S = inputsScene(P), M = inputsFrames(S), sc = scene(ctx, 'qy-root');
  buildInputs(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
