// @ts-check
// WP-104 (D-189, D-192, brief 12; the pictures of `chart-draw/plane`, pages "Critiquing" and "Compound critiques" of the I2RS w11 deck): the PURE geometry the two scenes share, no DOM and no params. Nothing here knows about cars: a plane is a rectangle with a
// domain on each axis; the cars are points; the things drawn round them (a letter, a badge, a legend box, an evidence box) have to stand where no other thing stands. The deck's own catalogue showed why this cannot be fixed by hand: the corner that is empty
// for the default cars holds Car M4 (the end of the walk) and Car D in the deck's, so every box is placed by a search over the obstacles that are really there, and the mode's rule refuses data that leaves no free place (planeLayoutProblems in plane-scene.js).
// Shapes are circles {k: 'c', x, y, r} and rectangles {k: 'r', x, y, w, h} in design px of the 1680 x 600 box. A gap is the distance between two shapes (negative when they overlap).

/** The step of a round tick grid for a span: 1, 2 or 5 times a power of ten, about `target` ticks. @param {number} span @param {number} [target] */
export function niceStep(span, target = 5) {
  const raw = span / target, mag = 10 ** Math.floor(Math.log10(raw)), f = raw / mag;
  return (f < 1.5 ? 1 : f < 3 ? 2 : f < 7 ? 5 : 10) * mag;
}

/**
 * The domain of an axis that holds `values` with `pad` of the span on both sides, and its round ticks (multiples of a nice step inside the domain).
 * @param {number[]} values @param {number} [pad] @returns {{lo: number, hi: number, ticks: number[]}}
 */
export function axisDomain(values, pad = 0.08) {
  const mn = Math.min(...values), mx = Math.max(...values), span = mx > mn ? mx - mn : Math.max(1, Math.abs(mn) * 0.1);
  const lo = mn - pad * span, hi = mx + pad * span, step = niceStep(hi - lo);
  const ticks = [];
  for (let t = Math.ceil(lo / step - 1e-9); t * step <= hi + 1e-9; t++) ticks.push(+(t * step).toPrecision(12));
  return { lo, hi, ticks };
}

/** @param {{lo: number, hi: number}} dom @param {number} a the pixel of `lo` @param {number} b the pixel of `hi` @returns {(v: number) => number} */
export const project = (dom, a, b) => (v) => a + ((v - dom.lo) / (dom.hi - dom.lo)) * (b - a);

/** @typedef {{k: 'c', x: number, y: number, r: number}} Circle @typedef {{k: 'r', x: number, y: number, w: number, h: number}} Rect @typedef {Circle|Rect} Shape */
/** @param {number} x @param {number} y @param {number} r @returns {Circle} */
export const circle = (x, y, r) => ({ k: 'c', x, y, r });
/** @param {number} x @param {number} y @param {number} w @param {number} h @returns {Rect} */
export const rect = (x, y, w, h) => ({ k: 'r', x, y, w, h });

/** The distance from a point to a rectangle (0 inside). @param {number} px @param {number} py @param {Rect} r */
const pointRect = (px, py, r) => Math.hypot(Math.max(r.x - px, 0, px - (r.x + r.w)), Math.max(r.y - py, 0, py - (r.y + r.h)));

/** The gap between two shapes: the distance between their edges, negative (-1 for two rectangles) when they overlap. @param {Shape} a @param {Shape} b */
export function gap(a, b) {
  if (a.k === 'c' && b.k === 'c') return Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r;
  if (a.k === 'c' && b.k === 'r') return pointRect(a.x, a.y, b) - a.r;
  if (a.k === 'r' && b.k === 'c') return pointRect(b.x, b.y, a) - b.r;
  const r1 = /** @type {Rect} */ (a), r2 = /** @type {Rect} */ (b);
  const dx = Math.max(r1.x - (r2.x + r2.w), r2.x - (r1.x + r1.w), 0), dy = Math.max(r1.y - (r2.y + r2.h), r2.y - (r1.y + r1.h), 0);
  return dx === 0 && dy === 0 ? -1 : Math.hypot(dx, dy);
}

/** The smallest gap between a shape and any of the others (Infinity when there are none). @param {Shape} s @param {Shape[]} others */
export const clearance = (s, others) => others.reduce((m, o) => Math.min(m, gap(s, o)), Infinity);

/** The point of a quadratic curve a - c - b at t. @param {number[]} a @param {number[]} c @param {number[]} b @param {number} t @returns {number[]} */
export const quadAt = (a, c, b, t) => [(1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0], (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1]];

/** The shapes (small circles) that stand for a curve a - c - b, one about every `step` px, ends included. @param {number[]} a @param {number[]} c @param {number[]} b @param {number} [r] @param {number} [step] @returns {Circle[]} */
export function sampleCurve(a, c, b, r = 5, step = 8) {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]) + Math.hypot(b[0] - c[0], b[1] - c[1]), n = Math.max(2, Math.ceil(len / step));
  return Array.from({ length: n + 1 }, (_, i) => { const p = quadAt(a, c, b, i / n); return circle(p[0], p[1], r); });
}

