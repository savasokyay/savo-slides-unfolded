// @ts-check
// WP-104 (D-189, D-192, brief 12; the pictures of `chart-draw/plane`): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the presses are told in plane-scene.js. Motion: opacity and transform only (D-039); a colour is never animated
// (a state that changes colour is a second layer that fades in over the first). The key set is the same in every state; which keys exist depends on the scene only.
import { U, rise, on, pop, grow, pressDuration } from './w07-common.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/** The press of the page-12 parts. The cars and the critiques of the walk all come in press 2, one after the other. */
export const PRESS_CR = Object.freeze({ shown: 1, walk: 2, kinds: 3, gold: 4, evidence: 5 });

/**
 * The frames of the critique picture (page 12).
 * @param {import('./plane-scene.js').CritiqueScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('./../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function critiqueFrames(S) {
  const P = PRESS_CR, nCars = S.cards.length, nLegs = S.legs.length;
  /** The press in which the j-th car of the walk (0 = the shown car) comes. @param {number} j */
  const carPress = (j) => (j === 0 ? P.shown : P.walk);
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    f.set('ax', rise(k >= P.shown));
    S.dots.forEach((_d, i) => f.set(`dt:${i}`, pop(k >= P.shown)));
    for (let j = 0; j < nCars; j++) { f.set(`rd:${j}`, pop(k >= carPress(j))); f.set(`lt:${j}`, rise(k >= carPress(j))); f.set(`cd:${j}`, rise(k >= carPress(j))); }
    f.set('ring', on(k === P.shown));
    S.stack.forEach((_b, b) => f.set(`bs:${b}`, rise(k === P.shown)));
    for (let j = 1; j <= nLegs; j++) { f.set(`ar:${j}`, rise(k >= P.walk)); f.set(`bt:${j}`, rise(k >= P.walk)); f.set(`ch:${j}`, rise(k >= P.walk)); f.set(`lg:${j}`, on(k >= P.walk)); f.set(`bd:${j}`, pop(k >= P.walk)); }
    f.set('lp', on(k >= P.kinds)); f.set('lpc', rise(k >= P.kinds)); f.set('lgd', rise(k >= P.kinds));
    f.set('gold', rise(k >= P.gold));
    f.set('ev', rise(k >= P.evidence));
    S.evidence.bars.forEach((_b, j) => f.set(`evb:${j}`, grow(k >= P.evidence, 'x')));
    return f;
  };
  /** The start of step j (1-based) of the walk in press 2: each critique brings its button and arrow, then its number, its card and its car's dot together. @param {number} j */
  const base = (j) => 300 + (j - 1) * 750;
  /** @param {string} key @param {number} k @returns {import('./../../../engine/widgets/frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a] = key.split(':'), i = Number(a);
    switch (kind) {
      case 'ax': return T(100);
      case 'dt': return T(150 + i * 40);
      case 'rd': return i === 0 ? T(600) : T(base(i) + 500);
      case 'lt': return i === 0 ? T(660) : T(base(i) + 560);
      case 'cd': return i === 0 ? T(100) : T(base(i) + 350);
      case 'ring': return T(700);
      case 'bs': return k === P.shown ? T(200 + i * 120) : T(0, 220);
      case 'ar': case 'bt': return T(base(i));
      case 'lg': return T(base(i) + 60);
      case 'ch': return T(base(i) + 250);
      case 'bd': return T(base(i) + 300);
      case 'lp': return T(100);
      case 'lpc': return T(250);
      case 'lgd': return T(450);
      case 'gold': return T(100);
      case 'ev': return T(100);
      case 'evb': return T(350 + i * 90, 520);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}

/** The press of the page-13 parts. */
export const PRESS_CP = Object.freeze({ fixed: 1, cars: 2, mined: 3, buttons: 4, tradeoff: 5, evidence: 6 });
/** The keys of the plane (they leave when the evidence comes) and of the tables (they glide down to make one centred group with the panel, D-193). */
const PLANE_KINDS = ['ax2', 'dt', 'lt', 'ring', 'ht', 'hl'], TABLE_KINDS = ['ft', 'fr', 'fs', 'mt', 'mr', 'ms', 'mon'];

/**
 * The frames of the compound picture (page 13).
 * @param {import('./plane-compound.js').CompoundScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('./../../../engine/widgets/frames.js').Timing, duration: (k: number) => number}}
 */
