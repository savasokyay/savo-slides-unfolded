// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/budget`): the DOM of the budget bars, built from a scene (budget-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .bg; tokens only). Every part
// that appears or moves is registered under a key (`put`); the frames of budget-frames.js name the same keys. Alignment: the left labels start at x 0 (380 px), every bar starts at x 390 on ONE scale (what passes the budget line is hatched), the verdicts
// stand at x 1446 and the numbers of the second scene's columns at x 1020 and 1130, always the same kind of token at the same x.
import { h, s } from './frames.js';
import { renderFormula } from './formula.js';
import { fixedNum } from './w11-common.js';
import { BG, setRowY, priceText } from './budget-scene.js';

const MARK = { neg: 'M6 6L22 22M22 6L6 22', pos: 'M5 15L12 22L24 7' };
/** A cross or a tick as a small SVG. @param {Document} doc @param {'neg'|'pos'} role */
const mark = (doc, role) => { const v = s(doc, 'svg', { class: `bg-mark bg-mark-${role}`, viewBox: '0 0 28 28', 'aria-hidden': 'true', focusable: 'false' }); v.append(s(doc, 'path', { d: MARK[role] })); return v; };

/**
 * Build the budget picture into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./budget-scene.js').BudgetScene} S @param {Record<string, Record<string, string>>} W the mode's `labels`
 */
