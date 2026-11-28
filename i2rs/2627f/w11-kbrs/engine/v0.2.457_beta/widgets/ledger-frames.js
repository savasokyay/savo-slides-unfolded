// @ts-check
// WP-104 (D-189, brief 12; the picture of `compare/ledger`): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in ledger-scene.js. Motion: opacity and transform only (D-039); a colour is never animated.
// The key set is the same in every state; which keys exist depends on the scene only (a line of fact exists only for a row that has one).
import { U, rise, pop, grow, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./ledger-scene.js').LedgerScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function ledgerFrames(S) {
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    f.set('gh', rise(k >= 1)); S.gains.forEach((_g, i) => f.set(`gc:${i}`, pop(k >= 1)));
    f.set('hc', rise(k >= 2)); f.set('hf', rise(k >= 2));
    S.rows.forEach((r, i) => {
      const on = k >= i + 2;                                                          // the row i comes in press i + 2 (press 1 is the gains)
      f.set(`cc:${i}`, rise(on)); f.set(`ar:${i}`, grow(on, 'x')); f.set(`fc:${i}`, rise(on));
      if (r.costNote) f.set(`cn:${i}`, rise(on));
      if (r.fixNote) f.set(`fn:${i}`, rise(on));
    });
    return f;
  };
  /** @param {string} key @param {number} _k @returns {import('../../../engine/widgets/frames.js').Timing} */
  const timing = (key, _k) => {
    const [kind, a] = key.split(':'), i = Number(a);
    switch (kind) {
      case 'gh': return T(100);
      case 'gc': return T(300 + i * 150);
      case 'hc': case 'hf': return T(100);
      case 'cc': return T(100);
      case 'ar': return T(450, 450);
      case 'fc': return T(750);
      case 'cn': return T(400);
      case 'fn': return T(1050);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
