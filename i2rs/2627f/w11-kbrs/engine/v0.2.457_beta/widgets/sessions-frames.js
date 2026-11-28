// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view sessions): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in sessions-scene.js. Motion: opacity and transform only (D-039); a colour is never animated.
// The key set is the same in every state; which keys exist depends on the scene only.
import { U, rise, pop, grow, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./sessions-scene.js').SessionsScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function sessionsFrames(S) {
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    S.cards.forEach((c, i) => {
      const on = k >= i + 1;
      f.set(`cd:${i}`, rise(on));
      c.rows.forEach((_r, j) => f.set(`wf:${i}:${j}`, grow(on, 'x')));
      c.marks.forEach((_m, q) => f.set(`mk:${i}:${q}`, pop(on)));
    });
    f.set('sa', rise(k >= 2)); f.set('sv', rise(k >= 2));
    f.set('sth', rise(k >= 3));
    S.steps.forEach((_s, t) => f.set(`st:${t}`, rise(k >= 3)));
    S.charts.forEach((c, i) => { f.set(`ec:${i}`, rise(k >= 4)); c.bars.forEach((_b, j) => f.set(`ef:${i}:${j}`, grow(k >= 4, 'x'))); });
    f.set('un', rise(k >= 4)); f.set('gold', rise(k >= 5));
    return f;
  };
  /** @param {string} key @param {number} _k @returns {import('../../../engine/widgets/frames.js').Timing} */
  const timing = (key, _k) => {
    const [kind, a, b] = key.split(':'), i = Number(a), j = Number(b);
    switch (kind) {
      case 'cd': return i === 0 ? T(100) : T(300);
      case 'wf': return T((i === 0 ? 350 : 550) + j * 100, 520);
      case 'mk': return T((i === 0 ? 900 : 1100) + j * 90);
      case 'sa': return T(100);
      case 'sv': return T(1500);
      case 'sth': return T(100);
      case 'st': return T(300 + i * 300);
      case 'ec': return T(i === 0 ? 100 : 900);
      case 'ef': return T((i === 0 ? 300 : 1100) + j * 100, 520);
      case 'un': return T(1700);
      case 'gold': return T(100);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
