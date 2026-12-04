// words.js — the word list and the bridge-finding math for Letter Bridge.
// Every word here is a common 4-letter English word, written for this game.
// Two words are neighbours when they differ in exactly one letter.
// A bridge is a chain of neighbours from a start word to a target word.

export const WORDS = [
  'cold', 'cord', 'card', 'ward', 'warm', 'worm', 'word', 'work', 'pork',
  'park', 'part', 'mart', 'mark', 'bark', 'barn', 'born', 'corn', 'coin',
  'join', 'loin', 'line', 'live', 'love', 'dove', 'door', 'poor',
  'pool', 'poll', 'pole', 'pale', 'sale', 'salt', 'malt', 'melt', 'felt',
  'fell', 'fill', 'film', 'firm', 'farm', 'form', 'fork', 'fort', 'sort',
  'sore', 'bore', 'bare', 'care', 'cane', 'lane', 'lake', 'like', 'bike',
  'bake', 'cake', 'cage', 'page', 'pace', 'face', 'fact', 'fast', 'last',
  'lost', 'list', 'lift', 'gift', 'gilt', 'gill', 'bill', 'bell', 'ball',
  'fall', 'fail', 'fair', 'hair', 'hail', 'tail', 'tall', 'tell', 'toll',
  'tool', 'fool', 'foot', 'food', 'good', 'gold', 'golf', 'wolf', 'wold',
  'hold', 'hole', 'home', 'hope', 'sand', 'land', 'hand', 'band',
  'bend', 'send', 'tend', 'tent', 'rent', 'rant', 'pant', 'pint', 'mint',
  'hint', 'hunt', 'hurt', 'burn', 'turn', 'torn', 'song', 'sung', 'ring',
  'wing', 'wind', 'wild', 'mild', 'mile', 'file', 'fine', 'wine', 'wide',
  'side', 'ride', 'hide', 'hill', 'will', 'well', 'sell', 'cell', 'call',
  'cull', 'full', 'pull', 'bull', 'bump', 'jump', 'pump', 'lamp', 'camp',
  'damp', 'ramp', 'game', 'name', 'same', 'came', 'dare', 'dark', 'lark',
];

// The list above is trimmed below: every entry must be exactly 4 letters.
export const WORD_LIST = WORDS.filter((w) => w.length === 4);
export const WORD_SET = new Set(WORD_LIST);

// Two words are one letter apart when they share three letters in place.
export function differByOne(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) diff++;
  return diff === 1;
}

// All neighbours of a word, in list order.
export function neighboursOf(word) {
  return WORD_LIST.filter((w) => differByOne(word, w));
}

// Shortest bridge between two words, found by breadth-first search.
// Returns the full chain including both ends, or null when there is none.
export function shortestBridge(start, target) {
  const from = start.toLowerCase();
  const to = target.toLowerCase();
  if (from === to) return [from];
  if (!WORD_SET.has(from) || !WORD_SET.has(to)) return null;
  const seen = new Map([[from, null]]);
  const queue = [from];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const next of neighboursOf(cur)) {
      if (seen.has(next)) continue;
      seen.set(next, cur);
      if (next === to) {
        const chain = [to];
        let step = cur;
        while (step !== null) {
          chain.unshift(step);
          step = seen.get(step);
        }
        return chain;
      }
      queue.push(next);
    }
  }
  return null;
}

// How many single-letter steps the shortest bridge needs (0 when same word).
export function shortestSteps(start, target) {
  const chain = shortestBridge(start, target);
  return chain === null ? -1 : chain.length - 1;
}

// Pick a fresh start/target pair for a round: a target 4 or 5 steps away,
// so the bridge is short enough to finish but long enough to be a puzzle.
export function pickPair(random) {
  const rnd = random || Math.random;
  for (let tries = 0; tries < 200; tries++) {
    const start = WORD_LIST[Math.floor(rnd() * WORD_LIST.length)];
    const far = WORD_LIST.filter((w) => {
      const steps = shortestSteps(start, w);
      return steps === 4 || steps === 5;
    });
    if (far.length === 0) continue;
    const target = far[Math.floor(rnd() * far.length)];
    return { start, target, shortest: shortestSteps(start, target) };
  }
  // Fallback pair, a classic ladder that always works.
  return { start: 'cold', target: 'warm', shortest: 4 };
}

// The opening bridge shown on the first round, so new players learn fast.
export const FIRST_PAIR = { start: 'cold', target: 'warm', shortest: 4 };
