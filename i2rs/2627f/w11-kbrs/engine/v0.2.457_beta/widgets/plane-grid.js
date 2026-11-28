// @ts-check
// WP-104 (D-189, D-192, brief 12; the pictures of `chart-draw/plane`): the DOM of the two pages, built from a scene (plane-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .pl; tokens only).
// Every part that appears or moves is registered under a key (`put`); the frames of plane-frames.js name the same keys. A dot, a ring, a letter, a badge and a card are HTML boxes (so a pop scales them round their own centre); a leg, the axes and the loop are
// SVGs the size of the whole box, so each is one part that fades. A category is never colour alone (D-068): the walk is blue AND drawn as numbered arrows, the hatched corner carries its words, the dashed loop its caption.
import { h, s } from './frames.js';
import { typePicto } from './pictos.js';
import { PL } from './plane-scene.js';

/** An SVG the size of the whole box, nothing clipped, in the root. @param {Document} doc */
const wholeSvg = (doc) => { const v = s(doc, 'svg', { class: 'pn-svg', width: '1680', height: '600', viewBox: '0 0 1680 600', 'aria-hidden': 'true', focusable: 'false' }); v.style.cssText = 'left:0;top:0'; return v; };
/** @param {Element} parent @param {string} tag @param {Record<string, string|number>} attrs @param {string} [text] */
const el = (parent, tag, attrs, text) => { const e = s(parent.ownerDocument, tag, Object.fromEntries(Object.entries(attrs).map(([k, v]) => [k, String(v)]))); if (text !== undefined) e.textContent = text; parent.append(e); return e; };
/** A box with the given class at (x, y) of the given size (design px). @param {Document} doc @param {string} cls @param {number} x @param {number} y @param {number} w @param {number} hh */
const boxAt = (doc, cls, x, y, w, hh) => { const e = h(doc, 'div', cls); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; return e; };

/** WP-104 / D-214: the width of a tick label of 20 px type, per character (digits are tabular, 0.55 em), and the air between the turned title and the labels. */
export const AX = Object.freeze({ CHAR_W: 11, TITLE_GAP: 6, TITLE_HALF: 9, X_DY: 52 });
/**
 * Where the two titles of a plane stand (design px; pure, so it is tested by hand): the x title at the middle of the axis, 52 px under it; the y title centred along the axis (its middle is the middle of the plot's height), its middle line
 * TITLE_GAP + TITLE_HALF to the left of the widest tick label (the labels end 10 px left of the axis).
 * @param {{area: {x: number, y: number, w: number, h: number}, yTicks: Array<{text: Record<string, string>}>}} pl @returns {{x: {x: number, y: number}, y: {x: number, y: number}}}
 */
export function axisTitlePlaces(pl) {
  const { x, y, w, h: hh } = pl.area;
  const chars = Math.max(0, ...pl.yTicks.flatMap((t) => Object.values(t.text).map((s) => String(s).length)));
  return { x: { x: x + w / 2, y: y + hh + AX.X_DY }, y: { x: x - 10 - chars * AX.CHAR_W - AX.TITLE_GAP - AX.TITLE_HALF, y: y + hh / 2 } };
}

/**
 * The axes of a plane: the grid, the axis lines, the tick labels and the two titles, one SVG part.
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {{area: {x: number, y: number, w: number, h: number}, xTicks: any[], yTicks: any[], xTitle: Record<string, string>, yTitle: Record<string, string>}} pl @param {string} key
 */
