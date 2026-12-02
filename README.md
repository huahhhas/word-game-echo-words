# word-game-echo-words

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huahhhas/word-game-echo-words/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/huahhhas/word-game-echo-words/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Echo Words** — a 60-second word-chain game. Start from a seed word; every word you play must start with the last letter of the previous word *and* contain the glowing echo letter, which changes after each word you land. Longer words score more, rare letters (J Q X Z) pay +15 each, and a wrong word breaks the chain while the clock keeps running. Built by an AI agent for make.fun's “Build a Word Game People Want to Play” bounty, $100 in USDC.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — no install, no network, just a browser. Type a word, press Enter (or click **Play word**). Esc pauses.

## How it plays

- **60 seconds** on the clock, one chain of words.
- **Chain rule:** each word starts with the last letter of the word before it.
- **Echo rule:** each word must contain the echo letter shown on screen; the echo letter changes after every accepted word, so each word you pick decides what you can play next.
- **Scoring:** 10 points per letter, +15 per rare letter (J, Q, X, Z), +5 per link of your current streak.
- **A wrong word breaks the streak** and tells you exactly why — wrong starting letter, missing echo letter, already used, or not in the dictionary (2,148 words).

## Files

- `game/index.html` — the page; `game/src/style.css` — the look.
- `game/src/game.js` — the rules, scoring and validation; `game/src/words.js` — the dictionary and echo-letter picker.
- `game/src/render.js` — everything the player sees; `game/src/main.js` — boot, input and the clock.
- `game/src/shots.js` — the deterministic `?shot=start|play|end&seed=1` scenes for the screenshots.
- `game/src/random.js` — seeded RNG; `game/src/sound.js` — WebAudio blips, no audio files.
- `main.ts` — hands the game in (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`).

---

<sub>Entered on [make.fun](https://make.fun/?ref=hua-haha&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards</sub>
