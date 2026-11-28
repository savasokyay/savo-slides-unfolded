// @ts-check
// WP-104 (D-189, brief 12; the picture of `table-highlight/cars`, view filter): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in filter-scene.js. Motion: opacity and transform only (D-039); a colour is never
// animated (a row that goes dim fades to 42 % opacity, a cell is struck by a line that grows over it). The key set is the same in every state; which keys exist depends on the scene only.
import { U, rise, on, pop, grow, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./filter-scene.js').FilterScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function filterFrames(S) {
  const last = S.n + 1;
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    S.rows.forEach((r, i) => {
      f.set(`rw:${i}`, { opacity: r.out >= 0 && k >= r.out + 1 ? '0.42' : '1' });
      if (r.out >= 0) { f.set(`st:${i}`, grow(k >= r.out + 1, 'x')); f.set(`xm:${i}`, rise(k >= r.out + 1)); }
      else { f.set(`hl:${i}`, on(k >= last)); f.set(`tk:${i}`, pop(k >= last)); }
    });
    S.chips.forEach((_c, j) => f.set(`ch:${j}`, rise(k >= j + 1)));
    S.counts.forEach((_c, j) => f.set(`cn:${j}`, on(j === S.n ? k >= S.n : k === j)));               // one layer per number: the one of the press shows (the last number stays for the explained list)
    f.set('adj', rise(k >= last));
    return f;
  };
  /** @param {string} key @param {number} k @returns {import('../../../engine/widgets/frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a] = key.split(':'), i = Number(a), r = S.rows[i];
    switch (kind) {
      case 'ch': return T(100);
      case 'st': return T(300 + r.rank * 60);
      case 'xm': return T(450 + r.rank * 60);
      case 'rw': return T(350 + r.rank * 60);
      case 'cn': return T(500);
      case 'hl': return T(100 + r.rank * 80);
      case 'tk': return T(300 + r.rank * 80);
      case 'adj': return T(800);
      default: return T(0);
    }
    void k;
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
