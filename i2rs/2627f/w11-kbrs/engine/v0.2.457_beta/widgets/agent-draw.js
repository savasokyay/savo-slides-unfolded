// @ts-check
// WP-108 (D-198, D-199; previews prototypes/i2ai-ch28-29/agent.js and more.js `summaryAgent`): the pictures of the mode `agent` of pipeline (pipeline-agent.js has the schema, the step counts, the rules and the model): the agent in its environment, in three views. The picture every view shares is
// the environment, the agent box inside it, the two ways of the loop (percepts in, actions out) and the world on both sides, the second one changed by the action (the triangle filled, the square moved); then
//   terms   two presses: the topics fill the agent as chips in groups, then the three questions of the term come as cards on top and the chips go quiet
//   parts   four presses: the four slots (state, action selection, what we want, learning) and the sensors and actuators on the loop; one is lit per press, three chips under the box, a hierarchy in the action slot (press 2), the wish card (press 3),
//           two small pictures and a sentence with a blank in the learning bar (press 4)
//   answers four presses: the three questions on top, each answered by a card in the agent; press 4 the wish card once more
// Everything that appears is a keyed part with the press it appears in (i2ai15-common.js `stage`); the frames are opacity and transform only (D-039). Nothing here is a param: the positions are fixed, the texts are the fragments of the params.
import { kit, stage, at, drawView, icon, h } from './i2ai15-common.js';
import { ENV, AG } from './pipeline-agent.js';

const PILL = [{ x: 0, w: 520 }, { x: 580, w: 520 }, { x: 1160, w: 520 }];
const SLOT = { state: { x: AG.x + 24, y: AG.y + 54, w: 300, h: 150 }, act: { x: AG.x + 360, y: AG.y + 54, w: 300, h: 150 }, want: { x: AG.x + 696, y: AG.y + 54, w: 300, h: 150 }, learn: { x: AG.x + 24, y: AG.y + 222, w: 972, h: 84 } };
const lit = (/** @type {{x: number, y: number, w: number, h: number}} */ r) => at(r.x - 8, r.y - 8, r.w + 16, r.h + 16);

/** The picture every view shares. @param {import('./i2ai15-common.js').Scene} sc @param {any} A the params of the mode @returns {SVGElement} the svg layer */
function base(sc, A) {
  const k = kit(sc), { D, S } = k;
  D('i2-env', '', at(ENV.x, ENV.y, ENV.w, ENV.h));
  D('i2-tab', A.labels.environment, at(52, 80));
  D('i2-agentbox', '', at(AG.x, AG.y, AG.w, AG.h));
  D('i2-tab', A.labels.agent, at(AG.x + 28, AG.y - 18));
  const v = /** @type {SVGElement} */ (k.layer());
  /** the world: a circle, a triangle and a square; after the agent's action the triangle is filled and the square has moved */
  const world = (/** @type {number} */ cx, /** @type {number} */ cy, /** @type {boolean} */ changed) => {
    S(v, 'circle', { cx: cx - 36, cy: cy - 28, r: 20 }, 'ink');
    S(v, 'path', { d: `M${cx + 8} ${cy - 2}L${cx + 54} ${cy - 2}L${cx + 31} ${cy - 42}Z` }, changed ? 'ink fillhalf' : 'ink');
    S(v, 'rect', { x: cx - 30 + (changed ? 26 : 0), y: cy + 14, width: 40, height: 40, rx: 4 }, 'ink');
  };
  world(125, 290, false); world(1560, 290, true);
  k.arrow(v, 222, 290, 316, 290, 'ink thick');
  S(v, 'text', { x: 246, y: 326, 'text-anchor': 'middle' }, 'sm', A.labels.percepts);
  k.arrow(v, 1366, 290, 1470, 290, 'ink thick');
  S(v, 'text', { x: 1432, y: 328, 'text-anchor': 'middle' }, 'sm', A.labels.actions);
  k.route(v, [[1560, 236], [1560, 126], [125, 126], [125, 236]], 'ink dash thin');
  D('i2-label', A.labels.worldChanges, at(630, 108, 420, 36));
  D('i2-badge', '', at(294, 254)).append(icon(sc.doc, 'eye', 44));
  D('i2-badge', '', at(1314, 254)).append(icon(sc.doc, 'gear', 44));
  return v;
}

