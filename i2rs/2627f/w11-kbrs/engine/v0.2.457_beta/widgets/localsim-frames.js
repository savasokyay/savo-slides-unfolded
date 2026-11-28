// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/local-sim`, view numeric): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in localsim-scene.js: panel i comes in press i + 1, the alpha curves in the press after
// the last panel. Motion: opacity, transform and clipPath only (D-039); a colour is never animated (a panel that dims fades to 35 % opacity). The key set is the same in every state.
import { U, rise, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });
/**
 * A curve that is drawn from the left: its box is clipped from the right and opens. Only the right inset moves, and it moves between two PERCENTAGES (100% -> 0%); the other three keep the same 12 px margin in both states. A pixel value against a percentage
 * (-12px -> 100%) is interpolated as a calc() and commitStyles writes that calc() back, so a step that was played would not equal the final state of the pure frame ("inset(-12px calc(0% - 12px) -12px -12px)" against "inset(-12px)"; the harness row w:chart-draw:7 caught it).
 * @param {boolean} b
 */
const draw = (b) => ({ opacity: '1', clipPath: b ? 'inset(-12px 0% -12px -12px)' : 'inset(-12px 100% -12px -12px)' });

/**
 * @param {import('./localsim-scene.js').LocalScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('./frames.js').Timing, duration: (k: number) => number}}
 */
export function localSimFrames(S) {
  const n = S.panels.length, alphaPress = n + 1;
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    S.panels.forEach((_p, i) => {
      const on_ = k >= i + 1, dim = k >= alphaPress && S.alpha.length > 0 && i !== S.nib;      // the panels that the alpha curves are not about step back
      f.set(`pg:${i}`, { opacity: on_ ? (dim ? '0.35' : '1') : '0' });
      f.set(`cv:${i}`, on_ ? draw(true) : draw(false));
      for (const key of ['hd', 'at', 'ax', 'tg', 'vl', 'fm', 'us', 'mn']) f.set(`${key}:${i}`, rise(on_));
    });
    if (S.alpha.length) {
      S.alpha.forEach((_a, j) => { f.set(`al:${j}`, k >= alphaPress ? draw(true) : draw(false)); f.set(`all:${j}`, rise(k >= alphaPress)); });
    }
    return f;
  };
  /** @param {string} key @param {number} k @returns {import('./frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a] = key.split(':'), j = Number(a);   // k is not needed: a part comes at the same time in its own press
    switch (kind) {
      case 'hd': return T(100);
      case 'at': return T(200);
      case 'ax': return T(250);
      case 'cv': return T(400, 700);
      case 'tg': return T(900);
      case 'vl': return T(1100);
      case 'fm': return T(1400);
      case 'us': return T(1900);
      case 'mn': return T(2150);
      case 'al': return T(300 + j * 500, 800);
      case 'all': return T(900 + j * 500);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
