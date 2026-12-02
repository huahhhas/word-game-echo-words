// Everything the player sees: one function per screen, plus the HUD that lives above them.
// The game state never touches the DOM itself — this file is the only one that does.
import { ROUND_SECONDS, neededLetter } from './game.js';

const $ = (id) => document.getElementById(id);

const hudScore = $('hud-score');
const hudChain = $('hud-chain');
const hudTime = $('hud-time');
const timeFill = $('timefill');
const screenTitle = $('screen-title');
const screenPlay = $('screen-play');
const screenOver = $('screen-over');
const titleSeed = $('title-seed');
const titleBest = $('title-best');
const echoLetter = $('echo-letter');
const lastWord = $('last-word');
const needLetter = $('need-letter');
const wordInput = $('word-input');
const feedback = $('feedback');
const chainList = $('chain-list');
const pauseButton = $('btn-pause');
const pausedNote = $('paused-note');
const resumeButton = $('btn-resume');
const finalScore = $('final-score');
const statWords = $('stat-words');
const statChain = $('stat-chain');
const statBest = $('stat-best');
const finalWords = $('final-words');
const finalNote = $('final-note');
const status = document.getElementById('status');

/** The title screen: rules, the seed word, and the best score so far. */
export function showTitle(game, best) {
  screenTitle.hidden = false;
  screenPlay.hidden = true;
  screenOver.hidden = true;
  titleSeed.textContent = game.seedWord;
  titleBest.textContent = String(best);
  status.textContent = `Echo Words. Seed word ${game.seedWord}. Press Enter or click Start.`;
}

/** The play screen: echo letter, chain head, input, feedback and the chain so far. */
export function showPlay(game) {
  screenTitle.hidden = true;
  screenPlay.hidden = false;
  screenOver.hidden = true;
  drawPlay(game);
  wordInput.focus();
}

/** The end screen: final score, round stats and every word played. */
export function showOver(game, best, isNewBest) {
  screenTitle.hidden = true;
  screenPlay.hidden = true;
  screenOver.hidden = false;
  drawHud(game);
  finalScore.textContent = String(game.score);
  statWords.textContent = String(game.wordsPlayed);
  statChain.textContent = String(game.longestChain);
  statBest.textContent = String(best);
  finalWords.textContent = game.chain.length > 0 ? game.chain.join(' → ') : 'No words played — the seed word stood alone.';
  finalNote.textContent = isNewBest
    ? '★ New best score! The echo remembers you.'
    : game.longestChain >= 8
      ? `A ${game.longestChain}-word chain — the echo carried far!`
      : 'Play again — a longer chain is one good word away.';
  status.textContent = `Time's up. Final score ${game.score}. Best ${best}.`;
}

/** The HUD above the screens: score, chain length, and the shrinking clock. */
export function drawHud(game) {
  hudScore.textContent = String(game.score);
  hudChain.textContent = String(game.chainLength);
  const seconds = Math.ceil(game.timeLeft);
  hudTime.textContent = String(seconds);
  hudTime.classList.toggle('low', game.timeLeft <= 10);
  const fraction = Math.max(0, game.timeLeft / ROUND_SECONDS);
  timeFill.style.width = `${fraction * 100}%`;
  timeFill.classList.toggle('low', game.timeLeft <= 10);
}

/** The play screen's moving parts, redrawn after every word and every tick. */
export function drawPlay(game) {
  drawHud(game);
  echoLetter.textContent = game.echoLetter;
  const word = game.currentWord;
  const last = neededLetter(word);
  lastWord.innerHTML = '';
  for (const letter of word) {
    const span = document.createElement('span');
    span.textContent = letter;
    if (letter === last) span.className = 'hot';
    lastWord.appendChild(span);
  }
  needLetter.textContent = last;
  feedback.textContent = game.feedback.text;
  feedback.className = `feedback ${game.feedback.kind}`;
  chainList.innerHTML = '';
  for (let index = 0; index < game.chain.length; index += 1) {
    const item = document.createElement('li');
    item.textContent = game.chain[index];
    if (index === game.chain.length - 1) item.className = 'latest';
    chainList.appendChild(item);
  }
  pausedNote.hidden = !game.paused;
  resumeButton.hidden = !game.paused;
  pauseButton.textContent = game.paused ? 'Resume (Esc)' : 'Pause (Esc)';
}

/** The typed word, cleared after each submission. */
export function readWord() {
  const word = wordInput.value;
  wordInput.value = '';
  return word;
}

export function setDraft(word) {
  wordInput.value = word;
}

export function inputElement() {
  return wordInput;
}
