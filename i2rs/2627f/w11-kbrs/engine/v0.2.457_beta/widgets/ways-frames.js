// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view ways): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in ways-scene.js. Motion: opacity and transform only (D-039); a colour is never animated (a car that is
// taken out gets a veil, a dashed frame and a cross as a layer of its own that fades in over it). The key set is the same in every state; which keys exist depends on the scene only.
import { U, rise, on, pop, grow, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./ways-scene.js').WaysScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function waysFrames(S) {
  const nf = S.chips.length;
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    S.need.forEach((_n, i) => f.set(`nb:${i}`, rise(k >= 1))); f.set('dv', on(k >= 1));
    f.set('fn', rise(k >= 2));
    S.left.forEach((c, i) => { f.set(`lc:${i}`, pop(k >= 2)); if (c.out >= 0) f.set(`lo:${i}`, on(k >= 2)); });
    S.chips.forEach((_c, j) => f.set(`lf:${j}`, rise(k >= 2))); f.set('lcn', rise(k >= 2));
    f.set('tg', pop(k >= 3)); f.set('rgs', on(k >= 3)); S.ring.forEach((_c, i) => f.set(`rc:${i}`, pop(k >= 3))); f.set('rcap', rise(k >= 3));
    S.loops.forEach((_l, i) => f.set(`lp:${i}`, rise(k >= 4)));
    f.set('evt', rise(k >= 5));
    S.evidence.bars.forEach((_b, j) => { f.set(`evl:${j}`, rise(k >= 5)); f.set(`evk:${j}`, rise(k >= 5)); f.set(`evb:${j}`, grow(k >= 5, 'x')); f.set(`evv:${j}`, rise(k >= 5)); });
    f.set('gold', rise(k >= 6));
    return f;
  };
  /** @param {string} key @param {number} _k @returns {import('../../../engine/widgets/frames.js').Timing} */
  const timing = (key, _k) => {
    const [kind, a] = key.split(':'), i = Number(a);
    switch (kind) {
      case 'nb': return T(100 + i * 250);
      case 'dv': return T(100);
      case 'fn': return T(100);
      case 'lc': return T(150 + i * 60);
      case 'lf': return T(900 + i * 800);
      case 'lo': return T(1100 + S.left[i].out * 800 + S.left[i].rank * 70);                  // a requirement comes in, then the cars it takes out go
      case 'lcn': return T(900 + nf * 800 + 100);
      case 'tg': return T(100);
      case 'rgs': return T(250);
      case 'rc': return T(500 + i * 200);
      case 'rcap': return T(500 + S.ring.length * 200);
      case 'lp': return T(100 + i * 600);
      case 'evt': return T(100);
      case 'evl': case 'evk': return T(300 + i * 150);
      case 'evb': return T(400 + i * 150, 520);
      case 'evv': return T(900 + i * 150);
      case 'gold': return T(100);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
