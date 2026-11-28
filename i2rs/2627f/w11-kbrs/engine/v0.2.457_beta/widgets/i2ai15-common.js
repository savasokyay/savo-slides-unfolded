// @ts-check
// WP-108 (D-198, D-199: the ownership pattern of D-189 reaches the I2AI closing deck, AIMA chapters 28 and 29; design and previews in prototypes/i2ai-ch28-29/, binding order in its binding-proposal.md section 15): what the new modes of this deck share.
// Support module, not a widget: the modes are pipeline-agent.js, pipeline-rooms.js and pipeline-chain.js (pipeline), chart-series.js (chart-draw), table-levels.js (table-highlight) and compare-strip.js (compare), each with its own drawing module.
// Like w07-common.js and w11-common.js it holds the plumbing; the look is css/widgets-i2ai15.css (tokens only, prefix .i2-).
//
// A VIEW is drawn like the previews were (prototypes/i2ai-ch28-29/kit.js, the first draft of this file): the scene is a box of 1680 x 600 design pixels (w07-common `scene`), every part that appears is put under a key with the press it appears in (and the press it
// leaves in), and `stage(sc)` derives the two pure functions of an engine mode, `frame(k)` and `timing(key, k)`, from that table; w07-common `finish()` makes the steps (the Web Animations API, D-039). The texts are FRAGMENTS (`en`, `tr`) set through the
// scene's `say` (the player draws the language of the screen); nothing derived (a coordinate, a ratio, a count) is a param: the modes compute it.
import { frag, FRAGMENT, fragSchema, labelsSchema, fmt, num, scene, finish, glyph, W, H } from './w07-common.js';
import { fragFormulaProblems, withLayout } from './w11-common.js';
import { h, s } from './frames.js';
import { icon } from './pictos.js';

export { frag, FRAGMENT, fragSchema, labelsSchema, fmt, num, scene, finish, glyph, fragFormulaProblems, withLayout, icon, h, s, W, H };

/** @typedef {Array<{path: string, detail: string}>} Problems */
/** @typedef {ReturnType<typeof scene>} Scene */

// ---- the appearance of a part: the frame of a key in a press (opacity and transform only: D-039) ---------------------------------------------------------------------------------------------------------------------------------
/** The frames of the kinds of appearance; `on` is true while the part is shown (for `dim`: while it is dimmed). */
export const KIND = Object.freeze({
  fade: (/** @type {boolean} */ on) => ({ opacity: on ? '1' : '0' }),
  rise: (/** @type {boolean} */ on) => (on ? { opacity: '1', transform: 'translateY(0px)' } : { opacity: '0', transform: 'translateY(14px)' }),
  pop: (/** @type {boolean} */ on) => (on ? { opacity: '1', transform: 'scale(1)' } : { opacity: '0', transform: 'scale(0.6)' }),
  grow: (/** @type {boolean} */ on) => (on ? { opacity: '1', transform: 'scaleX(1)' } : { opacity: '0', transform: 'scaleX(0)' }),
  growY: (/** @type {boolean} */ on) => (on ? { opacity: '1', transform: 'scaleY(1)' } : { opacity: '0', transform: 'scaleY(0)' }),
  dim: (/** @type {boolean} */ on) => ({ opacity: on ? '0.3' : '1' }),
});
/** The time one part takes to appear (ms): the kit's U, so a view feels like the others. */
export const APPEAR_MS = 380;

/**
 * The press table of a view: each keyed part says in which presses it is shown (from press `from` up to, not including, `until`), and `frame(k)` and `timing(key, k)` follow from the table. A key may be registered once.
 * @param {Scene} sc
 */
export function stage(sc) {
  /** @type {Map<string, {from: number, until: number, kind: keyof typeof KIND, delay: number}>} */
  const regs = new Map();
  /**
   * Put a keyed part in the scene and say in which presses it is shown. An svg group that was drawn into a layer stays in that layer (`put` would move it to the root, a div, where it draws nothing).
   * @template {Element} E @param {string} key @param {E} el @param {string} css @param {number} from @param {number} [until] @param {keyof typeof KIND} [kind] @param {{delay?: number, parent?: Element}} [o] @returns {E}
   */
  const rv = (key, el, css, from, until = Infinity, kind = 'rise', o = {}) => {
    if (regs.has(key)) throw new Error(`i2ai15: the key "${key}" is used twice`);
    const inLayer = el.parentNode instanceof SVGElementCtor() ? el.parentNode : undefined;
    sc.put(key, el, css, o.parent ?? inLayer);
    regs.set(key, { from, until, kind, delay: o.delay ?? 0 });
    return el;
  };
  /** @param {number} k */
  const frame = (k) => new Map([...regs].map(([key, r]) => [key, KIND[r.kind](k >= r.from && k < r.until)]));
  /** @param {string} key @param {number} _k */
  const timing = (key, _k) => ({ start: regs.get(key)?.delay ?? 0, duration: APPEAR_MS });
  /** The keys, with their first and last press (for tests). */
  const table = () => new Map([...regs].map(([key, r]) => [key, { from: r.from, until: r.until, kind: r.kind, delay: r.delay }]));
  return { rv, frame, timing, table };
}
/** The SVG element class of the document the code runs in (a fake document in the tests has none: nothing is then an SVG group). */
function SVGElementCtor() { return typeof SVGElement === 'undefined' ? class {} : SVGElement; }