export function buildAxes(sc, pl, key) {
  const { doc, put, say } = sc, v = wholeSvg(doc), { x, y, w, h: hh } = pl.area;
  for (const t of pl.xTicks) { el(v, 'line', { x1: t.p, y1: y, x2: t.p, y2: y + hh, class: 'pn-grid' }); say(/** @type {any} */ (el(v, 'text', { x: t.p, y: y + hh + 26, 'text-anchor': 'middle', class: 'pn-tick' })), t.text); }
  for (const t of pl.yTicks) { el(v, 'line', { x1: x, y1: t.p, x2: x + w, y2: t.p, class: 'pn-grid' }); say(/** @type {any} */ (el(v, 'text', { x: x - 10, y: t.p + 7, 'text-anchor': 'end', class: 'pn-tick' })), t.text); }
  el(v, 'path', { d: `M${x} ${y - 4}V${y + hh}H${x + w + 4}`, class: 'pn-axis' });
  // WP-104 / D-214 (the user's review of w11, pages 12 and 13): the title of an axis is read the way a chart is read. The x title is horizontal, centred under the axis; the y title is turned to read from bottom to top, stands left of the tick labels
  // (the axis's own side, the widest label and a gap of air away) and is centred along the axis. No arrow in the text: the turned title already says which way the axis goes.
  const mid = axisTitlePlaces(pl);
  say(/** @type {any} */ (el(v, 'text', { x: mid.x.x, y: mid.x.y, 'text-anchor': 'middle', class: 'pn-axt' })), pl.xTitle);
  say(/** @type {any} */ (el(v, 'text', { x: mid.y.x, y: mid.y.y, 'text-anchor': 'middle', transform: `rotate(-90 ${mid.y.x} ${mid.y.y})`, class: 'pn-axt' })), pl.yTitle);
  put(key, v, '');
}

/** A number-and-label button pill. @param {Document} doc @param {number} num @param {Record<string, string>} label @param {(el: HTMLElement, f: Record<string, string>) => void} say */
function buttonPill(doc, num, label, say) {
  const b = h(doc, 'div', 'pn-btn');
  const n = h(doc, 'span', 'pn-num');
  n.textContent = String(num);
  const t = h(doc, 'span', 'pn-btn-t');
  say(t, label);
  b.append(n, t);
  return b;
}

/**
 * Build the critique picture (page 12) into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./plane-scene.js').CritiqueScene} S
 */