export function buildBudget(sc, S, W) {
  const { doc, box, put, add, say } = sc;
  /** A sum and the budget as a comparison, in both languages: "4,900 > 3,000". @param {number} sum @param {boolean} ok */
  const cmp = (sum, ok) => Object.fromEntries(['en', 'tr'].map((lang) => [lang, `${priceText(sum)[lang]} ${ok ? '≤' : '>'} ${priceText(S.budget)[lang]}`]));
  /** One option as a segment: its name and price (a name only when the segment is wide enough: `named`). @param {import('./budget-scene.js').Seg} g @param {Record<string, string>|null} name @param {string} cls */
  const segEl = (g, name, cls) => {
    const e = h(doc, 'div', `bg-seg ${cls}`.trim(), { 'data-gfx': 'border' });
    if (name) e.append(say(h(doc, 'div', ''), name));
    e.append(say(h(doc, 'b', ''), priceText(g.price)));
    return e;
  };
  // ---- the budget line with its label at the foot, the heading of the first scene and the counter ----
  const bl = put('bl', h(doc, 'div', 'bg-limit-wrap', { 'aria-hidden': 'true' }), `left:${S.lim}px;top:34px;width:0;height:540px`);
  add(h(doc, 'div', 'bg-limit'), 'left:0;top:0;height:504px', bl);
  const lab = h(doc, 'div', 'bg-limit-l');
  lab.append(say(h(doc, 'span', ''), W.budget), say(h(doc, 'b', ''), priceText(S.budget)));
  add(lab, 'left:-90px;top:-32px;width:180px;height:30px', bl);
  put('h1', say(h(doc, 'div', 'bg-head'), W.all), box(0, BG.H1_Y, BG.NAME_W, 34));
  const cnt = put('cnt', h(doc, 'div', 'bg-count'), box(BG.RIGHT + 50, 0, 180, 44));
  cnt.append(say(h(doc, 'b', ''), { en: '0', tr: '0' }), say(h(doc, 'span', ''), W.results));
  // ---- row 1: all the options in order, the running totals above the cuts, the overflow, the verdict ----
  S.options.forEach((o, j) => {
    put(`s:${j}`, segEl(o.seg, o.seg.w >= 96 ? o.label : o.label, o.hub ? 'bg-lux' : ''), box(o.seg.x, BG.ROW1_Y, o.seg.w, BG.ROW1_H));
    put(`tt:${j}`, say(h(doc, 'div', 'bg-total'), priceText(o.total)), box(o.totalX - 44, BG.ROW1_Y - 26, 88, 22));
  });
  put('ov', h(doc, 'div', 'bg-band', { 'data-gfx': 'border' }), box(S.lim, BG.ROW1_Y + BG.ROW1_H, S.overflowW, 14));
  /** The verdict at the right of a bar: a cross or a tick and the comparison. @param {string} key @param {boolean} ok @param {number} sum @param {number} y @param {number} hgt @param {Element} [parent] */
  const verdict = (key, ok, sum, y, hgt, parent) => {
    const v = h(doc, 'div', 'bg-verdict');
    v.append(mark(doc, ok ? 'pos' : 'neg'), say(h(doc, 'span', ''), cmp(sum, ok)));
    if (key) put(key, v, `left:${BG.RIGHT - 4}px;top:${y}px;width:230px;height:${hgt}px`, parent); else add(v, `left:${BG.RIGHT - 4}px;top:${y}px;width:230px;height:${hgt}px`, parent);
  };
  verdict('v1', false, S.total, BG.ROW1_Y, BG.ROW1_H);
  // ---- the conflicts ----
  put('h2', say(h(doc, 'div', 'bg-head'), W.conflicts), box(0, BG.H2_Y, 760, 34));
  /** One set row (a conflict or a repair): the label, the kept segments, the given-up ones (dashed), the overflow band, the verdict. @param {string} key @param {import('./budget-scene.js').SetRow} r @param {number} y @param {number} hgt @param {string} prefix */
  const setRow = (key, r, y, hgt, prefix) => {
    const g = put(key, h(doc, 'div', 'bg-row'), `left:0;top:${y}px;width:1680px;height:${hgt}px`);
    add(say(h(doc, 'div', 'bg-name'), prefix ? { en: `${W.giveUp.en}: ${r.label.en}`, tr: `${W.giveUp.tr}: ${r.label.tr}` } : r.label), box(0, 0, BG.NAME_W - 10, hgt), g);
    r.segs.forEach((x, idx) => add(segEl(x, idx === 0 && !prefix ? S.options[x.i].label : null, `bg-inline ${S.options[x.i].hub ? 'bg-lux ' : ''}${prefix ? 'bg-keep' : ''}`.trim()), box(x.x, 0, x.w, hgt), g));
    r.gone.forEach((x) => add(segEl(x, null, 'bg-inline bg-gone'), box(x.x, 0, x.w, hgt), g));
    if (!r.ok) add(h(doc, 'div', 'bg-band', { 'data-gfx': 'border' }), box(S.lim, hgt, Math.max(0, r.end - S.lim), 12), g);
    verdict('', r.ok, r.sum, 0, hgt, g);
  };
  S.conflicts.forEach((r, i) => setRow(`c:${i}`, r, setRowY(S, 'conflict', i), S.pitch - 14, ''));
  // ---- the repairs ----
  put('h3', say(h(doc, 'div', 'bg-head'), W.repairs), box(0, S.h3Y, 900, 34));
  put('offer', say(h(doc, 'div', 'bg-cap bg-cap-r'), W.offer), box(Math.round(S.lim) - BG.OFFER_AIR - BG.OFFER_W, S.h3Y + 4, BG.OFFER_W, 28));      // WP-104 (the user's last review, page 8): right-aligned, ending OFFER_AIR px before the budget line, never on it
  S.repairs.forEach((r, i) => setRow(`p:${i}`, r, setRowY(S, 'repair', i), S.pitch - 14, 'give'));
  // ---- scene 2: the reverse case, many results ----
  const rv = S.reverse;
  const cnt2 = put('cnt2', h(doc, 'div', 'bg-count bg-count-big'), box(0, 8, 520, 84));
  cnt2.append(say(h(doc, 'b', ''), { en: String(rv.total), tr: String(rv.total) }), say(h(doc, 'span', ''), W.carsLeft));
  const hd2 = put('hd2', h(doc, 'div', 'bg-heads2'), 'left:0;top:78px;width:1680px;height:26px');
  add(say(h(doc, 'span', 'bg-cap'), W.split), 'left:270px;top:0', hd2);
  add(say(h(doc, 'span', 'bg-cap'), W.entropy), 'left:1020px;top:0', hd2);
  rv.attrs.forEach((a, j) => {
    const y = BG.RE_ATTR_Y + j * BG.RE_PITCH, g = put(`ra:${j}`, h(doc, 'div', 'bg-ra'), `left:0;top:${y}px;width:1680px;height:60px`);
    add(say(h(doc, 'div', 'bg-name bg-name-b'), a.label), box(18, 0, 234, 60), g);          // 18 in: the ring around the best question (x 0, 4 px border, radius 16) must not cut the first letter (tour 2026-11-08)
    a.segs.forEach((x, q) => { const e = h(doc, 'div', `bg-ans bg-ans-${q % 4}`, { 'data-gfx': 'border' }); e.append(say(h(doc, 'b', ''), { en: String(a.counts[q]), tr: String(a.counts[q]) })); add(e, box(x.x, 8, Math.max(2, x.w), 44), g); });
    add(say(h(doc, 'b', 'bg-bits'), { en: fixedNum(a.bits, 3, 'en'), tr: fixedNum(a.bits, 3, 'tr') }), box(1000, 0, 100, 60), g);
    const track = h(doc, 'i', 'bg-track', { 'data-gfx': 'border' });
    put(`rb:${j}`, h(doc, 'i', 'bg-fill', { 'data-gfx': 'fill' }), `width:${(a.frac * 100).toFixed(2)}%`, track);
    add(track, box(1110, 21, 300, 18), g);
  });
  const by = BG.RE_ATTR_Y + rv.bestIdx * BG.RE_PITCH;
  put('best', h(doc, 'div', 'cg-hl', { 'aria-hidden': 'true', 'data-gfx': 'border' }), box(0, by - 4, 1426, 68));
  const ask = put('ask', h(doc, 'div', 'bg-ask'), box(1436, by + 6, 244, 48));
  ask.append(mark(doc, 'pos'), say(h(doc, 'span', ''), W.ask));
  const fm = h(doc, 'div', 'cg-fm', { 'data-gfx': 'border' });
  const f = say(h(doc, 'div', 'cg-fm-f'), rv.formula);
  renderFormula(doc, f);                                                       // D-174: symbol = fractions = value, written by the shared formula module
  fm.append(f);
  put('fm', fm, `left:64px;top:${BG.FM_Y}px;height:76px`);
}