/**
 * `finish()` for a view built by a function of a scene: the scene, the view's own build (it returns `{n, ...stage}`), the steps.
 * @param {import('./kit.js').WidgetContext} ctx @param {string} cls the class of the root @param {(sc: Scene) => {n: number, frame: (k: number) => Map<string, Record<string, string>>, timing: (key: string, k: number) => import('./frames.js').Timing}} build
 * @returns {import('./kit.js').WidgetBuild}
 */
export function drawView(ctx, cls, build) {
  const sc = scene(ctx, cls);
  const b = build(sc);
  return finish(ctx, sc, b.n, b.frame, b.timing);
}

/** `left`, `top`, `width`, `height` in design px. @param {number} x @param {number} y @param {number} [w] @param {number} [hh] */
export const at = (x, y, w, hh) => `left:${x}px;top:${y}px${w === undefined ? '' : `;width:${w}px`}${hh === undefined ? '' : `;height:${hh}px`}`;

/** Set a text into an element: a fragment through the scene's `say`, a plain string (a number, a sign) as it is. @param {Scene} sc @param {HTMLElement|SVGElement} el @param {string|Record<string, string>|undefined} text */
function setIn(sc, el, text) {
  if (text === undefined) return el;
  if (typeof text === 'string') el.textContent = text;
  else sc.say(/** @type {HTMLElement} */ (el), text);
  return el;
}

/**
 * The drawing tools of a view, bound to its scene: boxes, svg shapes with texts, chips, cards, arrows. Every text argument is a fragment (or a plain string for a number or a sign).
 * @param {Scene} sc
 */
export function kit(sc) {
  const { doc } = sc;
  /** A div with a class, an optional text and css, added to the scene (or a parent). @param {string} cls @param {string|Record<string, string>} [text] @param {string} [css] @param {Element} [parent] @returns {HTMLElement} */
  const D = (cls, text, css = '', parent) => /** @type {HTMLElement} */ (sc.add(setIn(sc, h(doc, 'div', cls), text), css, parent));
  /** A div that is not yet placed (a card to put under a key). @param {string} cls @param {string|Record<string, string>} [text] */
  const box = (cls, text) => setIn(sc, h(doc, 'div', cls), text);
  /** The scene's svg layer (design px). */
  const layer = () => {
    const v = s(doc, 'svg', { class: 'i2-svg', viewBox: '0 0 1680 600', 'aria-hidden': 'true', focusable: 'false' });
    sc.add(v, '');
    return v;
  };
  /** An svg element with attributes, a class and an optional text, appended to `parent`. @param {Element} parent @param {string} tag @param {Record<string, string|number>} [attrs] @param {string} [cls] @param {string|Record<string, string>} [text] */
  const S = (parent, tag, attrs = {}, cls = '', text) => {
    const e = s(doc, tag, Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, String(v)])));
    if (cls) e.setAttribute('class', cls);
    setIn(sc, e, text);
    parent.append(e);
    return e;
  };
  /** A group with an arrow from (x1, y1) to (x2, y2): a line and a filled head (the body is at least twice the head long: the line has to be seen). @param {Element} parent @param {number} x1 @param {number} y1 @param {number} x2 @param {number} y2 @param {string} [cls] @param {number} [head] */
  const arrow = (parent, x1, y1, x2, y2, cls = '', head = 15) => {
    const g = S(parent, 'g');
    const a = Math.atan2(y2 - y1, x2 - x1), w = Math.PI / 7;
    S(g, 'line', { x1, y1, x2: x2 - (head - 3) * Math.cos(a), y2: y2 - (head - 3) * Math.sin(a) }, cls);
    S(g, 'path', { d: `M${x2} ${y2}L${x2 - head * Math.cos(a - w)} ${y2 - head * Math.sin(a - w)}L${x2 - head * Math.cos(a + w)} ${y2 - head * Math.sin(a + w)}Z` }, `arrowhead ${cls}`.trim());
    return g;
  };
  /** A polyline arrow along points (the last segment carries the head). @param {Element} parent @param {Array<[number, number]>} pts @param {string} [cls] */
  const route = (parent, pts, cls = '') => {
    const g = S(parent, 'g');
    const last = pts[pts.length - 1], prev = pts[pts.length - 2];
    const a = Math.atan2(last[1] - prev[1], last[0] - prev[0]), w = Math.PI / 7;
    const body = pts.slice(0, -1).concat([[last[0] - 12 * Math.cos(a), last[1] - 12 * Math.sin(a)]]);
    S(g, 'path', { d: `M${body.map((p) => p.join(' ')).join('L')}` }, cls);
    S(g, 'path', { d: `M${last[0]} ${last[1]}L${last[0] - 15 * Math.cos(a - w)} ${last[1] - 15 * Math.sin(a - w)}L${last[0] - 15 * Math.cos(a + w)} ${last[1] - 15 * Math.sin(a + w)}Z` }, `arrowhead ${cls}`.trim());
    return g;
  };
  /** A chip (not yet placed): kind is `term` (blue, a dot), `limit` (red, dashed, a cross), `way` (green, a tick), `key` (gold), `soft` (dashed) or none; `flow` puts it in a flow of chips instead of at a place. @param {string|Record<string, string>} text @param {string} [kind] @param {boolean} [flow] */
  const chip = (text, kind = '', flow = false) => {
    const e = h(doc, 'div', `i2-chip${flow ? ' flow' : ''}${kind ? ` ${kind}` : ''}`);
    if (kind === 'way') e.append(mark(doc, 'tick', 20));
    else if (kind === 'limit') e.append(mark(doc, 'cross', 18));
    else if (kind === 'term') e.append(mark(doc, 'dot', 18));
    e.append(setIn(sc, h(doc, 'span'), text));
    return e;
  };
  /** A panel with stacked lines of text, each with its own class and, when it needs one, its own css (a font size, a colour): `[class, text, css?]`. @param {string} cls @param {Array<[string, string|Record<string, string>, string?]>} lines @param {string} [css] */
  const stack = (cls, lines, css = '') => {
    const e = h(doc, 'div', cls);
    e.style.cssText += `;display:flex;flex-direction:column;justify-content:center;gap:4px;padding:10px 20px;${css}`;
    for (const [c, text, lineCss] of lines) { const l = setIn(sc, h(doc, 'div', c), text); l.style.position = 'static'; if (lineCss) l.style.cssText += `;${lineCss}`; e.append(l); }   // WP-108: a line may carry its own css
    return e;
  };
  /** The "What do we want?" card: a lamp and the page's own question (top right, 560 x 86, from the press the page names). @param {Record<string, string>} text */
  const wishCard = (text) => {
    const w = h(doc, 'div', 'i2-wish');
    w.append(icon(doc, 'lamp', 46), setIn(sc, h(doc, 'span'), text));
    return w;
  };
  return { doc, say: sc.say, D, box, layer, S, arrow, route, chip, stack, wishCard, mark: (/** @type {'tick'|'cross'|'dot'|'warn'} */ kind, size = 20) => mark(doc, kind, size) };
}

