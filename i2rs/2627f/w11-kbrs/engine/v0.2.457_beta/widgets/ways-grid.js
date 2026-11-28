// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view ways): the DOM of page 3 built from a scene (ways-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .qy; tokens only).
// Every part that appears is registered under a key (`put`); the frames of ways-frames.js name the same keys. A car is a card (silhouette over the name); a car that is taken out has a second layer over its card (a veil, a dashed frame, a cross).
import { h, s } from './frames.js';
import { typePicto, icon } from './pictos.js';
import { WY } from './ways-scene.js';

/** A box with the given class at (x, y) of the given size (design px). @param {Document} doc @param {string} cls @param {number} x @param {number} y @param {number} w @param {number} hh */
const boxAt = (doc, cls, x, y, w, hh) => { const e = h(doc, 'div', cls); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; return e; };

/**
 * Build the ways picture into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./ways-scene.js').WaysScene} S
 */
export function buildWays(sc, S) {
  const { doc, put, say } = sc;
  /** A car card: the silhouette over the name. @param {string} cls @param {any} c @param {number} w @param {number} hh */
  const carCard = (cls, c, w, hh) => {
    const e = boxAt(doc, cls, c.x, c.y, w, hh), sil = h(doc, 'div', 'qy-csil');
    sil.append(typePicto(doc, c.body));
    e.append(sil, say(h(doc, 'div', 'qy-cname'), c.name));
    return e;
  };
  // ---- press 1: the need said twice, the scene split in the middle ----
  S.need.forEach((n, i) => put(`nb:${i}`, say(boxAt(doc, 'qy-bubble', n.x, WY.BUB_Y, n.w, WY.BUB_H), n.text), ''));
  put('dv', boxAt(doc, 'qy-divider', WY.DIV_X, WY.DIV_Y, 0, WY.DIV_H), '');
  // ---- press 2 (left): the requirements take cars out of the catalogue ----
  const fn = h(doc, 'div', 'qy-funnel');
  fn.append(icon(doc, 'funnel', 56));
  put('fn', fn, `left:${WY.FUNNEL.x}px;top:${WY.FUNNEL.y}px`);
  S.left.forEach((c, i) => {
    put(`lc:${i}`, carCard('qy-car', c, WY.CARD_W, WY.CARD_H), '');
    if (c.out >= 0) {
      const veil = boxAt(doc, 'qy-car-out', c.x, c.y, WY.CARD_W, WY.CARD_H), sv = s(doc, 'svg', { class: 'qy-xsvg', width: '36', height: '36', viewBox: '0 0 36 36', 'aria-hidden': 'true', focusable: 'false' });
      sv.append(s(doc, 'path', { d: 'M7 7L29 29M29 7L7 29', class: 'qy-cross' }));
      veil.append(sv);
      put(`lo:${i}`, veil, '');
    }
  });
  S.chips.forEach((c, j) => put(`lf:${j}`, say(boxAt(doc, 'qy-chip', c.x, c.y, c.w, WY.CHIP_H), c.label), ''));
  put('lcn', say(boxAt(doc, 'qy-count', WY.COUNT.x, WY.COUNT.y, WY.COUNT.w, 40), S.count), '');
  // ---- press 3 (right): the target in the middle, the cars in rings round it, nearest first ----
  const rg = s(doc, 'svg', { class: 'qy-svg', width: '1680', height: '600', viewBox: '0 0 1680 600', 'aria-hidden': 'true', focusable: 'false' });
  for (const r of S.rings) rg.append(s(doc, 'ellipse', { cx: String(WY.RING_C.x), cy: String(WY.RING_C.y), rx: String(r.rx), ry: String(r.ry), class: 'qy-ring' }));
  rg.style.cssText = 'left:0;top:0';
  put('rgs', rg, '');
  put('tg', carCard('qy-car qy-car-target', S.target, WY.T_W, WY.T_H), '');
  S.ring.forEach((c, i) => put(`rc:${i}`, carCard('qy-car qy-car-s', c, WY.SM_W, WY.SM_H), ''));
  put('rcap', say(h(doc, 'div', 'qy-cap'), S.words.caption), `left:${WY.CAP.x}px;top:${WY.CAP.y}px`);
  // ---- press 4: the two loops: four steps and the way back; the decision is the third ----
  S.loops.forEach((lp, i) => {
    const box = boxAt(doc, 'qy-loop', lp.x, WY.LOOP_Y, WY.HALF_W, 124);
    box.append(say(h(doc, 'div', 'qy-lt'), lp.title));
    lp.nodes.forEach((n, j) => {
      const node = say(boxAt(doc, n.decision ? 'qy-node qy-node-dec' : 'qy-node', n.x, WY.NODE_Y - WY.LOOP_Y, WY.NODE_W, WY.NODE_H), n.text);
      box.append(node);
      if (j < lp.nodes.length - 1) {
        const a = s(doc, 'svg', { class: 'qy-xsvg', width: '24', height: '20', viewBox: '0 0 24 20', 'aria-hidden': 'true', focusable: 'false' });
        a.append(s(doc, 'path', { d: 'M1 10H15', class: 'qy-line' }), s(doc, 'path', { d: 'M23 10L14 4V16Z', class: 'qy-head' }));
        a.style.cssText = `left:${n.x + WY.NODE_W}px;top:${WY.NODE_Y - WY.LOOP_Y + WY.NODE_H / 2 - 10}px`;
        box.append(a);
      }
    });
    const first = lp.nodes[0].x + WY.NODE_W / 2, last = lp.nodes[lp.nodes.length - 1].x + WY.NODE_W / 2, y0 = WY.NODE_Y - WY.LOOP_Y + WY.NODE_H;
    const back = s(doc, 'svg', { class: 'qy-xsvg', width: String(last - first + 20), height: '30', viewBox: `0 0 ${last - first + 20} 30`, 'aria-hidden': 'true', focusable: 'false' });
    back.append(s(doc, 'path', { d: `M${last - first + 10} 2V22H10V10`, class: 'qy-back' }), s(doc, 'path', { d: 'M10 2L3 12H17Z', class: 'qy-head-ink' }));
    back.style.cssText = `left:${first - 10}px;top:${y0}px`;
    box.append(back);
    put(`lp:${i}`, box, '');
  });
  // ---- press 5: the evidence of the real log ----
  put('evt', say(h(doc, 'div', 'qy-evt'), S.evidence.title), `left:0;top:${WY.EV_Y}px`);
  S.evidence.bars.forEach((b, j) => {
    const y = WY.EV_Y + 36 + j * 34;
    put(`evl:${j}`, say(h(doc, 'div', 'qy-evl'), b.label), `left:0;top:${y}px;width:420px`);
    const track = h(doc, 'i', 'qy-track', { 'data-gfx': 'border' });
    const fill = h(doc, 'i', 'qy-fill', { 'data-gfx': 'fill' });
    fill.style.width = `${(b.frac * 100).toFixed(2)}%`;
    put(`evb:${j}`, fill, '', track);
    put(`evk:${j}`, track, `left:430px;top:${y + 6}px;width:260px;height:18px`);
    put(`evv:${j}`, say(h(doc, 'div', 'qy-evv'), b.text), `left:706px;top:${y}px;width:90px`);
  });
  // ---- press 6: the gold sentence ----
  put('gold', say(h(doc, 'div', 'qy-gold', { 'data-role': 'key' }), S.gold), `left:${WY.GOLD.x}px;top:${WY.GOLD.y}px;width:${WY.GOLD.w}px;height:${WY.GOLD.h}px`);
}