/** A question as a pill: its number in a ring and its text. @param {import('./i2ai15-common.js').Scene} sc @param {number} i @param {Record<string, string>} q @param {string} [size] */
function pill(sc, i, q, size) {
  const p = h(sc.doc, 'div', 'i2-pill');
  const no = h(sc.doc, 'span', 'i2-no'); no.textContent = String(i + 1);
  const t = h(sc.doc, 'span'); sc.say(t, q);
  p.append(no, t);
  if (size) p.style.fontSize = size;
  return p;
}

/** View terms. @param {import('./i2ai15-common.js').Scene} sc @param {any} A */
function terms(sc, A) {
  const k = kit(sc), st = stage(sc), { doc } = sc;
  base(sc, A);
  A.groups.forEach((/** @type {any} */ g, /** @type {number} */ gi) => {
    const col = gi % 2, row = Math.floor(gi / 2);
    const grp = st.rv(`g:${gi}`, h(doc, 'div', 'i2-group'), at(AG.x + 30 + col * 500, AG.y + 56 + row * 180, 470, 150), 2, Infinity, 'dim');
    st.rv(`gt:${gi}`, k.box('i2-group-t', g.title), '', 1, Infinity, 'fade', { parent: grp });
    const bx = h(doc, 'div', 'i2-chips');
    grp.append(bx);
    g.chips.forEach((/** @type {Record<string, string>} */ c, /** @type {number} */ ci) => st.rv(`c:${gi}:${ci}`, k.chip(c, 'term', true), '', 1, Infinity, 'pop', { parent: bx, delay: (gi * 3 + ci) * 70 }));
  });
  A.questions.forEach((/** @type {Record<string, string>} */ q, /** @type {number} */ i) => st.rv(`q:${i}`, pill(sc, i, q), at(PILL[i].x, 4, PILL[i].w, 72), 2, Infinity, 'rise', { delay: i * 120 }));
  return { n: 2, ...st };
}

