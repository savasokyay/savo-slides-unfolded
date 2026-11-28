// @ts-check
// WP-104 (D-189, brief 12; the pictures of `cars/utility` and `cars/similarity`): the PURE frames and timing of the two pictures, no DOM (the same split as w07's `<mode>Model`: frame(k), timing(key, k), duration(k)). Motion: opacity, transform and
// clipPath only (D-039); a colour is never animated (a row that goes grey fades to 35 % opacity).
//
// utility, five presses (page 7):
//   1 rows      the column heads (right above the table, WP-104), then the five cars row by row, each row's line with its car, with their scores (a number and a bar that grows from the left); state 0 is empty
//   2 weights   the importance of each dimension, a pill ABOVE each head (WP-104: the heads touch the table, the pills stand over them)
//   3 compute   one car's sum as a computation (symbol = numbers = value, D-174) in a framed box under the table; its row is ringed, the other rows go grey (what the formula does not use turns grey)
//   4 rank      the formula leaves, the rows come back to full colour, the total bars grow (one segment per dimension: score x importance), the totals and the rank badges arrive and the rows take their order; the value is not on the page twice
//   5 purpose   the two lines of D-177: what the measure is for, what it means in a recommender
// similarity, six presses (page 9):
//   1 target    the column heads and the pinned target row (the car the buyer knows, its values), tagged `t`
//   2 cars      the candidates' rows with their raw values
//   3 bars      the similarity of each value to the target's, a bar per attribute that grows from the left
//   4 compute   the weights (a pill per attribute and "= 1": they add up to 1), one candidate's weighted sum as a computation; its row ringed and tagged `c` (the tags stand in the formula `sim(t, c)`), the other rows grey
//   5 rank      as in utility: the formula and the tag leave, the total bars, totals, rank badges, the rows in order (nearest first)
//   6 purpose   the two lines of D-177
import { U, NONE, rise, on, pop, grow, pressDuration } from './w07-common.js';
import { shiftOf } from './cars-scene.js';

/** The press in which each part comes. `sub` (the raw values over the bars) exists in similarity only. */
export const PRESS = Object.freeze({
  utility: { head: 1, id: 1, sub: 99, cell: 1, weights: 2, compute: 3, rank: 4, purpose: 5 },
  similarity: { head: 1, target: 1, id: 2, sub: 2, cell: 3, weights: 4, compute: 4, rank: 5, purpose: 6 },
});
/** @param {number} start @param {number} [duration] */
const T = (start, duration = U) => ({ start, duration });

/**
 * @param {import('./cars-scene.js').Scene} S
 * @returns {{n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('./frames.js').Timing, duration: (k: number) => number}}
 */
export function carsFrames(S) {
  const p = /** @type {Record<string, number>} */ (PRESS[S.kind]), n = S.rows.length, m = S.columns.length;
  /** @param {number} k */
  const frame = (k) => {
    /** @type {Map<string, Record<string, string>>} */
    const f = new Map();
    for (let j = 0; j < m; j++) { f.set(`hd:${j}`, rise(k >= p.head)); f.set(`w:${j}`, rise(k >= p.weights)); }
    if (S.target) { f.set('tg', rise(k >= p.target)); f.set('lt', rise(k >= p.target)); }
    if (S.computeMark) f.set('lc', on(k === p.compute));
    if (S.weightSum) f.set('wsum', rise(k >= p.weights));
    f.set('hl', on(k === p.compute));
    f.set('fm', rise(k === p.compute));
    f.set('th', rise(k >= p.rank));
    for (let i = 0; i < n; i++) {
      const shift = shiftOf(S, i);
      f.set(`r:${i}`, { ...on(k >= p.id), transform: k >= p.rank && shift !== 0 ? `translateY(${shift}px)` : NONE });      // WP-104: the row (its line) comes WITH its content, in the press of its id, so state 0 is empty and no skeleton of lines stands there waiting; the rank press moves it as before
      f.set(`g:${i}`, { opacity: k === p.compute && i !== S.computeIdx ? '0.35' : '1' });
      f.set(`id:${i}`, rise(k >= p.id));
      for (let j = 0; j < m; j++) {
        if (S.rows[i].subs) f.set(`sub:${i}:${j}`, rise(k >= p.sub));
        f.set(`cell:${i}:${j}`, rise(k >= p.cell));
        f.set(`fill:${i}:${j}`, grow(k >= p.cell, 'x'));
      }
      f.set(`bar:${i}`, { clipPath: k >= p.rank ? 'inset(0px 0% 0px 0px)' : 'inset(0px 100% 0px 0px)' });
      f.set(`tv:${i}`, rise(k >= p.rank));
      f.set(`rk:${i}`, pop(k >= p.rank));
    }
    f.set('pu1', rise(k >= p.purpose));
    f.set('pu2', rise(k >= p.purpose));
    return f;
  };
  /** @param {string} key @param {number} k @returns {import('./frames.js').Timing} */
  const timing = (key, k) => {
    const [kind, a, b] = key.split(':'), i = Number(a), j = Number(b), utility = S.kind === 'utility';
    switch (kind) {
      case 'hd': return T(100);
      case 'tg': return T(200);
      case 'lt': return T(200);
      case 'id': return T(200 + i * 100);
      case 'sub': return T(300 + i * 100 + j * 40);
      case 'cell': return utility ? T(300 + i * 100 + j * 40) : T(100 + i * 120 + j * 50);
      case 'fill': return utility ? T(420 + i * 100 + j * 40, 520) : T(220 + i * 120 + j * 50, 520);
      case 'w': return T(100 + i * 100);                       // the key is `w:<column>`: the column is the first index
      case 'wsum': return T(100 + m * 100);
      case 'hl': return k === p.compute ? T(250) : T(0);
      case 'lc': return k === p.compute ? T(350) : T(0);
      case 'fm': return k === p.compute ? T(450) : T(0);
      case 'g': return T(0);
      case 'th': return T(450);
      case 'bar': return T(250 + i * 70, 520);
      case 'tv': return T(650 + i * 70);
      case 'r': return k === p.id ? T(200 + i * 100) : T(1050, 520);                       // WP-104: the row's line fades in with its car (as 'id'); the rank press is the move, as before
      case 'rk': return T(1450);
      case 'pu1': return T(100);
      case 'pu2': return T(300);
      default: return T(0);
    }
  };
  return { n: S.presses, frame, timing, duration: (k) => pressDuration(k, frame, timing) };
}
