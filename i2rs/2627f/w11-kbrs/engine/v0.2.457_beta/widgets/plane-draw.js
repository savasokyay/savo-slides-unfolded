// @ts-check
// WP-104 (D-189, D-192, brief 12; the pictures of `chart-draw/plane`, pages "Critiquing" and "Compound critiques" of the I2RS w11 deck): the build of the mode. Scene (plane-scene.js) -> frames and timing (plane-frames.js) -> DOM (plane-grid.js) -> the kit's
// steps (w07-common.js `finish`). Wired from chart-draw.js (the mode's own module chart-plane.js keeps the schema, the rules and the model).
import { scene, finish } from './w07-common.js';
import { critiqueScene } from './plane-scene.js';
import { compoundScene } from './plane-compound.js';
import { critiqueFrames, compoundFrames } from './plane-frames.js';
import { buildCritique, buildCompound } from './plane-grid.js';

/** @param {import('./../../../engine/widgets/kit.js').WidgetContext} ctx @param {any} P the params of chart-draw (with `plane`) @returns {import('./../../../engine/widgets/kit.js').WidgetBuild} */
export function planeDraw(ctx, P) {
  const sc = scene(ctx, 'pn-root');
  if (P.plane.view === 'compound') {
    const S = compoundScene(P), M = compoundFrames(S);
    buildCompound(sc, S);
    return finish(ctx, sc, M.n, M.frame, M.timing);
  }
  const S = critiqueScene(P), M = critiqueFrames(S);
  buildCritique(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