/** View parts. @param {import('./i2ai15-common.js').Scene} sc @param {any} A */
function parts(sc, A) {
  const k = kit(sc), st = stage(sc), { doc } = sc, { D, S } = k;
  base(sc, A);
  /** a component slot: a frame, its title and a small picture of its own */
  const slot = (/** @type {{x: number, y: number, w: number, h: number}} */ r, /** @type {Record<string, string>} */ title, /** @type {any} */ ic) => {
    const e = D('i2-slot', '', at(r.x, r.y, r.w, r.h));
    const t = k.box('i2-slot-t', title), g = icon(doc, ic, 40);
    e.append(t, g);
    return { t, g };
  };
  slot(SLOT.state, A.slots.state, 'matrix');
  slot(SLOT.act, A.slots.action, 'tree');
  slot(SLOT.want, A.slots.want, 'target');
  const learn = slot(SLOT.learn, A.slots.learn, 'sliders');
  learn.t.style.right = 'auto';
  learn.g.style.right = '16px';
  const v2 = k.layer();          // a second svg layer ABOVE the slots: the slots have a ground of their own and would hide what is drawn on the first layer
  // the lit frames: each in the press that is about its component
  st.rv('lit:eye', h(doc, 'div', 'i2-lit round'), at(288, 248, 84, 84), 1, 2, 'fade');
  st.rv('lit:gear', h(doc, 'div', 'i2-lit round'), at(1308, 248, 84, 84), 1, 2, 'fade');
  st.rv('lit:state', h(doc, 'div', 'i2-lit'), lit(SLOT.state), 2, 3, 'fade');
  st.rv('lit:act', h(doc, 'div', 'i2-lit'), lit(SLOT.act), 2, 3, 'fade');
  st.rv('lit:want', h(doc, 'div', 'i2-lit'), lit(SLOT.want), 3, 4, 'fade');
  st.rv('lit:learn', h(doc, 'div', 'i2-lit'), lit(SLOT.learn), 4, 5, 'fade');
  // press 2: a hierarchy inside the action slot (goal, sub-goals, primitive steps)
  const tree = S(v2, 'g');
  const root = [840, 264], mids = [770, 840, 910];
  mids.forEach((mx) => { S(tree, 'line', { x1: root[0], y1: root[1] + 6, x2: mx, y2: 290 }, 'ink thin'); [-30, 0, 30].forEach((d) => S(tree, 'line', { x1: mx, y1: 296, x2: mx + d, y2: 322 }, 'ink thin')); });
  S(tree, 'circle', { cx: root[0], cy: root[1], r: 8 }, 'fillink');
  mids.forEach((mx) => { S(tree, 'circle', { cx: mx, cy: 292, r: 7 }, 'fillemph'); [-30, 0, 30].forEach((d) => S(tree, 'circle', { cx: mx + d, cy: 326, r: 4.5 }, 'fillsoft')); });
  S(tree, 'text', { x: 840, y: 354, 'text-anchor': 'middle' }, 'sm', A.notes.steps);
  st.rv('tree', tree, '', 2, Infinity, 'fade');
  // press 4: two small pictures inside the learning bar: labelled by people, or the text is its own label
  const lp = S(v2, 'g');
  const tile = (/** @type {number} */ x, /** @type {Record<string, string>} */ word) => {
    S(lp, 'rect', { x, y: 398, width: 40, height: 40, rx: 5 }, 'ink thin node');
    S(lp, 'circle', { cx: x + 14, cy: 412, r: 4 }, 'fillsoft'); S(lp, 'path', { d: `M${x + 6} 432l10-10 8 6 6-8 6 12` }, 'ink thin');
    S(lp, 'path', { d: `M${x + 48} 418h22` }, 'ink thin');
    S(lp, 'text', { x: x + 78, y: 426 }, 'b', word);
  };
  tile(574, A.notes.cat); tile(744, A.notes.dog);
  S(lp, 'text', { x: 574, y: 460 }, 'sm', A.notes.people);
  S(lp, 'path', { d: 'M946 394v58' }, 'ink dash thin');
  S(lp, 'text', { x: 966, y: 460 }, 'sm', A.notes.self);
  st.rv('learnpic', lp, '', 4, Infinity, 'fade');
  // the sentence with its blank is HTML, so that the blank follows the text whatever its width in the language
  const sent = h(doc, 'div', 'i2-abs'); sent.style.cssText += ';font:700 20px/28px var(--f-body);color:var(--ink);white-space:nowrap';
  const blank = h(doc, 'span'); blank.style.cssText = 'display:inline-block;width:56px;margin-left:8px;border-bottom:5px solid var(--key)';
  const words = h(doc, 'span'); sc.say(words, A.notes.sentence);
  sent.append(words, blank);
  st.rv('learnsent', sent, at(966, 398), 4, Infinity, 'fade');
  // the "what do we want?" card (press 3) and the chips of each press: what the term gave, where it stops, what helps
  st.rv('wish', k.wishCard(A.wish), at(1120, 0, 560, 86), 3, Infinity, 'rise');
  A.stages.forEach((/** @type {any} */ s, /** @type {number} */ i) => {
    const grp = h(doc, 'div', 'i2-group');
    grp.style.cssText = `${at(AG.x + 24, AG.y + 322, 972, 96)}`;
    const row = h(doc, 'div', 'i2-chips'); row.style.marginTop = '0';
    row.append(k.chip(s.term, 'term', true), k.chip(s.limit, 'limit', true), k.chip(s.way, 'way', true));
    grp.append(row);
    st.rv(`chips:${i + 1}`, grp, '', i + 1, i + 2, 'rise');
  });
  return { n: 4, ...st };
}

/** View answers. @param {import('./i2ai15-common.js').Scene} sc @param {any} A */
function answers(sc, A) {
  const k = kit(sc), st = stage(sc);
  base(sc, A);
  A.questions.forEach((/** @type {Record<string, string>} */ q, /** @type {number} */ i) => sc.add(pill(sc, i, q, '24px'), at([0, 390, 780][i], 4, 370, 72)));
  A.answers.forEach((/** @type {any} */ a, /** @type {number} */ i) => {
    const card = k.stack('i2-panel', [['i2-big', a.title], ['i2-soft', a.text]], 'padding:12px 16px');
    st.rv(`ans${i}`, card, at(354 + i * 330, 226, 310, 300), i + 1, Infinity, 'rise');
  });
  st.rv('wish', k.wishCard(A.wish), at(1160, 0, 520, 86), 4, Infinity, 'rise');
  return { n: 4, ...st };
}

/**
 * The picture of the mode `agent` (params of pipeline with the mode's defaults filled in).
 * @param {import('./kit.js').WidgetContext} ctx @param {any} P @returns {import('./kit.js').WidgetBuild}
 */
export function agentDraw(ctx, P) {
  const A = P.agent;
  return drawView(ctx, 'i2-root i2-ag', (sc) => (A.view === 'parts' ? parts(sc, A) : A.view === 'answers' ? answers(sc, A) : terms(sc, A)));
}