export function buildCritique(sc, S) {
  const { doc, put, say } = sc;
  // ---- the cards on top, the buttons stacked beside the first one (press 1) ----
  S.cards.forEach((c, j) => {
    const card = boxAt(doc, 'pn-card', c.x, 0, PL.CARD.w, PL.CARD.h), left = h(doc, 'div', 'pn-card-l'), right = h(doc, 'div', 'pn-card-r');
    left.append(typePicto(doc, c.body), say(h(doc, 'span', 'pn-card-name'), c.name));
    for (const r of c.rows) right.append(say(h(doc, 'div', r.changed ? 'pn-v pn-v-chg' : 'pn-v'), r.text));
    card.append(left, right);
    put(`cd:${j}`, card, '');
  });
  S.stack.forEach((b, i) => put(`bs:${i}`, buttonPill(doc, b.num, b.label, say), `left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px`));
  // ---- between the cards: the arrow, the button pressed, the change ----
  S.legs.forEach((g) => {
    const w = g.bx - g.ax, v = s(doc, 'svg', { class: 'pn-svg', width: String(w), height: '20', viewBox: `0 0 ${w} 20`, 'aria-hidden': 'true', focusable: 'false' });
    v.style.cssText = `left:${g.ax}px;top:${g.y - 10}px`;
    el(v, 'line', { x1: 0, y1: 10, x2: w - 12, y2: 10, class: 'pn-leg' });
    el(v, 'path', { d: `M${w - 1} 10L${w - 15} 3L${w - 15} 17Z`, class: 'pn-head' });
    put(`ar:${g.step}`, v, '');
    put(`bt:${g.step}`, buttonPill(doc, g.num, g.label, say), `left:${g.ax + 2}px;top:${g.y - 48}px;width:${w - 4}px;height:38px`);
    put(`ch:${g.step}`, say(h(doc, 'div', 'pn-chip'), g.chip), `left:${g.ax + 4}px;top:${g.y + 16}px;width:${w - 8}px;height:36px`);
  });
  // ---- the plane: axes, every car as a dot, the walk's cars in blue and lettered, the ring on the shown car ----
  buildAxes(sc, S.plane, 'ax');
  S.dots.forEach((d, i) => put(`dt:${i}`, h(doc, 'div', 'pn-dot'), `left:${d.x - PL.R_DOT}px;top:${d.y - PL.R_DOT}px;width:${2 * PL.R_DOT}px;height:${2 * PL.R_DOT}px`));
  S.letters.forEach((l, j) => {
    const d = /** @type {any} */ (S.dots.find((q) => q.id === l.id));
    put(`rd:${j}`, h(doc, 'div', 'pn-dot pn-dot-route'), `left:${d.x - PL.R_ROUTE}px;top:${d.y - PL.R_ROUTE}px;width:${2 * PL.R_ROUTE}px;height:${2 * PL.R_ROUTE}px`);
    const t = h(doc, 'div', 'pn-let');
    t.textContent = l.id;
    put(`lt:${j}`, t, `left:${l.x}px;top:${l.y}px;width:${l.w}px;height:${l.h}px`);
  });
  put('ring', h(doc, 'div', 'pn-ring'), `left:${S.ring.x - S.ring.r}px;top:${S.ring.y - S.ring.r}px;width:${2 * S.ring.r}px;height:${2 * S.ring.r}px`);
  // ---- the legs on the plane and their numbers ----
  S.legs.forEach((g) => {
    const v = wholeSvg(doc);
    el(v, 'path', { d: g.d, class: 'pn-leg' });
    el(v, 'path', { d: g.head, class: 'pn-head' });
    put(`lg:${g.step}`, v, '');
    const b = h(doc, 'div', 'pn-bd');
    b.textContent = String(g.num);
    put(`bd:${g.step}`, b, `left:${g.badge.x - PL.R_BADGE}px;top:${g.badge.y - PL.R_BADGE}px;width:${2 * PL.R_BADGE}px;height:${2 * PL.R_BADGE}px`);
  });
  // ---- press 3: the dashed loop at the last car (the dot stays) with its caption, and the legend of the two kinds of critique ----
  const lv = wholeSvg(doc);
  el(lv, 'path', { d: S.loop.d, class: 'pn-loop' });
  el(lv, 'path', { d: S.loop.head, class: 'pn-head-ink' });
  put('lp', lv, '');
  const cr = S.loop.captionRect;
  put('lpc', say(h(doc, 'div', 'pn-cap'), S.loop.caption), `left:${cr.x}px;top:${cr.y}px;width:${cr.w}px;height:${cr.h}px`);
  if (S.legend.box) {
    const b = S.legend.box, lg = boxAt(doc, 'pn-panel', b.x, b.y, b.w, b.h);
    /** @param {number} y @param {'dir'|'rep'} kind @param {Record<string, string>} text */
    const row = (y, kind, text) => {
      const v = s(doc, 'svg', { class: 'pn-svg', width: '90', height: '30', viewBox: '0 0 90 30', 'aria-hidden': 'true', focusable: 'false' });
      v.style.cssText = `left:12px;top:${y}px`;
      if (kind === 'dir') { el(v, 'circle', { cx: 12, cy: 15, r: 7, class: 'pn-dot-svg' }); el(v, 'line', { x1: 24, y1: 15, x2: 58, y2: 15, class: 'pn-leg' }); el(v, 'path', { d: 'M70 15L57 8L57 22Z', class: 'pn-head' }); el(v, 'circle', { cx: 76, cy: 15, r: 9, class: 'pn-dot-route-svg' }); }
      else { el(v, 'circle', { cx: 40, cy: 15, r: 9, class: 'pn-dot-route-svg' }); el(v, 'path', { d: 'M56 6C80 -4 80 34 56 24', class: 'pn-loop' }); el(v, 'path', { d: 'M50 19L58 26L62 16Z', class: 'pn-head-ink' }); }
      lg.append(v);
      const t = say(h(doc, 'div', 'pn-lg-t'), text);
      t.style.cssText = `left:112px;top:${y}px`;
      lg.append(t);
    };
    row(6, 'dir', S.legend.directional);
    row(34, 'rep', S.legend.replacing);
    const ex = say(h(doc, 'div', 'pn-lg-t pn-lg-ex'), S.legend.example);
    ex.style.cssText = 'left:112px;top:62px';
    lg.append(ex);
    put('lgd', lg, '');
  }
  // ---- press 4: the gold sentence under the plane ----
  const gold = say(h(doc, 'div', 'pn-gold', { 'data-role': 'key' }), S.gold);
  put('gold', gold, `left:0;top:${PL.GOLD.y}px;width:1680px;height:${PL.GOLD.h}px`);
  // ---- press 5: the evidence box of the real log in the corner of the plane where no car stands ----
  if (S.evidence.box) {
    const b = S.evidence.box, ev = boxAt(doc, 'pn-panel', b.x, b.y, b.w, b.h);
    const title = say(h(doc, 'div', 'pn-ev-t'), S.evidence.title);
    title.style.cssText = 'left:14px;top:6px';
    ev.append(title);
    S.evidence.bars.forEach((bar, j) => {
      const col = j % 2, row = Math.floor(j / 2), x = 14 + col * 306, y = 44 + row * 36;
      const lab = say(h(doc, 'div', 'pn-ev-l'), bar.label);
      lab.style.cssText = `left:${x}px;top:${y}px;width:158px`;
      const track = h(doc, 'i', 'pn-track', { 'data-gfx': 'border' });
      track.style.cssText = `left:${x + 164}px;top:${y + 6}px;width:46px;height:18px`;
      const fill = h(doc, 'i', 'pn-fill', { 'data-gfx': 'fill' });
      fill.style.width = `${(bar.frac * 100).toFixed(2)}%`;
      put(`evb:${j}`, fill, '', track);
      const val = say(h(doc, 'div', 'pn-ev-v'), bar.text);
      val.style.cssText = `left:${x + 218}px;top:${y}px;width:60px`;
      ev.append(lab, track, val);
    });
    put('ev', ev, '');
  }
}