/** A tick, a cross, a dot or a warning sign, drawn small, for chips and lines (currentColor). @param {Document} doc @param {'tick'|'cross'|'dot'|'warn'} kind @param {number} [size] */
export function mark(doc, kind, size = 20) {
  const v = s(doc, 'svg', { class: `i2-mark ${kind}`, width: String(size), height: String(size), viewBox: '0 0 20 20', 'aria-hidden': 'true', focusable: 'false' });
  v.append(s(doc, 'path', { d: kind === 'tick' ? 'M3 11l5 5 9-11' : kind === 'cross' ? 'M4 4l12 12M16 4L4 16' : kind === 'warn' ? 'M10 3v9M10 16v1' : 'M10 10h.01', 'stroke-width': kind === 'dot' ? '6' : '2.6' }));
  return v;
}

// ---- schema helpers -----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
/** The text of a fragment without surrounding blanks, or '' (a missing text and an empty one are the same: none). @param {any} f */
export const textOf = (f) => (typeof f?.en === 'string' ? f.en.trim() : '');
/** The longest text of a fragment in characters, over its languages (what a layout rule measures against the room: the English and the Turkish text must both fit). @param {any} f */
export const longest = (f) => Math.max(0, ...Object.values(f ?? {}).map((t) => (typeof t === 'string' ? [...t].length : 0)));
/** Fit rules for a bundle of labels: a table key -> [pixels of room, pixels a character, lines]; the keys the bundle does not have are skipped. @param {any} labels @param {Record<string, number[]>} table @param {string} path @param {Problems} out */
export function fitLabels(labels, table, path, out) {
  for (const [key, [px, per, lines = 1]] of Object.entries(table)) if (labels?.[key]) fitProblem(labels[key], px, per, `${path}.${key}`, `the label "${key}"`, out, lines);
}
/** The problems of a bundle of labels: an empty English text, a formula that does not parse. @param {any} labels @param {string} path @param {Problems} out */
export function labelProblems(labels, path, out) {
  for (const key of Object.keys(labels ?? {})) {
    if (!textOf(labels[key])) out.push({ path: `${path}.${key}.en`, detail: 'is empty: a label needs its text' });
    fragFormulaProblems(labels[key], `${path}.${key}`, out);
  }
}
/** A text that must fit `lines` lines of `px` pixels at `perChar` pixels a character in every language: the problem, or none. @param {any} f @param {number} px @param {number} perChar @param {string} path @param {string} what @param {Problems} out @param {number} [lines] */
export function fitProblem(f, px, perChar, path, what, out, lines = 1) {
  const n = longest(f);
  if (n * perChar > px * lines) out.push({ path, detail: `${what} is ${n} characters: at about ${perChar} px a character it needs ${Math.round(n * perChar)} px and the room is ${lines === 1 ? `one line of ${px}` : `${lines} lines of ${px}`} px` });
}
