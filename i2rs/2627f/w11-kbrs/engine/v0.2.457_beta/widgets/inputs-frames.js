// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view inputs): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in inputs-scene.js. Motion: opacity and transform only (D-039); a colour is never animated (the
// buyer's attribute that lights is a second layer that fades in over the first). The key set is the same in every state; which keys exist depends on the scene only.
import { U, rise, on, grow, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./inputs-scene.js').InputsScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function inputsFrames(S) {
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    f.set('cb', rise(k >= 1)); f.set('cc', rise(k >= 2)); f.set('cr', rise(k >= 3));
    S.user.forEach((u, i) => { f.set(`ur:${i}`, rise(k >= 1)); if (u.lit) f.set(`ul:${i}`, on(k >= 3)); });
    f.set('th', rise(k >= 2));
    S.rows.forEach((_r, i) => f.set(`tr:${i}`, rise(k >= 2)));
    f.set('ri', rise(k >= 3)); f.set('ra', rise(k >= 3)); f.set('rt', rise(k >= 3));
    S.arrowX.forEach((_x, j) => f.set(`ar:${j}`, grow(k >= 4, 'y')));
    f.set('qb', rise(k >= 4));
    return f;
  };
  /** @param {string} key @param {number} _k @returns {import('../../../engine/widgets/frames.js').Timing} */
  const timing = (key, _k) => {
    const [kind, a] = key.split(':'), i = Number(a);
    switch (kind) {
      case 'cb': return T(100);
      case 'ur': return T(250 + i * 140);
      case 'cc': return T(100);
      case 'th': return T(300);
      case 'tr': return T(450 + i * 100);
      case 'cr': return T(100);
      case 'ri': return T(300);
      case 'ul': return T(700);
      case 'ra': return T(800);
      case 'rt': return T(950);
      case 'ar': return T(100 + i * 150, 520);
      case 'qb': return T(700);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
