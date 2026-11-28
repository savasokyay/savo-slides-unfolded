// @ts-check
// WP-104 (D-189, D-191, brief 12; the picture of `pipeline/queries`, view ways: page 3 "two-ways" of the I2RS w11 deck, storyboard §3.3; the user chose candidate A, D-191): the PURE scene, no DOM. One need, two ways to say it, as a split scene: the constraint way on the left (the
// requirements take cars out of the catalogue), the case way on the right (the cars settle in rings round a target car by their similarity to it); under each its interaction loop; then the evidence of a real log and the gold sentence.
//   press 1  the need said twice (a sentence each side) on a scene split in the middle      press 2  left: the requirements take cars out of the catalogue (a chip each, the cars it takes out are dimmed, dashed and crossed), the count drops
//   press 3  right: the target car in the middle, the others in rings round it, nearest first (the similarity of w11-common.js, the weights of the mode)      press 4  the two loops under the two scenes (the decision "accept?" and the way back)
//   press 5  the evidence of the real log (bars)      press 6  the gold sentence
// Every number comes from the mode's own model (pipeline-queries.js `queriesModel`): who each requirement takes out, the survivors, the ranking and its rings of two. Where the cars stand on the rings is computed: the first angle with room (the cards of the rings and the target do
// not touch), so the same params give the same places.
import { queriesModel } from './pipeline-queries.js';
import { rect, clearance } from './plane-geometry.js';
import { pct } from './w07-common.js';

/** Design px of the 1680 x 600 box: the left scene x 0 to 800, the right x 880 to 1680 (the divider at 840); the need y 0 to 56; the scenes y 70 to 350; the loops y 362 to 482; the evidence left and the gold sentence right y 486 to 592. */
export const WY = Object.freeze({
  BUB_Y: 0, BUB_H: 56, HALF_W: 800, RIGHT_X: 880, DIV_X: 840, DIV_Y: 70, DIV_H: 270,
  CARD_W: 156, CARD_H: 96, GRID_X: 100, GRID_PITCH: 174, ROW0_Y: 76, ROW_PITCH: 108, CHIP_Y: 296, CHIP_H: 44, FUNNEL: { x: 14, y: 104 }, COUNT: { x: 0, y: 176, w: 96 },
  RING_C: { x: 1280, y: 205 }, RING_RX: [140, 235, 340], RING_RY: [50, 88, 114], SM_W: 104, SM_H: 66, T_W: 124, T_H: 76, CAP: { x: 1400, y: 322 },
  LOOP_Y: 362, NODE_Y: 396, NODE_W: 172, NODE_H: 62, NODE_PITCH: 196, EV_Y: 486, GOLD: { x: 880, y: 486, w: 800, h: 106 },
});

/**
 * @typedef {object} WaysScene
 * @property {'ways'} kind @property {number} presses @property {Array<{text: Record<string, string>, x: number, w: number}>} need the two sentences
 * @property {Array<{id: string, name: Record<string, string>, body: string, x: number, y: number, out: number, rank: number}>} left the catalogue cards; `out` the requirement (0-based) that takes it out, -1 for a survivor; `rank` its place among those the same requirement takes out
 * @property {Array<{label: Record<string, string>, x: number, y: number, w: number}>} chips the requirements @property {Record<string, string>} count "8 -> 3" @property {{id: string, name: Record<string, string>, body: string, x: number, y: number, w: number, h: number}} target
 * @property {Array<{id: string, name: Record<string, string>, body: string, x: number, y: number, w: number, h: number, ring: number}>} ring the cars round the target, nearest first @property {Array<{rx: number, ry: number}>} rings
 * @property {Array<{title: Record<string, string>, x: number, nodes: Array<{text: Record<string, string>, x: number, decision: boolean}>}>} loops
 * @property {{title: Record<string, string>, bars: Array<{label: Record<string, string>, text: Record<string, string>, frac: number}>}} evidence @property {Record<string, string>} gold
 * @property {{caption: Record<string, string>}} words
 */

