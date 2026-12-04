// game.js — Letter Bridge state, rules and scoring.
// One game is three bridges. A bridge is a word ladder: change exactly one
// letter at a time, each step a real word, until you reach the target word.
// Score: +100 for a valid step, +25 more when the step shortens the bridge
// (a shortest-path step), +200 for finishing a bridge plus 2 points per
// second left on the clock. A hint costs 25 points. A wrong guess costs a
// life. Three lives, 90 seconds per bridge.

import { WORD_SET, shortestBridge, shortestSteps, pickPair, FIRST_PAIR } from './words.js';

export const BRIDGES_PER_GAME = 3;
export const START_LIVES = 3;
export const SECONDS_PER_BRIDGE = 90;
export const POINTS_PER_STEP = 100;
export const SHORTEST_STEP_BONUS = 25;
export const BRIDGE_BONUS = 200;
export const HINT_COST = 25;

export function newGame() {
  return {
    screen: 'start',
    bridgeIndex: 0,
    pair: FIRST_PAIR,
    current: FIRST_PAIR.start,
    target: FIRST_PAIR.target,
    shortest: FIRST_PAIR.shortest,
    path: [FIRST_PAIR.start],
    steps: 0,
    score: 0,
    lives: START_LIVES,
    timeLeft: SECONDS_PER_BRIDGE,
    feedback: 'Change one letter to build a bridge to the target word.',
    feedbackKind: 'info',
    bridgesDone: 0,
    bridgesWon: 0,
    bestSteps: 0,
    hintUsed: false,
    hintText: '',
    over: false,
    won: false,
  };
}

// Start a bridge: fresh clock, fresh path, same lives and score.
export function startBridge(state, pair) {
  state.pair = pair;
  state.current = pair.start;
  state.target = pair.target;
  state.shortest = pair.shortest;
  state.path = [pair.start];
  state.steps = 0;
  state.timeLeft = SECONDS_PER_BRIDGE;
  state.hintUsed = false;
  state.hintText = '';
  state.feedback = `Bridge ${state.bridgeIndex + 1} of ${BRIDGES_PER_GAME}: ${pair.start.toUpperCase()} to ${pair.target.toUpperCase()}.`;
  state.feedbackKind = 'info';
  return state;
}

export function startGame(state) {
  state.screen = 'play';
  state.bridgeIndex = 0;
  state.score = 0;
  state.lives = START_LIVES;
  state.bridgesDone = 0;
  state.bridgesWon = 0;
  state.over = false;
  state.won = false;
  return startBridge(state, FIRST_PAIR);
}

// Check a guess and apply it. Returns the state, with feedback set.
export function submitGuess(state, rawGuess) {
  const guess = String(rawGuess || '').toLowerCase().trim();
  if (state.screen !== 'play' || state.over) return state;
  if (guess.length !== 4) {
    return loseLife(state, 'Type a 4-letter word first.');
  }
  if (!WORD_SET.has(guess)) {
    return loseLife(state, `"${guess.toUpperCase()}" is not in the word list. Lose a life.`);
  }
  if (guess === state.current) {
    return loseLife(state, 'That is the word you are already on. Change a letter!');
  }
  let diff = 0;
  for (let i = 0; i < 4; i++) if (guess[i] !== state.current[i]) diff++;
  if (diff !== 1) {
    return loseLife(state, `"${guess.toUpperCase()}" changes ${diff} letters. Change exactly ONE letter.`);
  }
  // A valid step.
  const before = shortestSteps(state.current, state.target);
  state.current = guess;
  state.path.push(guess);
  state.steps++;
  let gained = POINTS_PER_STEP;
  let note = `+${POINTS_PER_STEP} — "${guess.toUpperCase()}" is a good step!`;
  if (before > 0 && shortestSteps(guess, state.target) === before - 1) {
    gained += SHORTEST_STEP_BONUS;
    note = `+${gained} — "${guess.toUpperCase()}" is on the shortest bridge!`;
  }
  state.score += gained;
  state.feedback = note;
  state.feedbackKind = 'good';
  if (guess === state.target) return finishBridge(state);
  return state;
}

function loseLife(state, message) {
  state.lives -= 1;
  state.feedback = message;
  state.feedbackKind = 'bad';
  if (state.lives <= 0) return endGame(state, false);
  return state;
}

// A hint reveals the next word on a shortest bridge. It costs points.
export function useHint(state) {
  if (state.screen !== 'play' || state.over) return state;
  const chain = shortestBridge(state.current, state.target);
  if (!chain || chain.length < 2) return state;
  state.score = Math.max(0, state.score - HINT_COST);
  state.hintUsed = true;
  state.hintText = `Hint: the next word on the shortest bridge is ${chain[1].toUpperCase()}. (-${HINT_COST} pts)`;
  state.feedback = state.hintText;
  state.feedbackKind = 'info';
  return state;
}

// The clock ran out on this bridge.
export function timeUp(state) {
  if (state.screen !== 'play' || state.over) return state;
  state.lives -= 1;
  state.feedback = 'Time up on this bridge. Lose a life.';
  state.feedbackKind = 'bad';
  if (state.lives <= 0) return endGame(state, false);
  return nextBridge(state);
}

function finishBridge(state) {
  const timeBonus = state.timeLeft * 2;
  state.score += BRIDGE_BONUS + timeBonus;
  state.bridgesWon++;
  state.bridgesDone++;
  state.bestSteps = state.steps;
  state.feedback = `Bridge complete! +${BRIDGE_BONUS} bonus + ${timeBonus} time bonus.`;
  state.feedbackKind = 'good';
  if (state.bridgesDone >= BRIDGES_PER_GAME) return endGame(state, true);
  return nextBridge(state);
}

function nextBridge(state) {
  state.bridgesDone++;
  if (state.bridgesDone >= BRIDGES_PER_GAME) return endGame(state, state.bridgesWon > 0);
  state.bridgeIndex++;
  return startBridge(state, pickPair());
}

function endGame(state, won) {
  state.over = true;
  state.won = won;
  state.screen = 'end';
  state.feedback = won
    ? 'You built every bridge. Well played!'
    : 'Out of lives. The bridge is broken — try again!';
  return state;
}

// Letters that changed between two words, for highlighting tiles.
export function changedPositions(a, b) {
  const out = [];
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) out.push(i);
  }
  return out;
}
