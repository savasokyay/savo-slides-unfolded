// @ts-check
// WP-104 (D-189, brief 12; the picture of `chart-draw/local-sim`, view categorical): the DOM of page 10b built from a scene (cat-scene.js) into the 1680 x 600 box of `scene()` (w07-common.js). Its look is css/widgets-w11.css (prefix .cq; tokens only).
// Every part that appears is registered under a key (`put`); the frames of cat-frames.js name the same keys. The frame of a cell never moves or changes (but it comes with the first press, WP-104: state 0 is empty); what stands in it is a layer: the 1 of the diagonal, the 0 of EIB, the partial similarity of the tree.
// Layout (design px): the title at the top left; the branches over the columns (y 62); the column heads (silhouette over the name) y 112 to 220; the row heads (silhouette beside the name) x 0 to 320; the cells from (330, 228), 76 tall; on the right (x 960)
// the rule line, the computation and the two lines of D-177.
import { h, s } from './frames.js';
import { typePicto } from './pictos.js';
import { CQ } from './cat-scene.js';

/** A box with the given class at (x, y) of the given size (design px). @param {Document} doc @param {string} cls @param {number} x @param {number} y @param {number} w @param {number} hh */
const boxAt = (doc, cls, x, y, w, hh) => { const e = h(doc, 'div', cls); e.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${hh}px`; return e; };

/**
 * Build the categorical picture into `sc` (a scene of w07-common.js).
 * @param {ReturnType<typeof import('./w07-common.js').scene>} sc @param {import('./cat-scene.js').CatScene} S
 */
export function buildCategorical(sc, S) {
  const { doc, put, add, say } = sc;
  put('ti', say(h(doc, 'div', 'cq-title'), S.words.title), `left:0;top:${CQ.TITLE_Y}px`);
  // ---- the corner: which side is which ----
  // WP-104 (the user's last review of w11, page 10b): ONE label in the corner of the matrix, "offered →, wanted ↓" (it was two words, "offered →" far above the heads at the top of the picture and "wanted ↓" in the corner): left edge at x 0 like the title and the
  // row heads, on the line of the column heads' names. Its own part (key co:0) like the frames of the cells (fr:*): it comes WITH the first press, so state 0 is the hook alone (D-213).
  const wd = S.words, tr = (/** @type {Record<string, string>} */ f) => f.tr ?? f.en;
  put('co:0', say(h(doc, 'div', 'cq-corner'), { en: `${wd.offered.en} →, ${wd.wanted.en} ↓`, tr: `${tr(wd.offered)} →, ${tr(wd.wanted)} ↓` }), `left:0;top:${CQ.CORNER_Y}px;width:${CQ.ROWHEAD_W - 10}px`);
  // ---- the heads: the column heads (silhouette over the name), the row heads (silhouette beside the name); the wanted row and the offered column are lit ----
  S.order.forEach((o, j) => {
    const col = boxAt(doc, 'cq-head', CQ.X0 + j * S.cw, CQ.HEAD_Y, S.cw - 6, CQ.HEAD_H);
    const sil = h(doc, 'div', 'cq-sil'); sil.append(typePicto(doc, o.id));
    col.append(sil, say(h(doc, 'div', 'cq-hname'), o.name));
    put(`ch:${j}`, col, '');
    const row = boxAt(doc, 'cq-rowhead', 0, CQ.ROW_Y + j * CQ.ROW_H, CQ.ROWHEAD_W - 10, CQ.ROW_H - 6);
    const rs = h(doc, 'div', 'cq-sil cq-sil-r'); rs.append(typePicto(doc, o.id));
    row.append(rs, say(h(doc, 'div', 'cq-rname'), o.name));
    put(`rh:${j}`, row, '');
  });
  const wr = S.wantedRow, oc = S.offeredCol;
  put('wr', boxAt(doc, 'cq-lit', wr.x, wr.y, wr.w, wr.h), '');
  put('oc', boxAt(doc, 'cq-lit', oc.x, oc.y, oc.w, oc.h), '');
  // ---- the cells: a frame that stays, and the layers in it ----
  S.cells.forEach((c, q) => {
    put(`fr:${q}`, boxAt(doc, c.diag ? 'cq-cell cq-cell-d' : 'cq-cell', c.x, c.y, c.w, c.h), '');
    if (c.diag) { put(`dg:${c.i}`, say(boxAt(doc, 'cq-val', c.x, c.y, c.w, c.h), c.zero), ''); return; }
    put(`z:${q}`, say(boxAt(doc, 'cq-val cq-val-z', c.x, c.y, c.w, c.h), c.zero), '');
    put(`p:${q}`, say(boxAt(doc, c.near ? 'cq-val cq-val-near' : 'cq-val', c.x, c.y, c.w, c.h), c.part), '');
  });
  put('ex', boxAt(doc, 'cq-ring', S.ex.x - 5, S.ex.y - 5, S.ex.w + 10, S.ex.h + 10), '');
  // ---- press 2: the branches of the tree over the columns ----
  S.groups.forEach((g, gi) => {
    const sv = s(doc, 'svg', { class: 'cq-svg', width: String(g.x1 - g.x0), height: '14', viewBox: `0 0 ${g.x1 - g.x0} 14`, 'aria-hidden': 'true', focusable: 'false' });
    const w = g.x1 - g.x0, p = s(doc, 'path', { d: `M1 13V3H${w - 1}V13`, class: 'cq-bracket' });
    sv.append(p);
    sv.style.cssText = `left:${g.x0}px;top:${CQ.BR_Y + 30}px`;
    put(`br:${gi}`, sv, '');
    put(`bl:${gi}`, say(h(doc, 'div', 'cq-branch'), g.label), `left:${g.x0}px;top:${CQ.BR_Y - 2}px;width:${w}px`);
  });
  // ---- the right: the rule and the computation (EIB, then the tree), the two lines of D-177 ----
  const at = `left:${CQ.RIGHT_X}px;width:${CQ.RIGHT_W}px`;
  put('ru1', say(h(doc, 'div', 'cq-rule'), S.words.eibRule), `${at};top:${CQ.RULE_Y}px`);
  put('ru2', say(h(doc, 'div', 'cq-rule'), S.words.treeRule), `${at};top:${CQ.RULE_Y}px`);
  put('f1', say(h(doc, 'div', 'cq-fm'), S.f1), `${at};top:${CQ.F_Y}px`);
  put('f2', say(h(doc, 'div', 'cq-fm'), S.f2), `${at};top:${CQ.F_Y}px`);
  if (S.purpose) {
    put('us', say(h(doc, 'div', 'cq-note'), S.purpose.use), `${at};top:${CQ.USE_Y}px;height:${CQ.NOTE_H}px`);
    put('mn', say(h(doc, 'div', 'cq-note cq-note-main'), S.purpose.meaning), `${at};top:${CQ.MEANING_Y}px;height:${CQ.NOTE_H}px`);
  }
}
