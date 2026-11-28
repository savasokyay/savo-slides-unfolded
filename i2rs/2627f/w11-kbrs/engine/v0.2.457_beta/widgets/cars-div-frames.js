// @ts-check
// WP-104 (D-189, brief 12; the picture of `cars/diversify`): the PURE frames and timing, no DOM (frame(k), timing(key, k), duration(k)); the six presses are told in cars-div-scene.js. Motion: opacity, transform and clipPath only (D-039); a colour is
// never animated (a row that goes grey fades to 35 % opacity). The key set is the same in every state; which keys exist depends on the scene only (a row that is chosen has a pick chip, a row that round 2 or 3 judges has the cells of that round).
import { U, rise, on, pop, grow, pressDuration } from './w07-common.js';
import { PRESS_DV, pickPress } from './cars-div-scene.js';

/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./cars-div-scene.js').DvScene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('./frames.js').Timing, duration: (k: number) => number}}
 */
export function diversifyFrames(S) {
  const P = PRESS_DV;
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    f.set('hd:s', rise(k >= P.rows)); f.set('tw', rise(k >= P.rows));
    f.set('hd:c', rise(k >= P.round2)); f.set('hc:1', rise(k >= P.round2)); f.set('hc:2', rise(k >= P.round3)); f.set('hd:d', rise(k >= P.round2)); f.set('hd:q', rise(k >= P.round2));
    f.set('sl', rise(k >= P.shortlist));
    if (S.cut < S.rows.length) f.set('cut', rise(k >= P.shortlist));
    f.set('lt', rise(k >= P.pick1));
    for (let j = 0; j < S.k; j++) { f.set(`sp:${j}`, rise(k >= P.pick1)); f.set(`slot:${j}`, rise(k >= pickPress(j + 1))); }
    S.rows.forEach((r, i) => {
      const grey = (!r.short && k >= P.shortlist) || (k === P.round2 && i !== S.c2) || (k === P.round3 && i !== S.c3);      // what the computation does not use goes grey; so does what the shortlist cuts
      f.set(`r:${i}`, on(k >= P.rows));                                    // WP-104: the line of the row comes with the row's car (press 1), so no skeleton of lines waits at state 0
      f.set(`g:${i}`, { opacity: grey ? '0.35' : '1' });
      f.set(`id:${i}`, rise(k >= P.rows)); f.set(`sm:${i}`, rise(k >= P.rows)); f.set(`fs:${i}`, grow(k >= P.rows, 'x'));
      if (r.pick) f.set(`pk:${i}`, pop(k >= pickPress(r.pick)));
      if (r.r2) { f.set(`c1:${i}`, rise(k >= P.round2)); f.set(`d2:${i}`, rise(k === P.round2)); f.set(`q2:${i}`, rise(k === P.round2)); f.set(`fq2:${i}`, grow(k === P.round2, 'x')); }
      if (r.r3) { f.set(`c2:${i}`, rise(k >= P.round3)); f.set(`d3:${i}`, rise(k >= P.round3)); f.set(`q3:${i}`, rise(k >= P.round3)); f.set(`fq3:${i}`, grow(k >= P.round3, 'x')); }
    });
    f.set('hl2', on(k === P.round2)); f.set('hl3', on(k === P.round3));
    f.set('fm2', rise(k === P.round2)); f.set('fm3', rise(k === P.round3));
    f.set('cost', rise(k >= P.cost));
    f.set('pu1', rise(k >= P.cost)); f.set('pu2', rise(k >= P.cost));       // the two lines of D-177 come with the cost box, after it
    return f;
  };
  /** @param {string} key @param {number} k @returns {import('./frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a] = key.split(':'), i = Number(a), row = S.rows[i];
    switch (kind) {
      case 'hd': return T(100);
      case 'hc': return T(200);
      case 'tw': return T(900);
      case 'id': return T(100 + i * 60);
      case 'r': return T(100 + i * 60);                          // WP-104: the row's line starts as its car does
      case 'sm': return T(160 + i * 60);
      case 'fs': return T(260 + i * 60, 520);
      case 'sl': return T(100);
      case 'cut': return T(250);
      case 'lt': return T(100);
      case 'sp': return T(150 + i * 80);
      case 'c1': case 'c2': return T(150 + i * 25);
      case 'd2': case 'd3': return T(450 + i * 25);
      case 'q2': case 'q3': return T(500 + i * 25);
      case 'fq2': case 'fq3': return T(560 + i * 25, 520);
      case 'hl2': case 'hl3': return k === P.round2 || k === P.round3 ? T(1450) : T(0);
      case 'fm2': case 'fm3': return k === P.round2 || k === P.round3 ? T(1600) : T(0);
      case 'pk': { const j = row.pick, base = k === P.pick1 ? 250 : 2000; return T(base + Math.max(0, j - 3) * 300); }
      case 'slot': { const j = i + 1, base = k === P.pick1 ? 550 : 2250; return T(base + Math.max(0, j - 3) * 300); }
      case 'g': return T(0);
      case 'cost': return T(100);
      case 'pu1': return T(300);
      case 'pu2': return T(500);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
