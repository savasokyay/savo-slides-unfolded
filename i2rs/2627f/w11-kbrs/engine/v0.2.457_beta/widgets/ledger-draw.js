// @ts-check
// WP-104 (D-189, brief 12; the picture of `compare/ledger`): the build of the mode. Scene (ledger-scene.js) -> frames and timing (ledger-frames.js) -> DOM (ledger-grid.js) -> the kit's steps (w07-common.js `finish`). Wired from compare.js (the mode's own module compare-ledger.js keeps the
// schema, the rules and the model).
import { scene, finish } from './w07-common.js';
import { ledgerScene } from './ledger-scene.js';
import { ledgerFrames } from './ledger-frames.js';
import { buildLedger } from './ledger-grid.js';

/** @param {import('../../../engine/widgets/kit.js').WidgetContext} ctx @param {any} P the params of compare (with `ledger`) @returns {import('../../../engine/widgets/kit.js').WidgetBuild} */
export function ledgerDraw(ctx, P) {
  const S = ledgerScene(P), M = ledgerFrames(S), sc = scene(ctx, 'lw-root');
  buildLedger(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