/**
 * One table (the fixed buttons or the mined ones): a title, then per row the base (the label, with its number when numbered), the stats (bar, share, the cars it reaches as letters) and, for the mined ones, the blue layer of a pressable button.
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {ReturnType<typeof import('./plane-compound.js').compoundScene>['fixed']} t @param {string} titleKey @param {Record<string, string>} title @param {string} rowKey @param {string} statsKey @param {string} barKey @param {string|null} onKey
 */
function buildTable(sc, t, titleKey, title, rowKey, statsKey, barKey, onKey) {
  const { doc, put, say } = sc;
  const ttl = say(h(doc, 'div', 'pn-title'), title);
  put(titleKey, ttl, `left:${t.x}px;top:0`);
  t.rows.forEach((r, i) => {
    const row = boxAt(doc, 'pn-row', t.x, r.y, t.w, r.h);
    if (onKey) { const n = h(doc, 'span', 'pn-num pn-num-l'); n.textContent = String(i + 1); n.style.cssText = 'left:14px;top:7px'; row.append(n); }
    const lab = say(h(doc, 'div', 'pn-row-l'), r.label);
    lab.style.cssText = `left:${t.labelX}px;top:0;width:${t.labelW}px;height:${r.h}px`;
    row.append(lab);
    put(`${rowKey}:${i}`, row, '');
    const stats = boxAt(doc, 'pn-stats', t.x, r.y, t.w, r.h);
    const track = h(doc, 'i', 'pn-track', { 'data-gfx': 'border' });
    track.style.cssText = `left:${t.barX}px;top:12px;width:70px;height:18px`;
    const fill = h(doc, 'i', 'pn-fill', { 'data-gfx': 'fill' });
    fill.style.width = `${(r.frac * 100).toFixed(2)}%`;
    put(`${barKey}:${i}`, fill, '', track);
    const pc = say(h(doc, 'div', 'pn-pct'), r.text);
    pc.style.cssText = `left:${t.pctX}px;top:0;width:62px;height:${r.h}px`;
    const strip = h(doc, 'div', 'pn-strip');
    strip.style.cssText = `left:${t.lettersX}px;top:3px;width:${t.strip}px;height:36px`;
    r.ids.forEach((id, q) => { const p = h(doc, 'div', 'pn-pill'); p.textContent = id; p.style.width = `${r.pillW[q]}px`; strip.append(p); });
    stats.append(track, pc, strip);
    put(`${statsKey}:${i}`, stats, '');
    if (onKey) put(`${onKey}:${i}`, boxAt(doc, 'pn-row pn-row-on', t.x, r.y, t.w, r.h), '');
  });
}

/**
 * Build the compound picture (page 13) into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./plane-compound.js').CompoundScene} S
 */
