// @ts-check
// WP-104 (D-189, brief 12; the picture of `pipeline/queries`, view sessions: page 14 "persistent" of the I2RS w11 deck, storyboard §3.14, the first page of section 4): the PURE scene, no DOM. The same buyer in two sessions: the first starts with the system's default weights (equal) and asks many
// questions, the second starts with the weights the system learned from the first and asks fewer; what a persistent model can personalise (three steps); the evidence of a real study (Thompson et al. 2004: interactions and time per conversation with and without a persistent model) and what did
// NOT change; the gold sentence. Left: the two sessions (a card each, the weights as bars, the questions as a row of marks) and what the second saved; right: the three steps and the gold sentence; under them: the evidence.
//   press 1  the first session   press 2  the second session, an arrow for what was learned, the questions saved   press 3  the three steps   press 4  the evidence charts and the sentence on what did not change   press 5  the gold sentence
// Every number comes from the mode's own params and model (pipeline-queries.js `sessionsModel`: the questions saved and their share, the weights that moved); the picture computes nothing else. The context of a study stays in the notes (D-129), as on the other evidence pages.
import { sessionsModel } from './pipeline-queries.js';
import { fmt, pct } from './w07-common.js';
import { trimNum } from './w11-common.js';

/** Design px of the 1680 x 600 box: the two session cards x 0 to 380 and 420 to 800 (y 0 to 300), the saved pill y 306, the steps and the gold sentence on the right (x 880 to 1680), the two evidence charts y 360 to 530 (x 0 to 820 and 860 to 1680), the sentence of what did not change y 540. */
export const SS = Object.freeze({
  CARD_Y: 0, CARD_H: 300, CARDS: [{ x: 0, w: 380 }, { x: 420, w: 380 }], ROW_Y: 76, ROW_PITCH: 40, LABEL_W: 130, TRACK_X: 150, TRACK_W: 150, VAL_X: 308, Q_Y: 248, Q_SIZE: 22, Q_PITCH: 26, QN_Y: 272,
  SAVED_Y: 306, SAVED_H: 40, RIGHT_X: 880, RIGHT_W: 800, STEPS_Y: 40, STEP_H: 52, STEP_PITCH: 62, GOLD_Y: 232, GOLD_H: 84,
  EV_Y: 360, EV_ROW_Y: 398, EV_PITCH: 32, EV_X: [0, 860], EV_W: 820, EV_LABEL_W: 300, EV_TRACK_X: 310, EV_TRACK_W: 380, EV_VAL_X: 700, UN_Y: 542,
});

/**
 * @typedef {object} SessionCard
 * @property {{x: number, w: number}} box @property {Record<string, string>} title @property {Record<string, string>} sub @property {Array<{label: Record<string, string>, y: number, frac: number, text: Record<string, string>, moved: boolean}>} rows the weights
 * @property {number} questions @property {Record<string, string>} qtext "8 questions" @property {Array<{x: number}>} marks the question marks
 * @typedef {object} SessionsScene
 * @property {'sessions'} kind @property {number} presses @property {SessionCard[]} cards @property {Record<string, string>} saved "-4 questions (50%)" @property {Record<string, string>} stepsTitle @property {Array<{text: Record<string, string>, y: number}>} steps @property {Record<string, string>} gold
 * @property {Array<{x: number, title: Record<string, string>, bars: Array<{label: Record<string, string>, text: Record<string, string>, frac: number, y: number}>}>} charts @property {Record<string, string>} unchanged
 */

/** The sessions scene. @param {any} P the params of pipeline (with `queries`, view sessions) @returns {SessionsScene} */
export function sessionsScene(P) {
  const Q = P.queries, S = Q.sessions, L = Q.labels, m = sessionsModel(Q);
  const wtext = (/** @type {number} */ w) => ({ en: trimNum(w, 2, 'en'), tr: trimNum(w, 2, 'tr') });
  const card = (/** @type {number} */ i, /** @type {any} */ ses, /** @type {Record<string, string>} */ title, /** @type {Record<string, string>} */ sub) => ({
    box: SS.CARDS[i], title, sub,
    rows: S.dims.map((/** @type {Record<string, string>} */ label, /** @type {number} */ j) => ({ label, y: SS.ROW_Y + j * SS.ROW_PITCH, frac: ses.weights[j], text: wtext(ses.weights[j]), moved: i === 1 && j === m.biggest })),
    questions: ses.questions, qtext: Object.fromEntries(['en', 'tr'].map((lang) => [lang, `${ses.questions} ${L.questions[lang] ?? L.questions.en}`])),
    marks: Array.from({ length: ses.questions }, (_v, q) => ({ x: 16 + q * SS.Q_PITCH })),
  });
  const share = pct(m.savedShare, 0);
  const saved = Object.fromEntries(['en', 'tr'].map((lang) => [lang, `−${fmt(m.saved, 0, lang)} ${L.questions[lang] ?? L.questions.en} (${share[/** @type {'en'} */ (lang)]})`]));
  const charts = S.evidence.map((/** @type {any} */ E, /** @type {number} */ c) => {
    const top = Math.max(...E.bars.map((/** @type {any} */ b) => b.value));
    return {
      x: SS.EV_X[c], title: E.title,
      bars: E.bars.map((/** @type {any} */ b, /** @type {number} */ j) => ({ label: b.label, y: SS.EV_ROW_Y + j * SS.EV_PITCH, frac: b.value / top, text: Object.fromEntries(['en', 'tr'].map((lang) => [lang, `${trimNum(b.value, 1, /** @type {'en'} */ (lang))}${E.unit ? ` ${E.unit}` : ''}`])) })),
    };
  });
  return {
    kind: 'sessions', presses: 5, cards: [card(0, S.first, L.first, L.firstSub), card(1, S.second, L.second, L.secondSub)], saved, stepsTitle: L.stepsTitle,
    steps: S.steps.map((/** @type {Record<string, string>} */ text, /** @type {number} */ t) => ({ text, y: SS.STEPS_Y + t * SS.STEP_PITCH })), gold: S.gold, charts, unchanged: S.unchanged,
  };
}

/** What the layout needs of the params that the schema cannot say: the question marks of a card fit its width (at most 12 are allowed, 12 x 26 = 312 inside 348) and each chart holds at most four bars (the zone under the sessions). Pure. @param {any} P @returns {Array<{path: string, detail: string}>} */
export function sessionsLayoutProblems(P) {
  /** @type {Array<{path: string, detail: string}>} */ const out = [];
  const S = P.queries.sessions;
  S.evidence.forEach((/** @type {any} */ E, /** @type {number} */ c) => { if (E.bars.length > 4) out.push({ path: `$.queries.sessions.evidence[${c}].bars`, detail: `has ${E.bars.length} bars: a chart under the sessions holds four` }); });
  return out;
}
