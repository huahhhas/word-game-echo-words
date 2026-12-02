// The rules of Echo Words, kept apart from the screen: one round is 60 seconds, a chain of
// words where each word starts with the last letter of the one before it and contains the
// round's echo letter. A wrong word breaks the chain; the clock never stops.
import { findAnyWord, findChainWord, isKnownWord, pickEchoLetter, pickSeedWord } from './words.js';

export const ROUND_SECONDS = 60;
export const MIN_WORD_LENGTH = 3;
export const RARE_LETTERS = { J: 15, Q: 15, X: 15, Z: 15 };
export const POINTS_PER_LETTER = 10;
export const POINTS_PER_CHAIN_LINK = 5;

/** The letter a new word must start with: the last letter of the word before it. */
export function neededLetter(word) {
  return word[word.length - 1];
}

/** Points for a word: letters, plus rare letters, plus a bonus that grows with the chain. */
export function scoreWord(word, chainLength) {
  let points = word.length * POINTS_PER_LETTER;
  const rare = [...new Set(word)].filter((letter) => RARE_LETTERS[letter] !== undefined);
  for (const letter of rare) points += RARE_LETTERS[letter];
  points += chainLength * POINTS_PER_CHAIN_LINK;
  return { points, rare };
}

/** A fresh round: seed word drawn, echo letter drawn, clock full, chain empty. */
export function createGame(random) {
  const seedWord = pickSeedWord(random);
  const game = {
    random,
    seedWord,
    currentWord: seedWord,
    echoLetter: pickEchoLetter(neededLetter(seedWord), new Set([seedWord]), random),
    chain: [],
    used: new Set([seedWord]),
    score: 0,
    chainLength: 0,
    longestChain: 0,
    wordsPlayed: 0,
    timeLeft: ROUND_SECONDS,
    status: 'title',
    paused: false,
    feedback: { kind: 'info', text: '' },
    lastPoints: 0,
  };
  game.feedback.text = `Type a word that starts with ${neededLetter(seedWord)} and contains ${game.echoLetter}.`;
  return game;
}

/** Begin (or begin again) the round: a new seed, a fresh clock, the chain cleared. */
export function startRound(game) {
  const fresh = createGame(game.random);
  Object.assign(game, fresh, { status: 'play' });
  return game;
}

/**
 * Judge one typed word. Returns { ok, points, reason }: a bad word breaks the chain and
 * says exactly why, so the player always knows what to fix.
 */
export function submitWord(game, rawWord) {
  const word = rawWord.trim().toUpperCase();
  const need = neededLetter(game.currentWord);
  if (word.length < MIN_WORD_LENGTH) {
    return reject(game, word, `Too short — words need at least ${MIN_WORD_LENGTH} letters.`);
  }
  if (!/^[A-Z]+$/.test(word)) {
    return reject(game, word, 'Letters only — no numbers or punctuation.');
  }
  if (word[0] !== need) {
    return reject(game, word, `"${word}" must start with ${need} (the last letter of ${game.currentWord}).`);
  }
  if (!word.includes(game.echoLetter)) {
    return reject(game, word, `"${word}" has no ${game.echoLetter} — every word must contain the echo letter.`);
  }
  if (game.used.has(word)) {
    return reject(game, word, `"${word}" is already in your chain — find a fresh one.`);
  }
  if (!isKnownWord(word)) {
    return reject(game, word, `"${word}" is not in this game's dictionary — try another word.`);
  }
  const newChainLength = game.chainLength + 1;
  const { points, rare } = scoreWord(word, newChainLength);
  game.chain.push(word);
  game.used.add(word);
  game.currentWord = word;
  game.chainLength = newChainLength;
  game.longestChain = Math.max(game.longestChain, newChainLength);
  game.wordsPlayed += 1;
  game.score += points;
  game.lastPoints = points;
  const rareNote = rare.length > 0 ? ` Rare letter bonus: ${rare.join(', ')}!` : '';
  game.echoLetter = pickEchoLetter(neededLetter(word), game.used, game.random);
  game.feedback = {
    kind: 'good',
    text: `✓ ${word} scores ${points} points!${rareNote} Next: start with ${neededLetter(word)}, include ${game.echoLetter}.`,
  };
  return { ok: true, points };
}

function reject(game, word, reason) {
  const broke = game.chainLength > 0;
  game.chainLength = 0;
  game.feedback = {
    kind: 'bad',
    text: `✗ ${reason}${broke ? ' Chain broken — start a new one!' : ''}`,
  };
  return { ok: false, points: 0, reason };
}

/** Advance the clock; returns true the moment the round ends. */
export function tickClock(game, seconds) {
  if (game.status !== 'play' || game.paused) return false;
  game.timeLeft = Math.max(0, game.timeLeft - seconds);
  if (game.timeLeft <= 0) {
    game.status = 'over';
    return true;
  }
  return false;
}

/** One legal move for the autopilot (and the shot scenes): null when the chain is stuck. */
export function autopilotWord(game) {
  const need = neededLetter(game.currentWord);
  return findChainWord(need, game.echoLetter, game.used, game.random)
    ?? findAnyWord(need, game.used, game.random);
}
