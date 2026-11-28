// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view sessions): the DOM of page 14 built from a scene (sessions-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .qy; tokens only).
// Every part that appears is registered under a key (`put`); the frames of sessions-frames.js name the same keys. A session is a card (title, weights as bars, the questions as a row of marks); a chart is one container with its labels, tracks and values, its bars the keyed fills.
import { h, s } from './frames.js';
import { SS } from './sessions-scene.js';

/** A box with the given class at (x, y) of the given size (design px). @param {Document} doc @param {string} cls @param {number} x @param {number} y @param {number} w @param {number} hh */
const boxAt = (doc, cls, x, y, w, hh) => { const e = h(doc, 'div', cls); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; return e; };
/** A text element at a place inside its parent. @param {HTMLElement} e @param {string} css */
const at = (e, css) => { e.style.cssText += `;${css}`; return e; };

/**
 * Build the sessions picture into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./sessions-scene.js').SessionsScene} S
 */
export function buildSessions(sc, S) {
  const { doc, put, say } = sc;
  // ---- the two sessions ----
  S.cards.forEach((c, i) => {
    const card = boxAt(doc, 'qy-scard', c.box.x, SS.CARD_Y, c.box.w, SS.CARD_H);
    card.append(at(say(h(doc, 'div', 'qy-stitle'), c.title), 'left:16px;top:10px'), at(say(h(doc, 'div', 'qy-ssub'), c.sub), 'left:16px;top:42px'));
    c.rows.forEach((r, j) => {
      if (r.moved) card.append(boxAt(doc, 'qy-wmoved', 8, r.y - 4, c.box.w - 16, 34));
      card.append(at(say(h(doc, 'div', 'qy-wl'), r.label), `left:16px;top:${r.y}px;width:${SS.LABEL_W}px`));
      const track = h(doc, 'i', 'qy-track', { 'data-gfx': 'border' });
      track.style.cssText = `left:${SS.TRACK_X}px;top:${r.y + 6}px;width:${SS.TRACK_W}px;height:18px`;
      const fill = h(doc, 'i', 'qy-fill', { 'data-gfx': 'fill' });
      fill.style.width = `${(r.frac * 100).toFixed(2)}%`;
      put(`wf:${i}:${j}`, fill, '', track);
      card.append(track, at(say(h(doc, 'div', 'qy-wv'), r.text), `left:${SS.VAL_X}px;top:${r.y}px;width:56px`));
    });
    c.marks.forEach((m, q) => { const mk = h(doc, 'div', 'qy-mark'); mk.textContent = '?'; mk.style.cssText = `left:${m.x}px;top:${SS.Q_Y}px;width:${SS.Q_SIZE}px;height:${SS.Q_SIZE}px`; put(`mk:${i}:${q}`, mk, '', card); });
    card.append(at(say(h(doc, 'div', 'qy-qn'), c.qtext), 'right:16px;top:14px'));                       // the count stands in the title row, so the row of marks has the line to itself
    put(`cd:${i}`, card, '');
  });
  const ar = s(doc, 'svg', { class: 'qy-svg', width: '32', height: '24', viewBox: '0 0 32 24', 'aria-hidden': 'true', focusable: 'false' });
  ar.append(s(doc, 'path', { d: 'M2 12H20', class: 'qy-line' }), s(doc, 'path', { d: 'M31 12L19 5V19Z', class: 'qy-head' }));
  ar.style.cssText = `left:${SS.CARDS[0].x + SS.CARDS[0].w + 4}px;top:${SS.CARD_H / 2 - 12}px`;
  put('sa', ar, '');
  put('sv', say(boxAt(doc, 'qy-saved', 150, SS.SAVED_Y, 500, SS.SAVED_H), S.saved), '');
  // ---- press 3: what a persistent model can personalise ----
  put('sth', say(h(doc, 'div', 'qy-title qy-title-r'), S.stepsTitle), `left:${SS.RIGHT_X}px;top:0`);
  S.steps.forEach((t, i) => {
    const step = boxAt(doc, 'qy-step', SS.RIGHT_X, t.y, SS.RIGHT_W, SS.STEP_H), n = h(doc, 'span', 'qy-snum');
    n.textContent = String(i + 1);
    step.append(n, say(h(doc, 'span', 'qy-stext'), t.text));
    put(`st:${i}`, step, '');
  });
  // ---- press 4: the two evidence charts and what did not change ----
  S.charts.forEach((c, i) => {
    const box = boxAt(doc, 'qy-chart', c.x, SS.EV_Y, SS.EV_W, 170);
    box.append(at(say(h(doc, 'div', 'qy-evt'), c.title), 'left:0;top:0'));
    c.bars.forEach((b, j) => {
      const y = b.y - SS.EV_Y;
      box.append(at(say(h(doc, 'div', 'qy-evl'), b.label), `left:0;top:${y}px;width:${SS.EV_LABEL_W}px`));
      const track = h(doc, 'i', 'qy-track', { 'data-gfx': 'border' });
      track.style.cssText = `left:${SS.EV_TRACK_X}px;top:${y + 6}px;width:${SS.EV_TRACK_W}px;height:18px`;
      const fill = h(doc, 'i', 'qy-fill', { 'data-gfx': 'fill' });
      fill.style.width = `${(b.frac * 100).toFixed(2)}%`;
      put(`ef:${i}:${j}`, fill, '', track);
      box.append(track, at(say(h(doc, 'div', 'qy-evv'), b.text), `left:${SS.EV_VAL_X}px;top:${y}px;width:110px`));
    });
    put(`ec:${i}`, box, '');
  });
  put('un', say(h(doc, 'div', 'qy-unch'), S.unchanged), `left:0;top:${SS.UN_Y}px;width:1680px`);
  // ---- press 5: the gold sentence ----
  put('gold', say(h(doc, 'div', 'qy-gold', { 'data-role': 'key' }), S.gold), `left:${SS.RIGHT_X}px;top:${SS.GOLD_Y}px;width:${SS.RIGHT_W}px;height:${SS.GOLD_H}px`);
}
