// @ts-check
// WP-104 (D-189, brief 12; the pictures of `pipeline/queries`): the build of the three views of the mode, page 5 "Three inputs, one query" (inputs-*.js), page 3 "One need, two ways to say it" (ways-*.js) and page 14 "Remembering the user" (sessions-*.js). Each is
// scene -> frames and timing -> DOM -> the kit's steps. Wired from pipeline.js.
import { inputsDraw } from './inputs-draw.js';
import { inputsLayoutProblems } from './inputs-scene.js';
import { waysDraw } from './ways-draw.js';
import { waysLayoutProblems } from './ways-scene.js';
import { sessionsDraw } from './sessions-draw.js';
import { sessionsLayoutProblems } from './sessions-scene.js';

/** @param {import('./kit.js').WidgetContext} ctx @param {any} P the params of pipeline (with `queries`) @returns {import('./kit.js').WidgetBuild} */
export function queriesDraw(ctx, P) {
  const view = P.queries.view;
  return view === 'ways' ? waysDraw(ctx, P) : view === 'sessions' ? sessionsDraw(ctx, P) : inputsDraw(ctx, P);
}

/**
 * What the layout of a view needs of the params that the schema and `queriesProblems` cannot say (empty: fine). Run it when `queriesProblems` is empty (w11-common.js `withLayout`): the layout rules read what the others check. Pure.
 * @param {any} P the params of pipeline (with `queries`) @returns {Array<{path: string, detail: string}>}
 */
export function queriesLayoutProblems(P) {
  const view = P.queries.view;
  return view === 'ways' ? waysLayoutProblems(P) : view === 'sessions' ? sessionsLayoutProblems(P) : inputsLayoutProblems(P);
}
