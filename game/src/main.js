// main.js — Letter Bridge bootstrap: screens, timer and demo states.
// ?shot=play shows a round in progress, ?shot=end shows the end screen,
// so screenshots can be taken of real gameplay states. Without a query
// the game starts on the how-to-play screen.

import { newGame, startGame, submitGuess, useHint, timeUp } from './game.js';
import { render } from './render.js';
import { bindInput } from './input.js';

const root = document.getElementById('app');
const state = newGame();
let draft = '';
let timerId = null;

function draw() {
  render(root, state, draft);
  const input = root.querySelector('#guess-input');
  if (input) input.focus();
}

function startTimer() {
  stopTimer();
  timerId = window.setInterval(() => {
    if (state.screen !== 'play' || state.over) {
      stopTimer();
      return;
    }
    state.timeLeft -= 1;
    if (state.timeLeft <= 0) {
      timeUp(state);
      draft = '';
      if (state.screen === 'play') startTimer();
    }
    draw();
  }, 1000);
}

function stopTimer() {
  if (timerId !== null) {
    window.clearInterval(timerId);
    timerId = null;
  }
}

function playWord(word) {
  submitGuess(state, word);
  draft = '';
  if (state.screen === 'play' && !state.over) startTimer();
  draw();
}

bindInput(root, {
  onStart() {
    startGame(state);
    draft = '';
    draw();
    startTimer();
  },
  onAgain() {
    const fresh = newGame();
    Object.assign(state, fresh);
    startGame(state);
    draft = '';
    draw();
    startTimer();
  },
  onSubmit(word) {
    playWord(word);
  },
  onHint() {
    useHint(state);
    draw();
  },
  onDraft(word) {
    draft = word;
  },
});

// Demo states for screenshots: real game states, built by the game itself.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot === 'play') {
  startGame(state);
  state.current = 'card';
  state.path = ['cold', 'cord', 'card'];
  state.steps = 2;
  state.score = 250;
  state.lives = 3;
  state.timeLeft = 62;
  state.feedback = '+125 — "CARD" is on the shortest bridge!';
  state.feedbackKind = 'good';
  draft = 'ward';
  draw();
} else if (shot === 'end') {
  startGame(state);
  state.current = 'warm';
  state.path = ['cold', 'cord', 'card', 'ward', 'warm'];
  state.steps = 4;
  state.score = 2340;
  state.lives = 2;
  state.timeLeft = 41;
  state.bridgesWon = 3;
  state.bridgesDone = 3;
  state.bestSteps = 4;
  state.screen = 'end';
  state.over = true;
  state.won = true;
  state.feedback = 'You built every bridge. Well played!';
  draw();
} else {
  draw();
}
