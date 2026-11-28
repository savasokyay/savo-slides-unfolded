// @ts-check
// WP-104 (D-189, brief 12; the pictures of `chart-draw/local-sim`): the build of the mode's two views. The numeric view (page 10a, three equal panels, D-191): scene (localsim-scene.js) -> frames and timing (localsim-frames.js) -> DOM (localsim-grid.js) -> the
// kit's steps (w07-common.js `finish`); the categorical view (page 10b "When equal is too strict") has its own (cat-*.js, `categoricalDraw`). Both are drawn. Wired from chart-draw.js.
import { scene, finish } from './w07-common.js';
import { localSimScene } from './localsim-scene.js';
import { localSimFrames } from './localsim-frames.js';
import { buildLocalSim } from './localsim-grid.js';
import { categoricalDraw } from './cat-draw.js';
import { categoricalLayoutProblems } from './cat-scene.js';

/** @param {import('./kit.js').WidgetContext} ctx @param {any} P the params of chart-draw (with `localSim`) @returns {import('./kit.js').WidgetBuild} */
export function localSimDraw(ctx, P) {
  if (P.localSim.view === 'categorical') return categoricalDraw(ctx, P);
  const S = localSimScene(P), M = localSimFrames(S);
  const sc = scene(ctx, 'ls-root');
  buildLocalSim(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}

/**
 * What the layout of a view needs of the params that the schema and `localSimProblems` cannot say (empty: fine); only the categorical view has such rules. Run it when `localSimProblems` is empty (w11-common.js `withLayout`). Pure.
 * @param {any} P the params of chart-draw (with `localSim`) @returns {Array<{path: string, detail: string}>}
 */
export function localSimLayoutProblems(P) {
  return P.localSim.view === 'categorical' ? categoricalLayoutProblems(P) : [];
}
