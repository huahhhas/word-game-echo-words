// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh round for a fixed number of moves, steered by the autopilot (the first legal
// word the dictionary offers), so the frame is what a short game really looks like and the
// same seed always gives the same frame.
import { autopilotWord, startRound, submitWord, tickClock } from './game.js';

const PLAY_MOVES = 5;
const PLAY_SECONDS_LEFT = 41;
const END_MOVES = 9;

function playMoves(game, count) {
  for (let index = 0; index < count; index += 1) {
    const word = autopilotWord(game);
    if (word === null) break;
    submitWord(game, word);
  }
}

/**
 * Set `game` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it. The play scene leaves a next word typed but unplayed, so the shot
 * shows the input doing its job; the end scene runs the clock out after a long chain.
 */
export function stageShot(name, game) {
  startRound(game);
  if (name !== 'play' && name !== 'end') {
    game.status = 'title';
    return { screen: 'title', draft: '' };
  }
  if (name === 'play') {
    playMoves(game, PLAY_MOVES);
    const next = autopilotWord(game);
    if (next !== null) submitWord(game, next);
    // One wrong word on purpose, last: the feedback line shows a rejection and a broken
    // chain, with the next word already typed in the input, ready to rebuild it.
    submitWord(game, 'ZZZ');
    game.timeLeft = PLAY_SECONDS_LEFT;
    const draft = autopilotWord(game) ?? '';
    return { screen: 'play', draft };
  }
  playMoves(game, END_MOVES);
  submitWord(game, 'ZZZ');
  const last = autopilotWord(game);
  if (last !== null) submitWord(game, last);
  game.timeLeft = 0.5;
  tickClock(game, 1);
  return { screen: 'over', draft: '' };
}
