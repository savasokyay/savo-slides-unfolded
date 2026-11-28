// @ts-check
// WP-104 (D-189, brief 12; the picture of `table-highlight/cars`, view filter): the build of the view. Scene (filter-scene.js) -> frames and timing (filter-frames.js) -> DOM (filter-grid.js) -> the kit's steps (w07-common.js `finish`). Wired from cars-draw.js (the mode's own module
// table-cars.js keeps the schema, the rules and the model).
import { scene, finish } from './w07-common.js';
import { filterScene } from './filter-scene.js';
import { filterFrames } from './filter-frames.js';
import { buildFilter } from './filter-grid.js';

/** @param {import('../../../engine/widgets/kit.js').WidgetContext} ctx @param {any} P the params of table-highlight (with `cars`, view filter) @returns {import('../../../engine/widgets/kit.js').WidgetBuild} */
export function filterDraw(ctx, P) {
  const S = filterScene(P), M = filterFrames(S), sc = scene(ctx, 'fq-root');
  buildFilter(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
