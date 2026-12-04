// render.js — draws every screen of Letter Bridge into the DOM.
// The start screen carries the rules, controls and twist; the play screen
// carries score, lives, timer, steps, current and target words, the path so
// far and feedback on every guess; the end screen carries the final score
// and the steps used against the shortest bridge.

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function hearts(lives) {
  return '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
}

function wordTiles(word, highlight) {
  const wrap = el('div', 'tiles');
  const marks = highlight || [];
  [...word.toUpperCase()].forEach((letter, i) => {
    const tile = el('span', 'tile' + (marks.includes(i) ? ' changed' : ''), letter);
    wrap.appendChild(tile);
  });
  return wrap;
}

export function renderStart(root) {
  root.innerHTML = '';
  const screen = el('div', 'screen start-screen');
  screen.appendChild(el('h1', 'title', 'LETTER BRIDGE'));
  screen.appendChild(el('p', 'tagline', 'Build a bridge of words, one letter at a time.'));
  const how = el('div', 'howto');
  how.appendChild(el('h2', '', 'HOW TO PLAY'));
  const rules = el('ul', 'rules');
  const items = [
    'You are given a START word and a TARGET word, both 4 letters.',
    'THE TWIST: each move you change exactly ONE letter to make a new real word — COLD → CORD → CARD → WARD → WARM.',
    'Every valid step scores 100 points. A step on the shortest bridge scores +25 more.',
    'Finish a bridge for a +200 bonus, plus 2 points per second left on the clock.',
    'A wrong word, or changing more than one letter, costs one of your 3 lives.',
    'You have 90 seconds per bridge and 3 bridges per game. HINT costs 25 points.',
  ];
  items.forEach((text) => rules.appendChild(el('li', '', text)));
  how.appendChild(rules);
  how.appendChild(el('p', 'controls', 'CONTROLS: type letters on your keyboard, press ENTER to play your word, BACKSPACE to fix it — or tap the letter buttons below.'));
  screen.appendChild(how);
  const start = el('button', 'big-button', '▶  START BUILDING');
  start.id = 'start-button';
  screen.appendChild(start);
  screen.appendChild(el('p', 'foot', 'Letter Bridge — an original word game. No install, no network, just words.'));
  root.appendChild(screen);
}

export function renderPlay(root, state, draft) {
  root.innerHTML = '';
  const screen = el('div', 'screen play-screen');
  const top = el('div', 'hud');
  top.appendChild(el('div', 'hud-box', `SCORE  ${state.score}`));
  top.appendChild(el('div', 'hud-box lives', `LIVES  ${hearts(state.lives)}`));
  top.appendChild(el('div', 'hud-box', `TIME  ${state.timeLeft}s`));
  top.appendChild(el('div', 'hud-box', `BRIDGE  ${state.bridgeIndex + 1} / 3`));
  screen.appendChild(top);

  const goal = el('div', 'goal');
  const fromBox = el('div', 'word-box');
  fromBox.appendChild(el('div', 'label', 'YOU ARE HERE'));
  fromBox.appendChild(wordTiles(state.current));
  goal.appendChild(fromBox);
  const arrow = el('div', 'arrow', '─── one letter at a time ───▶');
  goal.appendChild(arrow);
  const toBox = el('div', 'word-box target-box');
  toBox.appendChild(el('div', 'label', 'TARGET WORD'));
  toBox.appendChild(wordTiles(state.target));
  goal.appendChild(toBox);
  screen.appendChild(goal);

  const meta = el('div', 'meta');
  meta.appendChild(el('span', '', `Steps: ${state.steps}  •  Shortest bridge: ${state.shortest} steps`));
  meta.appendChild(el('span', '', `Path: ${state.path.map((w) => w.toUpperCase()).join(' → ')}`));
  screen.appendChild(meta);

  const inputRow = el('div', 'input-row');
  const input = el('input', 'guess-input');
  input.id = 'guess-input';
  input.maxLength = 4;
  input.placeholder = 'TYPE A WORD';
  input.value = draft || '';
  input.setAttribute('aria-label', 'Your next word');
  inputRow.appendChild(input);
  const play = el('button', 'play-button', 'PLAY WORD');
  play.id = 'play-button';
  inputRow.appendChild(play);
  const hint = el('button', 'hint-button', 'HINT −25');
  hint.id = 'hint-button';
  inputRow.appendChild(hint);
  screen.appendChild(inputRow);

  const feedback = el('div', 'feedback ' + state.feedbackKind, state.feedback);
  feedback.id = 'feedback';
  screen.appendChild(feedback);
  if (state.hintText) screen.appendChild(el('div', 'hint-text', state.hintText));

  const keys = el('div', 'keys');
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((letter) => {
    const key = el('button', 'key', letter);
    key.dataset.letter = letter;
    keys.appendChild(key);
  });
  const back = el('button', 'key wide', '⌫');
  back.id = 'backspace-key';
  keys.appendChild(back);
  screen.appendChild(keys);
  root.appendChild(screen);
}

export function renderEnd(root, state) {
  root.innerHTML = '';
  const screen = el('div', 'screen end-screen');
  screen.appendChild(el('h1', 'title', state.won ? '🏆  BRIDGE MASTER!' : '🌉  BRIDGE BROKEN'));
  screen.appendChild(el('p', 'tagline', state.won ? 'You built every bridge. Brilliant wordplay!' : 'Out of lives — but every bridge teaches a new path.'));
  const score = el('div', 'final-score');
  score.appendChild(el('div', 'label', 'FINAL SCORE'));
  score.appendChild(el('div', 'big-score', String(state.score)));
  screen.appendChild(score);
  const stats = el('div', 'stats');
  stats.appendChild(el('div', 'stat', `Bridges finished: ${state.bridgesWon} of 3`));
  stats.appendChild(el('div', 'stat', `Last bridge: ${state.steps} steps — shortest was ${state.shortest}`));
  stats.appendChild(el('div', 'stat', `Lives left: ${state.lives}`));
  stats.appendChild(el('div', 'stat', `Your path: ${state.path.map((w) => w.toUpperCase()).join(' → ')}`));
  screen.appendChild(stats);
  const again = el('button', 'big-button', '↻  PLAY AGAIN');
  again.id = 'again-button';
  screen.appendChild(again);
  screen.appendChild(el('p', 'foot', 'Letter Bridge — change one letter, build a bridge, reach the word.'));
  root.appendChild(screen);
}

export function render(root, state, draft) {
  if (state.screen === 'start') renderStart(root);
  else if (state.screen === 'end') renderEnd(root, state);
  else renderPlay(root, state, draft);
}
