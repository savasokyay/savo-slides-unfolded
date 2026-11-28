// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view sessions): the build of the view. Scene (sessions-scene.js) -> frames and timing (sessions-frames.js) -> DOM (sessions-grid.js) -> the kit's steps (w07-common.js `finish`). Wired from pipeline.js with the other views.
import { scene, finish } from './w07-common.js';
import { sessionsScene } from './sessions-scene.js';
import { sessionsFrames } from './sessions-frames.js';
import { buildSessions } from './sessions-grid.js';

/** @param {import('../../../engine/widgets/kit.js').WidgetContext} ctx @param {any} P the params of pipeline (with `queries`, view sessions) @returns {import('../../../engine/widgets/kit.js').WidgetBuild} */
export function sessionsDraw(ctx, P) {
  const S = sessionsScene(P), M = sessionsFrames(S), sc = scene(ctx, 'qy-root');
  buildSessions(sc, S);
  return finish(ctx, sc, M.n, M.frame, M.timing);
}
