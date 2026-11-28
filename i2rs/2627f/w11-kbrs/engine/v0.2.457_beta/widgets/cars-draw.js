// @ts-check
// WP-104 (D-189, brief 12; the pictures of `cars/utility`, `cars/similarity`, `cars/diversify` and `cars/filter`): the build of the four views of table-highlight's mode `cars`. Utility and similarity share one grid: scene (cars-scene.js) -> frames and timing
// (cars-frames.js) -> DOM (cars-grid.js); diversify has its own (cars-div-*.js) and filter too (filter-*.js, `filterDraw`, page "Retrieval is filtering", D-191); each ends in the kit's steps (w07-common.js `finish`). Every view is drawn. Wired from table-highlight.js.
import { scene, finish } from './w07-common.js';
import { carsScene } from './cars-scene.js';
import { carsFrames } from './cars-frames.js';
import { buildGrid } from './cars-grid.js';
import { diversifyScene } from './cars-div-scene.js';
import { diversifyFrames } from './cars-div-frames.js';
import { buildDiversify } from './cars-div-grid.js';
import { filterDraw } from './filter-draw.js';
import { filterLayoutProblems } from './filter-scene.js';

/**
 * The picture of a view of the mode `cars`.
 * @param {import('./kit.js').WidgetContext} ctx @param {any} P the params of table-highlight @returns {import('./kit.js').WidgetBuild}
 */
export function carsDraw(ctx, P) {
  const view = P.cars.view;
  if (view === 'filter') return filterDraw(ctx, P);
  if (view === 'diversify') {
    const S = diversifyScene(P.cars), M = diversifyFrames(S);
    const sc = scene(ctx, 'cg-root dv-root');
    buildDiversify(sc, S);
    return finish(ctx, sc, M.n, M.frame, M.timing);
  }
  const S = carsScene(P), M = carsFrames(S);
  const sc = scene(ctx, `cg-root ${view === 'utility' ? 'ut-root' : 'sm-root'}`);
  buildGrid(ctx, sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}

/**
 * What the layout of a view needs of the params that the schema and `carsProblems` cannot say (empty: fine); only the filter view has such rules. Run it when `carsProblems` is empty (w11-common.js `withLayout`). Pure.
 * @param {any} P the params of table-highlight @returns {Array<{path: string, detail: string}>}
 */
export function carsLayoutProblems(P) {
  return P.cars.view === 'filter' ? filterLayoutProblems(P) : [];
}