export function buildCompound(sc, S) {
  const { doc, put, say } = sc;
  buildTable(sc, S.fixed, 'ft', S.fixedTitle, 'fr', 'fs', 'fb', null);
  buildTable(sc, S.mined, 'mt', S.minedTitle, 'mr', 'ms', 'mb', 'mon');
  // ---- the plane: the first axes, then the trade-off axes; the same dots move from the one to the other ----
  buildAxes(sc, S.plane1, 'ax1');
  buildAxes(sc, S.plane2, 'ax2');
  const cx = S.cross, a = S.plane1.area, xh = wholeSvg(doc);
  el(xh, 'line', { x1: cx.x, y1: a.y, x2: cx.x, y2: a.y + a.h, class: 'pn-xh' });
  el(xh, 'line', { x1: a.x, y1: cx.y, x2: a.x + a.w, y2: cx.y, class: 'pn-xh' });
  put('xh', xh, '');
  S.dots.forEach((d, i) => { const r = d.cur ? 8 : PL.R_DOT; put(`dt:${i}`, h(doc, 'div', d.cur ? 'pn-dot pn-dot-cur' : 'pn-dot'), `left:${d.x1 - r}px;top:${d.y1 - r}px;width:${2 * r}px;height:${2 * r}px`); });
  S.letters.forEach((l, i) => { const t = h(doc, 'div', 'pn-let'); t.textContent = l.id; put(`lt:${i}`, t, `left:${l.x1}px;top:${l.y1}px;width:${l.w}px;height:${l.h}px`); });
  put('ring', h(doc, 'div', 'pn-ring pn-ring-key'), `left:${S.ring.x - S.ring.r}px;top:${S.ring.y - S.ring.r}px;width:${2 * S.ring.r}px;height:${2 * S.ring.r}px`);
  S.tags.forEach((t, q) => {
    const at = `left:${t.x - PL.R_TAG}px;top:${t.y - PL.R_TAG}px;width:${2 * PL.R_TAG}px;height:${2 * PL.R_TAG}px`;
    const base = h(doc, 'div', 'pn-tag'), top = h(doc, 'div', 'pn-tag pn-tag-on');
    base.textContent = String(t.num); top.textContent = String(t.num);
    put(`tg:${q}`, base, at); put(`tgo:${q}`, top, at);
  });
  // ---- press 5: the corner no car reaches, hatched, with its words ----
  if (S.hatch) {
    const b = S.hatch.box, c = S.hatch.chip;
    put('ht', boxAt(doc, 'pn-hatch', b.x, b.y, b.w, b.h), '');
    put('hl', say(h(doc, 'div', 'pn-hl'), S.hatch.label), `left:${c.x}px;top:${c.y}px;width:${c.w}px;height:${c.h}px`);
  }
  // ---- press 6: the evidence of the real study, a panel over the zone it dims ----
  const E = S.evidence, b = E.box, ev = boxAt(doc, 'pn-panel', b.x, b.y, b.w, b.h);
  const title = say(h(doc, 'div', 'pn-ev-t'), E.title);
  title.style.cssText = 'left:14px;top:8px';
  ev.append(title);
  E.bars.forEach((bar, j) => {
    const y = 8 + 28 + 8 + j * 36;
    const lab = say(h(doc, 'div', 'pn-ev-l'), bar.label);
    lab.style.cssText = `left:14px;top:${y}px;width:450px`;
    const track = h(doc, 'i', 'pn-track', { 'data-gfx': 'border' });
    track.style.cssText = `left:470px;top:${y + 6}px;width:180px;height:18px`;
    const fill = h(doc, 'i', 'pn-fill', { 'data-gfx': 'fill' });
    fill.style.width = `${(bar.frac * 100).toFixed(2)}%`;
    put(`evb:${j}`, fill, '', track);
    const val = say(h(doc, 'div', 'pn-ev-v'), bar.text);
    val.style.cssText = `left:664px;top:${y}px;width:120px`;
    ev.append(lab, track, val);
  });
  const ctx = say(h(doc, 'div', 'pn-ev-c'), E.context);
  ctx.style.cssText = `left:14px;top:${8 + 28 + 8 + E.bars.length * 36 + 8}px;width:${b.w - 28}px`;
  ev.append(ctx);
  put('ev', ev, '');
}