/**
 * The curve a leg takes from the dot `a` to the dot `b`: straight when no other dot is nearer than `dotGap` to it, otherwise a quadratic curve that sags to one side by the smallest fraction of its chord (0.22, 0.3, 0.4) that keeps `want` px
 * between it and every other shape, on the side that keeps more. The control point is the chord's middle moved by twice the sag along the normal, so the curve's middle is `sag` away from the chord.
 * `prefer` is a direction the bend should go when both sides have room (the plane's legend stands top left, so the legs bend down).
 * @param {number[]} a @param {number[]} b @param {Shape[]} others the dots (and anything else a leg must not touch) except the two ends @param {{dotGap?: number, want?: number, prefer?: number[]}} [o]
 * @returns {{c: number[], sag: number, side: number, clear: number}} `sag` 0 means straight
 */
export function legCurve(a, b, others, o = {}) {
  const dotGap = o.dotGap ?? 14, want = o.want ?? 20, dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const sc = Math.min(...sampleCurve(a, mid, b).map((p) => clearance(p, others)));
  if (sc >= dotGap) return { c: mid, sag: 0, side: 0, clear: sc };
  for (const f of [0.16, 0.22, 0.3, 0.4]) {
    const sag = f * len;
    /** @type {{c: number[], sag: number, side: number, clear: number, bias: number}|null} */
    let pick = null;
    for (const side of [1, -1]) {
      const c = [mid[0] + nx * 2 * sag * side, mid[1] + ny * 2 * sag * side], clear = Math.min(...sampleCurve(a, c, b).map((p) => clearance(p, others)));
      const bias = o.prefer ? nx * side * o.prefer[0] + ny * side * o.prefer[1] : 0;       // > 0: the normal of this side points the way the caller prefers the bend to go
      if (clear >= want && (!pick || bias > pick.bias + 1e-9 || (Math.abs(bias - pick.bias) <= 1e-9 && clear > pick.clear))) pick = { c, sag, side, clear, bias };
    }
    if (pick) return { c: pick.c, sag: pick.sag, side: pick.side, clear: pick.clear };
  }
  const side = 1, sag = 0.4 * len;
  return { c: [mid[0] + nx * 2 * sag * side, mid[1] + ny * 2 * sag * side], sag, side, clear: -1 };
}

/** The eight places round a dot, in the order of preference: up-right, down-right, up-left, down-left, up, down, right, left. */
export const DIRS8 = Object.freeze([[1, -1], [1, 1], [-1, -1], [-1, 1], [0, -1], [0, 1], [1, 0], [-1, 0]]);

/**
 * The rectangle of a label of size `w` x `h` beside the dot at (x, y) with radius `r`, in direction `dir` (one of DIRS8).
 * @param {number} x @param {number} y @param {number} r @param {number} w @param {number} h @param {number[]} dir @returns {Rect}
 */
export function labelRect(x, y, r, w, h, dir) {
  const [ux, uy] = dir, g = r + 3;
  return rect(ux > 0 ? x + g : ux < 0 ? x - g - w : x - w / 2, uy > 0 ? y + g : uy < 0 ? y - g - h : y - h / 2, w, h);
}

/**
 * Where a label goes round its dot: the first of the eight places (in the order of preference) whose gap to every other shape is at least `want` px, otherwise the one with the largest gap.
 * @param {number} x @param {number} y @param {number} r @param {number} w @param {number} h @param {Shape[]} others @param {number} [want] @returns {{rect: Rect, dir: number[], clear: number}}
 */
export function placeLabel(x, y, r, w, h, others, want = 10) {
  const all = DIRS8.map((dir) => { const rc = labelRect(x, y, r, w, h, dir); return { rect: rc, dir: [...dir], clear: clearance(rc, others) }; });
  return all.find((c) => c.clear >= want) ?? all.reduce((a, c) => (c.clear > a.clear ? c : a));
}

/**
 * The place of a box of size `w` x `h` inside `area`: the position nearest to the anchor corner (`'tl'`, `'tr'`, `'bl'`, `'br'`) on a grid of `grid` px whose gap to every obstacle is at least `want` px, inset by `inset` from the area's edges. Null when there is none.
 * @param {{x: number, y: number, w: number, h: number}} area @param {number} w @param {number} h @param {'tl'|'tr'|'bl'|'br'} anchor @param {Shape[]} obstacles @param {{want?: number, grid?: number, inset?: number}} [o] @returns {Rect|null}
 */
export function findFreeBox(area, w, h, anchor, obstacles, o = {}) {
  const want = o.want ?? 18, grid = o.grid ?? 6, inset = o.inset ?? 10;
  const x0 = area.x + inset, x1 = area.x + area.w - inset - w, y0 = area.y + inset, y1 = area.y + area.h - inset - h;
  if (x1 < x0 || y1 < y0) return null;
  const ax = anchor[1] === 'l' ? x0 : x1, ay = anchor[0] === 't' ? y0 : y1;
  /** @type {{x: number, y: number, d: number}[]} */
  const cands = [];
  /** The grid from one edge and the far edge itself (a box that fits only flush with the corner is found too). @param {number} a @param {number} b */
  const steps = (a, b) => { const v = []; for (let t = a; t <= b + 1e-9; t += grid) v.push(t); if (v[v.length - 1] < b - 1e-9) v.push(b); return v; };
  for (const y of steps(y0, y1)) for (const x of steps(x0, x1)) cands.push({ x, y, d: Math.abs(x - ax) + Math.abs(y - ay) });
  cands.sort((p, q) => p.d - q.d || p.y - q.y || p.x - q.x);
  for (const c of cands) { const r = rect(c.x, c.y, w, h); if (clearance(r, obstacles) >= want) return r; }
  return null;
}