export function compoundFrames(S) {
  const P = PRESS_CP, nf = S.fixed.rows.length, nm = S.mined.rows.length;
  /** The style of a part in press 6: a plane part leaves (opacity 0), a table part glides down by `shift`. @param {string} kind @param {number} k @param {Record<string, string>} st */
  const d = (kind, k, st) => {
    if (k < P.evidence) return st;
    let o = st;
    if (PLANE_KINDS.includes(kind)) o = { ...o, opacity: '0' };
    if (TABLE_KINDS.includes(kind)) o = { ...o, transform: `translateY(${S.shift}px)` };
    return o;
  };
  const px = (/** @type {number} */ v) => `${v.toFixed(1)}px`;
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    f.set('ft', d('ft', k, rise(k >= P.fixed)));
    for (let i = 0; i < nf; i++) { f.set(`fr:${i}`, d('fr', k, rise(k >= P.fixed))); f.set(`fs:${i}`, d('fs', k, rise(k >= P.cars))); f.set(`fb:${i}`, grow(k >= P.cars, 'x')); }
    f.set('mt', d('mt', k, rise(k >= P.mined)));
    for (let i = 0; i < nm; i++) { f.set(`mr:${i}`, d('mr', k, rise(k >= P.mined))); f.set(`ms:${i}`, d('ms', k, rise(k >= P.mined))); f.set(`mb:${i}`, grow(k >= P.mined, 'x')); f.set(`mon:${i}`, d('mon', k, { ...on(k >= P.buttons), transform: 'translateY(0px)' })); }
    f.set('ax1', on(k >= P.fixed && k < P.tradeoff)); f.set('ax2', d('ax2', k, on(k >= P.tradeoff)));
    const moved = k >= P.tradeoff;
    S.dots.forEach((dt, i) => {
      const shown = i === 0 ? k >= P.fixed : k >= P.cars;
      f.set(`dt:${i}`, d('dt', k, { opacity: shown ? '1' : '0', transform: `translate(${px(moved ? dt.x2 - dt.x1 : 0)}, ${px(moved ? dt.y2 - dt.y1 : 0)}) scale(${shown ? 1 : 0.55})` }));
      const l = S.letters[i];
      f.set(`lt:${i}`, d('lt', k, { opacity: shown ? '1' : '0', transform: `translate(${px(moved ? l.x2 - l.x1 : 0)}, ${px((moved ? l.y2 - l.y1 : 0) + (shown ? 0 : 14))})` }));
    });
    f.set('ring', d('ring', k, { opacity: k >= P.fixed ? '1' : '0', transform: `translate(${px(moved ? S.ring.dx : 0)}, ${px(moved ? S.ring.dy : 0)})` }));
    f.set('xh', on(k >= P.fixed && k < P.tradeoff));
    S.tags.forEach((_t, q) => { f.set(`tg:${q}`, on(k >= P.mined && k < P.tradeoff)); f.set(`tgo:${q}`, on(k >= P.buttons && k < P.tradeoff)); });
    f.set('ht', d('ht', k, on(k >= P.tradeoff))); f.set('hl', d('hl', k, rise(k >= P.tradeoff)));
    f.set('ev', rise(k >= P.evidence));
    S.evidence.bars.forEach((_b, j) => f.set(`evb:${j}`, grow(k >= P.evidence, 'x')));
    return f;
  };
  /** @param {string} key @param {number} k @returns {import('./../../../engine/widgets/frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a] = key.split(':'), i = Number(a);
    if (k === P.evidence && PLANE_KINDS.includes(kind)) return T(0, 400);                                // the plane leaves in 400 ms
    if (k === P.evidence && TABLE_KINDS.includes(kind)) return T(0, 600);                               // the tables glide down in 600 ms
    switch (kind) {
      case 'ft': return T(100);
      case 'fr': return T(200 + i * 100);
      case 'ax1': return k === P.tradeoff ? T(100, 500) : T(100);
      case 'ax2': return T(100, 500);
      case 'dt': return k === P.tradeoff ? T(150, 700) : i === 0 ? T(500) : T(100 + i * 70);
      case 'lt': return k === P.tradeoff ? T(150, 700) : i === 0 ? T(650) : T(200 + i * 70);
      case 'ring': return k === P.tradeoff ? T(150, 700) : T(600);
      case 'xh': return k === P.tradeoff ? T(0, 300) : T(750);
      case 'fs': return T(400 + i * 150);
      case 'fb': return T(520 + i * 150, 520);
      case 'mt': return T(100);
      case 'mr': return T(250 + i * 200);
      case 'ms': return T(400 + i * 200);
      case 'mb': return T(500 + i * 200, 520);
      case 'tg': return k === P.tradeoff ? T(0, 300) : T(900 + i * 40);
      case 'tgo': return k === P.tradeoff ? T(0, 300) : T(100 + i * 40);
      case 'mon': return T(100 + i * 120);
      case 'ht': return T(800);
      case 'hl': return T(1000);
      case 'ev': return T(450);                                                                      // the panel waits for the plane to leave
      case 'evb': return T(700 + i * 100, 520);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
