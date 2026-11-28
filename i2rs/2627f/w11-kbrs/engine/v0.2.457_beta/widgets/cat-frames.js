// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/local-sim`, view categorical): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in cat-scene.js. Motion: opacity and transform only (D-039); a colour is never
// animated (the zeros are one layer and the partial similarities another that fades in over them). The key set is the same in every state; which keys exist depends on the scene only.
import { U, rise, on, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./cat-scene.js').CatScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function categoricalFrames(S) {
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    f.set('co:0', rise(k >= 1));            // WP-104: the corner label ("offered →, wanted ↓") and the cell frames come with the first press (state 0 is empty: the hook alone)
    S.cells.forEach((_c, q) => f.set(`fr:${q}`, on(k >= 1)));
    f.set('ti', rise(k >= 1)); f.set('ru1', on(k === 1)); f.set('f1', on(k === 1)); f.set('ru2', on(k >= 2)); f.set('f2', on(k >= 2));
    for (let j = 0; j < S.n; j++) { f.set(`ch:${j}`, rise(k >= 1)); f.set(`rh:${j}`, rise(k >= 1)); f.set(`dg:${j}`, rise(k >= 1)); }
    S.cells.forEach((c, q) => { if (!c.diag) { f.set(`z:${q}`, rise(k === 1)); f.set(`p:${q}`, rise(k >= 2)); } });
    f.set('wr', on(k >= 1)); f.set('oc', on(k >= 1)); f.set('ex', on(k >= 1));
    S.groups.forEach((_g, g) => { f.set(`br:${g}`, on(k >= 2)); f.set(`bl:${g}`, rise(k >= 2)); });
    if (S.purpose) { f.set('us', rise(k >= 3)); f.set('mn', rise(k >= 3)); }
    return f;
  };
  /** The place of an off-diagonal cell among the off-diagonal ones, row-major. @param {number} q */
  const rank = (q) => { const c = S.cells[q]; return c.i * (S.n - 1) + (c.j > c.i ? c.j - 1 : c.j); };
  /** @param {string} key @param {number} k @returns {import('../../../engine/widgets/frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a] = key.split(':'), i = Number(a);
    switch (kind) {
      case 'ti': return T(100);
      case 'co': return T(150);
      case 'fr': { const c = S.cells[i]; return T(250 + (c.i + c.j) * 40); }               // WP-104: the frames sweep in along the diagonal, before their layers (z and p start at 450)
      case 'ch': return T(150 + i * 70);
      case 'rh': return T(200 + i * 70);
      case 'dg': return T(350 + i * 70);
      case 'z': return k === 1 ? T(450 + rank(i) * 45) : T(0, 250);
      case 'p': return T(350 + rank(i) * 45);
      case 'wr': case 'oc': return T(900);
      case 'ex': return T(1000);
      case 'ru1': return k === 1 ? T(1100) : T(0, 250);
      case 'f1': return k === 1 ? T(1250) : T(0, 250);
      case 'br': return T(100);
      case 'bl': return T(250);
      case 'ru2': return T(600);
      case 'f2': return T(750);
      case 'us': return T(100);
      case 'mn': return T(450);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
