// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/budget`): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the four presses are told in budget-scene.js. Motion: opacity, transform and clipPath only (D-039); a colour is
// never animated. The first scene (presses 1 to 3) is in place from its press on and leaves in press 4, when the second scene (the reverse case) comes in; the key set is the same in every state.
import { U, rise, on, grow, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./budget-scene.js').BudgetScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('./frames.js').Timing, duration: (k: number) => number}}
 */
export function budgetFrames(S) {
  const n = S.n, nc = S.conflicts.length, nr = S.repairs.length, na = S.reverse.attrs.length;
  /** A bar of the first scene: grows in press 1, stays through press 3, fades out in press 4 (it keeps its scale, so it does not shrink on the way out). @param {number} k */
  const bar1 = (k) => (k === 0 ? grow(false, 'x') : k <= 3 ? grow(true, 'x') : { opacity: '0', transform: 'scale(1)' });
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    for (const key of ['bl', 'h1', 'v1', 'cnt']) f.set(key, on(k >= 1 && k <= 3));
    f.set('ov', bar1(k));
    for (let j = 0; j < n; j++) { f.set(`s:${j}`, bar1(k)); f.set(`tt:${j}`, on(k >= 1 && k <= 3)); }
    f.set('h2', on(k >= 2 && k <= 3));
    for (let r = 0; r < nc; r++) f.set(`c:${r}`, rise(k >= 2 && k <= 3));
    f.set('h3', on(k === 3)); f.set('offer', on(k === 3));
    for (let r = 0; r < nr; r++) f.set(`p:${r}`, rise(k === 3));
    f.set('cnt2', rise(k >= 4)); f.set('hd2', on(k >= 4));
    for (let a = 0; a < na; a++) { f.set(`ra:${a}`, rise(k >= 4)); f.set(`rb:${a}`, grow(k >= 4, 'x')); }
    f.set('best', on(k >= 4)); f.set('ask', rise(k >= 4)); f.set('fm', rise(k >= 4));
    return f;
  };
  /** @param {string} key @param {number} k @returns {import('./frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a] = key.split(':'), i = Number(a), leaving = k >= 4 && !['cnt2', 'hd2', 'ra', 'rb', 'best', 'ask', 'fm'].includes(kind);
    if (leaving) return T(0);
    const tail1 = 200 + n * 140;
    switch (kind) {
      case 'bl': case 'h1': return T(100);
      case 's': return T(200 + i * 140);
      case 'tt': return T(330 + i * 140);
      case 'ov': return T(tail1 + 50, 520);
      case 'v1': return T(tail1 + 300);
      case 'cnt': return T(tail1 + 500);
      case 'h2': return T(100);
      case 'c': return T(250 + i * 220);
      case 'h3': return T(100);
      case 'p': return T(250 + i * 260);
      case 'offer': return T(250 + nr * 260);
      case 'cnt2': return T(300);
      case 'hd2': return T(450);
      case 'ra': return T(450 + i * 160);
      case 'rb': return T(560 + i * 160, 520);
      case 'best': case 'ask': return T(560 + na * 160 + 520);
      case 'fm': return T(560 + na * 160 + 900);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