/** The ways scene. @param {any} P the params of pipeline (with `queries`, view ways) @returns {WaysScene} */
export function waysScene(P) {
  const Q = P.queries, W = Q.ways, L = Q.labels, m = queriesModel(Q), by = new Map(Q.catalog.map((/** @type {any} */ c) => [c.id, c]));
  const car = (/** @type {string} */ id) => /** @type {any} */ (by.get(id));
  const outAt = new Map(); m.steps.forEach((s, i) => s.out.forEach((id) => outAt.set(id, i)));
  const left = W.cards.map((/** @type {string} */ id, /** @type {number} */ i) => ({
    id, name: car(id).name, body: car(id).body, x: WY.GRID_X + (i % 4) * WY.GRID_PITCH, y: WY.ROW0_Y + Math.floor(i / 4) * WY.ROW_PITCH, out: outAt.has(id) ? outAt.get(id) : -1, rank: 0,
  }));
  left.forEach((c, i) => { c.rank = left.slice(0, i).filter((q) => q.out === c.out).length; });
  const nfl = W.filters.length, cw = Math.floor((700 - (nfl - 1) * 12) / nfl);                                  // the requirements share the width of the cards (x 100 to 800), 12 px apart
  const chips = W.filters.map((/** @type {any} */ f, /** @type {number} */ j) => ({ label: f.label, x: WY.GRID_X + j * (cw + 12), y: WY.CHIP_Y, w: cw }));
  const countText = `${W.cards.length} → ${m.survivors.length}`;
  // ---- the rings: the cars of a ring (two, the last ring takes a single one) at the first angle where their cards touch no other and the target ----
  const C = WY.RING_C, tcard = car(W.target);
  const target = { id: W.target, name: tcard.name, body: tcard.body, x: C.x - WY.T_W / 2, y: C.y - WY.T_H / 2, w: WY.T_W, h: WY.T_H };
  // the model's rings are pairs, nearest first; a last ring of one car joins the ring before it (the draft's 2 + 2 + 3), so seven cars stand on three rings
  const drawn = m.rings.map((/** @type {string[]} */ r) => [...r]);
  if (drawn.length > 1 && drawn[drawn.length - 1].length === 1) drawn[drawn.length - 2].push(.../** @type {string[]} */ (drawn.pop()));
  const nr = drawn.length, spread = (/** @type {number[]} */ a) => Array.from({ length: nr }, (_v, r) => (nr === 1 ? (a[0] + a[a.length - 1]) / 2 : a[0] + (r * (a[a.length - 1] - a[0])) / (nr - 1)));   // the rings are spread evenly between the inner and the outer radius
  const rx = spread(WY.RING_RX), ry = spread(WY.RING_RY);
  /** @type {any[]} */ const ring = [], placed = [rect(target.x, target.y, target.w, target.h)];
  drawn.forEach((ids, r) => ids.forEach((id, j) => {
    const base = ids.length === 1 ? 150 : (j * 360) / ids.length, c = car(id);
    /** @type {{a: number, rc: any, clear: number}|null} */ let best = null;
    for (let step = 0; step < 36; step++) {
      const deg = (base + r * 40 + step * 10) % 360, a = (deg * Math.PI) / 180, cx = C.x + rx[r] * Math.cos(a), cy = C.y - ry[r] * Math.sin(a);
      const rc = rect(cx - WY.SM_W / 2, cy - WY.SM_H / 2, WY.SM_W, WY.SM_H), inside = rc.x >= WY.RIGHT_X && rc.x + rc.w <= WY.RIGHT_X + WY.HALF_W && rc.y >= WY.DIV_Y - 8 && rc.y + rc.h <= WY.LOOP_Y - 6, clear = inside ? clearance(rc, placed) : -99;
      if (!best || clear > best.clear) best = { a: deg, rc, clear };
      if (clear >= 10) { best = { a: deg, rc, clear }; break; }
    }
    const rc = /** @type {any} */ (best).rc;
    placed.push(rc);
    ring.push({ id, name: c.name, body: c.body, x: rc.x, y: rc.y, w: rc.w, h: rc.h, ring: r });
  }));
  const loops = W.loops.map((/** @type {any} */ lp, /** @type {number} */ k) => ({
    title: lp.title, x: k === 0 ? 0 : WY.RIGHT_X, nodes: lp.nodes.map((/** @type {any} */ n, /** @type {number} */ i) => ({ text: n, x: 10 + i * WY.NODE_PITCH, decision: i === 2 })),
  }));
  const E = W.evidence, top = Math.max(...E.bars.map((/** @type {any} */ b) => b.value));
  return {
    kind: 'ways', presses: 6, need: [{ text: W.needs.constraint, x: 0, w: WY.HALF_W }, { text: W.needs.example, x: WY.RIGHT_X, w: WY.HALF_W }], left, chips, count: { en: countText, tr: countText }, target, ring,
    rings: Array.from({ length: nr }, (_v, r) => ({ rx: rx[r], ry: ry[r] })), loops,
    evidence: { title: E.title, bars: E.bars.map((/** @type {any} */ b) => ({ label: b.label, text: pct(b.value, 0), frac: b.value / top })) }, gold: W.gold, words: { caption: L.nearest },
  };
}

/**
 * What the layout needs of the params that the schema cannot say: the cards of the rings found a place (a car whose card touches another is refused with its id), and every loop has four nodes with the decision third. Pure.
 * @param {any} P @returns {Array<{path: string, detail: string}>}
 */
export function waysLayoutProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const S = waysScene(P), all = [rect(S.target.x, S.target.y, S.target.w, S.target.h), ...S.ring.map((c) => rect(c.x, c.y, c.w, c.h))];
  S.ring.forEach((c, i) => { if (clearance(rect(c.x, c.y, c.w, c.h), all.filter((_q, j) => j !== i + 1)) < 4) out.push({ path: '$.queries.ways.cards', detail: `leave no place for the card of ${c.id} on its ring: use fewer cars (the rings hold eight)` }); });
  return out;
}
