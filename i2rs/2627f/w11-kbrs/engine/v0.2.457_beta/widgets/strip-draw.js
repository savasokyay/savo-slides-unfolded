// @ts-check
// WP-108 (D-198, D-199; previews prototypes/i2ai-ch28-29/strip.js `stripA` and more.js `aheadA`): the pictures of the mode `strip` of compare (compare-strip.js has the schema, the step counts, the rules and the model): a thin arrow (the time line) with cards on it, in two views in the 1680 x 600
// design box, each part a keyed part with the press it appears in (i2ai15-common.js `stage`; opacity and transform only, D-039). Nothing here is a param: the slots come from the model (`slotLayout`), the texts are the fragments of the params.
//   tradeoffs  the card of a technology stands on the line, its benefit above (a green chip, a tick) and its side effect below (a red dashed chip, a cross: the dashes and the direction carry the meaning without colour, D-068); the last card, artificial intelligence, has a double border
//              in the key colour; the duty and the gold sentence stand bottom left
//   ahead      four cards stand from the start; artificial intelligence joins at the right with the key chip "but it may be different"; three chips below the line
import { kit, stage, at, drawView, icon, h } from './i2ai15-common.js';
import { stripModel } from './compare-strip.js';

/** A card with a picture and a name on the line. @param {import('./i2ai15-common.js').Scene} sc @param {string} css the font and the padding @param {Record<string, string>} name @param {string} sym @param {number} symSize @param {boolean} [key] the last card: a double border in the key colour */
function card(sc, css, name, sym, symSize, key = false) {
  const e = h(sc.doc, 'div', 'i2-card');
  e.style.cssText += `;display:flex;align-items:center;${css}${key ? ';border:4px double var(--key)' : ''}`;
  e.append(icon(sc.doc, /** @type {any} */ (sym), symSize));
  const t = h(sc.doc, 'span'); sc.say(t, name);
  e.append(t);
  return e;
}

/** View tradeoffs (page 7). @param {import('./i2ai15-common.js').Scene} sc @param {any} T the params of the view @param {ReturnType<typeof stripModel>} M */
function tradeoffs(sc, T, M) {
  const k = kit(sc), st = stage(sc);
  const m = /** @type {any} */ (M), W = m.w, xs = /** @type {number[]} */ (m.xs);
  const v = k.layer();
  k.arrow(v, 30, 300, 1650, 300, 'ink thick');
  const style = 'gap:16px;padding:0 20px;font:700 28px/1.1 var(--f-title)';
  T.cards.forEach((/** @type {any} */ c, /** @type {number} */ i) => {
    const d = i * 200;
    st.rv(`c${i}`, card(sc, style, c.name, c.icon, 64), at(xs[i], 240, W, 120), 1, Infinity, 'rise', { delay: d });
    st.rv(`g${i}`, k.chip(c.gain, 'way'), at(xs[i], 168, W, 48), 1, Infinity, 'rise', { delay: d + 200 });   // the benefit first, then the side effect
    st.rv(`k${i}`, k.chip(c.cost, 'limit'), at(xs[i], 384, W, 48), 1, Infinity, 'rise', { delay: d + 400 });
  });
  const x = xs[xs.length - 1];
  st.rv('ai', card(sc, style, T.ai.name, T.ai.icon, 64, true), at(x, 240, W, 120), 2, Infinity, 'rise');
  st.rv('aig', k.chip(T.ai.gain, 'way'), at(x, 168, W, 48), 2, Infinity, 'rise', { delay: 200 });
  T.ai.costs.forEach((/** @type {Record<string, string>} */ c, /** @type {number} */ i) => st.rv(`ah${i}`, k.chip(c, 'limit'), at(x, 384 + i * 56, W, 48), 2, Infinity, 'rise', { delay: 360 + i * 140 }));
  st.rv('duty', k.box('i2-soft', T.duty), at(60, 470, m.goldW, 34), 3, Infinity, 'rise');
  st.rv('gold', k.box('i2-gold', T.gold), at(60, 530, m.goldW, 60), 3, Infinity, 'rise');
  return { n: 3, ...st };
}

/** View ahead (page 25). @param {import('./i2ai15-common.js').Scene} sc @param {any} A the params of the view @param {ReturnType<typeof stripModel>} M */
function ahead(sc, A, M) {
  const k = kit(sc), st = stage(sc);
  const m = /** @type {any} */ (M), W = m.w, xs = /** @type {number[]} */ (m.xs);
  const v = k.layer();
  k.arrow(v, 30, 239, 1650, 239, 'ink thick');
  const style = 'gap:14px;padding:0 18px;font:700 26px/1.1 var(--f-title)';
  A.cards.forEach((/** @type {any} */ c, /** @type {number} */ i) => sc.add(card(sc, style, c.name, c.icon, 48), at(xs[i], 189, W, 100)));   // press 0: the strip of page 7 is back
  st.rv('ai', card(sc, style, A.ai.name, A.ai.icon, 52, true), at(xs[4], 189, W, 100), 1, Infinity, 'rise');
  st.rv('diff', k.chip(A.labels.diff, 'key'), at(xs[4], 305, W, 40), 1, Infinity, 'rise', { delay: 300 });
  st.rv('pos', k.chip(A.labels.pos, 'way'), at(60, 319, 420, 40), 2, Infinity, 'rise');
  st.rv('neg', k.chip(A.labels.neg, 'limit'), at(500, 319, 700, 40), 2, Infinity, 'rise', { delay: 160 });
  st.rv('inv', k.chip(A.labels.inv, 'way'), at(60, 371, 520, 40), 2, Infinity, 'rise', { delay: 320 });
  return { n: 2, ...st };
}

/**
 * The picture of the mode `strip` (params of compare with the mode's defaults filled in).
 * @param {import('./kit.js').WidgetContext} ctx @param {any} P @returns {import('./kit.js').WidgetBuild}
 */
export function stripDraw(ctx, P) {
  const S = P.strip;
  const M = stripModel(P);
  return drawView(ctx, 'i2-root i2-sp', (sc) => (S.view === 'tradeoffs' ? tradeoffs(sc, S.tradeoffs, M) : ahead(sc, S.ahead, M)));
}
