// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view inputs): the DOM of page 5 built from a scene (inputs-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .qy; tokens only).
// Every part that appears is registered under a key (`put`); the frames of inputs-frames.js name the same keys. The cards are boxes with their title; the rows, the rule and the arrows are parts of their own placed over them (all in the root's coordinates).
import { h, s } from './frames.js';
import { QI } from './inputs-scene.js';

/** A box with the given class at (x, y) of the given size (design px). @param {Document} doc @param {string} cls @param {number} x @param {number} y @param {number} w @param {number} hh */
const boxAt = (doc, cls, x, y, w, hh) => { const e = h(doc, 'div', cls); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; return e; };

/**
 * Build the inputs picture into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./inputs-scene.js').InputsScene} S
 */
export function buildInputs(sc, S) {
  const { doc, put, say } = sc;
  /** A card: a panel with its title. @param {string} key @param {{x: number, w: number}} c @param {Record<string, string>} title */
  const card = (key, c, title) => { const e = boxAt(doc, 'qy-card', c.x, QI.CARD_Y, c.w, QI.CARD_H); e.append(say(h(doc, 'div', 'qy-title'), title)); put(key, e, ''); };
  card('cb', S.buyer, S.words.buyer); card('cc', S.catalogue, S.words.catalogue); card('cr', S.rules, S.words.rules);
  // ---- the buyer's attributes; the one that triggers the rule lights in press 3 ----
  S.user.forEach((u, i) => {
    const row = boxAt(doc, 'qy-urow', S.buyer.x + 16, u.y, S.buyer.w - 32, 58);
    row.append(say(h(doc, 'div', 'qy-ulabel'), u.label), say(h(doc, 'div', 'qy-uval'), u.value));
    put(`ur:${i}`, row, '');
    if (u.lit) put(`ul:${i}`, boxAt(doc, 'qy-lit', S.buyer.x + 12, u.y - 4, S.buyer.w - 24, 66), '');
  });
  // ---- the catalogue: a small table ----
  const tx = S.catalogue.x + 16, tw = S.catalogue.w - 32, head = boxAt(doc, 'qy-thead', tx, QI.T_HEAD_Y, tw, 34);
  for (const c of S.cols) { const t = say(h(doc, 'div', 'qy-hcell'), c.head); t.style.cssText = `left:${c.x}px;width:${c.w}px`; head.append(t); }
  put('th', head, '');
  S.rows.forEach((r, i) => {
    const row = boxAt(doc, 'qy-trow', tx, r.y, tw, QI.T_ROW_H);
    row.append(say(h(doc, 'div', 'qy-name'), r.name));
    S.cols.forEach((c, j) => { const t = say(h(doc, 'div', 'qy-cell'), r.cells[j]); t.style.cssText = `left:${c.x}px;width:${c.w}px`; row.append(t); });
    put(`tr:${i}`, row, '');
  });
  // ---- the rule: if (what the buyer said) then (what the domain requires) ----
  const rx = S.rules.x + 20, rw = S.rules.w - 40;
  const ifBox = boxAt(doc, 'qy-rule', rx, 70, rw, 92);
  ifBox.append(say(h(doc, 'div', 'qy-rword'), S.rule.ifWord), say(h(doc, 'div', 'qy-rtext'), S.rule.if));
  put('ri', ifBox, '');
  const ar = s(doc, 'svg', { class: 'qy-svg', width: '30', height: '60', viewBox: '0 0 30 60', 'aria-hidden': 'true', focusable: 'false' });
  ar.append(s(doc, 'path', { d: 'M15 4V46', class: 'qy-line' }), s(doc, 'path', { d: 'M15 58L6 44H24Z', class: 'qy-head' }));
  ar.style.cssText = `left:${rx + rw / 2 - 15}px;top:166px`;
  put('ra', ar, '');
  const thenBox = boxAt(doc, 'qy-rule', rx, 232, rw, 92);
  thenBox.append(say(h(doc, 'div', 'qy-rword'), S.rule.thenWord), say(h(doc, 'div', 'qy-rtext'), S.rule.then));
  put('rt', thenBox, '');
  // ---- press 4: an arrow from each card into the query, and the query as one sentence ----
  S.arrowX.forEach((x, j) => {
    const v = s(doc, 'svg', { class: 'qy-svg qy-arrow', width: '30', height: String(QI.ARROW_H), viewBox: `0 0 30 ${QI.ARROW_H}`, 'aria-hidden': 'true', focusable: 'false' });
    v.append(s(doc, 'path', { d: `M15 4V${QI.ARROW_H - 16}`, class: 'qy-line' }), s(doc, 'path', { d: `M15 ${QI.ARROW_H - 4}L6 ${QI.ARROW_H - 18}H24Z`, class: 'qy-head' }));
    v.style.cssText = `left:${x - 15}px;top:${QI.ARROW_Y}px`;
    put(`ar:${j}`, v, '');
  });
  const q = boxAt(doc, 'qy-query', 0, QI.QUERY_Y, 1680, QI.QUERY_H);
  q.append(say(h(doc, 'div', 'qy-qlabel'), S.words.query), say(h(doc, 'div', 'qy-qtext'), S.query));
  put('qb', q, '');
}
