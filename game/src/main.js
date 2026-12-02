// Boot and the one loop: the clock ticks once a second while a round runs, and the renderer
// repaints after every word and every tick. The game moves between three screens: title,
// play and game over.
//
// ?seed=N fixes the seed word and the echo letters. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { ROUND_SECONDS, createGame, startRound, submitWord, tickClock } from './game.js';
import { createRandom } from './random.js';
import { drawHud, drawPlay, inputElement, readWord, setDraft, showOver, showPlay, showTitle } from './render.js';
import { stageShot } from './shots.js';
import { playAccept, playOver, playReject, playTick } from './sound.js';

const BEST_KEY = 'echo-words-best';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const game = createGame(createRandom(seed));

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, game);
  let painted = 0;
  function paint() {
    if (scene.screen === 'title') showTitle(game, 0);
    else if (scene.screen === 'play') {
      showPlay(game);
      setDraft(scene.draft);
      drawPlay(game);
    } else showOver(game, Math.max(game.score, 0), false);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let best = readBest();
  let lastTickSecond = -1;

  function beginRound() {
    startRound(game);
    lastTickSecond = -1;
    showPlay(game);
  }

  function endRound() {
    const isNewBest = game.score > best;
    if (isNewBest) {
      best = game.score;
      saveBest(best);
    }
    playOver();
    showOver(game, best, isNewBest);
  }

  function playWord() {
    if (game.status !== 'play' || game.paused) return;
    const result = submitWord(game, readWord());
    if (result.ok) playAccept();
    else playReject();
    drawPlay(game);
    if (game.status === 'play') inputElement().focus();
  }

  function togglePause() {
    if (game.status !== 'play') return;
    game.paused = !game.paused;
    drawPlay(game);
  }

  document.getElementById('btn-start').addEventListener('click', beginRound);
  document.getElementById('btn-again').addEventListener('click', beginRound);
  document.getElementById('btn-submit').addEventListener('click', playWord);
  document.getElementById('btn-pause').addEventListener('click', togglePause);
  document.getElementById('btn-resume').addEventListener('click', togglePause);
  inputElement().addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      playWord();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') togglePause();
    else if (event.key === 'Enter' && (game.status === 'title' || game.status === 'over')) beginRound();
  });

  // Leaving the tab pauses a running round rather than letting the clock run unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && game.status === 'play' && !game.paused) {
      game.paused = true;
      drawPlay(game);
    }
  });

  let last = performance.now();
  function frame(now) {
    requestAnimationFrame(frame);
    if (game.status !== 'play' || game.paused) {
      last = now;
      return;
    }
    const elapsed = (now - last) / 1000;
    last = now;
    const whole = Math.ceil(game.timeLeft);
    if (tickClock(game, elapsed)) {
      endRound();
      return;
    }
    if (whole !== Math.ceil(game.timeLeft)) {
      if (game.timeLeft <= 10 && game.timeLeft > 0) playTick();
      drawHud(game);
    }
    lastTickSecond = whole;
  }

  showTitle(game, best);
  drawHud(game);
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
