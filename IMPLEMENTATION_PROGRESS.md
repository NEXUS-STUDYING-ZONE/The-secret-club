# NEXUS transformation — implementation progress

## Done (all verified in a headless browser: homepage, bot game, Threat Vision, Analysis Studio review, tablet layout, every route loads with no console errors / no horizontal overflow)
1. **Design system / sidebar** — collapsible sidebar (expanded / compact, persisted), drawer on tablet/mobile, unified SVG icon set, notifications centre (real events only), sound button, Home/Play/Online/Analysis/Puzzles/Academy/Tournaments/History/Profile/Settings.
2. **Homepage** — hero, Your Progress ring, Quick Play (4 cards), Opponents, Recent Games, Bot Ladder tournament, Chess Academy, Daily Puzzle (deterministic per day), Achievements, Your Stats. Backgrounds: crops from the supplied dashboard reference (`assets/img/ui/{academy,puzzle,achv,stats,trophy}.webp`) and from the cover art (`q-*.webp`, `prof.webp`). Every card is wired to a real action.
3. **Gameplay** — new layout (player bar + clocks, tools column, board, tabbed panel, bottom bar), drag + tap-to-move, castling/capture/promotion animation, check pulse, legal dots, last-move highlight, flip, undo/**redo**, **Move Preview** (never touches game state), save game, PGN export, new game.
4. **Animation presets** — Smooth / Dynamic / Classic / Minimal + speed, highlight intensity, capture/check effects (Settings, with live preview).
5. **Threat Vision** — `src/js/threats.js` reads a private copy of the position (FEN string only); draws red arrows / highlights in separate layers; modes: all enemy attacks, threatened friendly pieces, attacks on opponent pieces (gold), critical threats. Works offline, vs bots, online (P2P) and in Analysis. Unit-tested to never change FEN.
6. **Analysis Studio** — board, eval bar, 5 tabs (Overview, Moves, Analysis, Insights, Engines), eval graph (click to jump), collapsible panel, PGN/FEN import (paste or file), export, save.
7. **Move classifications** — Brilliant, Great, Best, Excellent, Good, Book, Inaccuracy, Mistake, Missed Win, Blunder; win-% model from real engine evals (depth/multipv 2), ECO book detection, sacrifice detection for Brilliant (not every best move). Same badges in move list, board, review, notifications. Per-move explanation: why, eval before/after, best move, engine line, tactical consequence. Live classification of your moves during bot games.
8. **Engines tab** — only operational engines are listed (Stockfish 19 lite). Depth, thinking time, Multi-PV, hash (applied live), threads (fixed 1: single-thread WASM).
9. **Game Review** — accuracy per side, ACPL, counts per class, opening/middlegame/endgame accuracy, key-moments timeline (click → exact position), Analyze Deeper, Save, Import/Export PGN, Play Again, Return Home.
10. **Sound manager** — `sound.js`: master + 4 category volumes, mute, previews for all 16 sounds, persisted.
11. **Profile / extras** — ELO, XP + level progress, rank, win rate, rating progression chart, 13 achievements (auto-unlock + notification), History page (filter, analyze, PGN, delete), Opening Explorer (ECO name + known continuations + *your own* results in the line), Threat Inspector (hanging pieces, forks, pins, mate threats).
12. **Responsive** — desktop 3-column, tablet/mobile stacked with large touch targets; tested at 820×1180.
13. **Tests** — `cd source && npm test` (16 tests: threats, classification, ECO table, achievements).

## Honest limitations
- **Leela Chess Zero / other engines are not bundled** (weights are too large for a static site). The registry in `engine.js` is ready: add an entry and its settings and comparison UI appear automatically.
- **No fake online players / tournaments**: "Online" is real peer-to-peer play; "Tournaments" is the Bot Ladder. There is no server.
- **Opening statistics** are only your own saved games — no external database.
- Sounds are synthesised (WebAudio); no audio files exist in the project.
- The piece set "Merida" (GPLv2+, from lichess) was added; other lichess sets are CC BY-NC-SA and were not used.
- Threat Vision leaves the board playable while on (it is an overlay); toolbars sit outside the board so they cannot trigger moves.
- Not verified on real touch hardware; layout verified with a headless touch emulation only.

## Modified / new files (under `source/src`)
New: `js/threats.js`, `js/classify.js`, `js/panels.js`, `js/achv.js`, `assets/img/ui/*`, `assets/pieces-merida/*`, `tests/core.test.mjs`.
Rewritten: `js/main.js`, `js/board.js`, `js/game.js`, `js/sound.js`, `js/store.js`, `css/app.css`, `index.html`.
Extended: `js/ui.js`, `js/data.js`, `js/engine.js`, `js/views1.js` (Home), `js/views2.js` (Analysis Studio, daily puzzle), `js/views3.js` (Profile, History, Settings).

## Continue
Ideas next: Lc0 via a hosted weights file, tournament brackets between bots, spectator/chat for P2P, per-piece-style CSS filters, more ECO lines.


---
## Round 2 (this update)
- **Wooden sounds**: piece moves/captures are synthesised wood "knocks" (modal resonators + body thump, pitch randomised per move); soft bell tones replace the old beeps. Capture = heavier double knock.
- **Wooden capture animation**: the captured piece tips over and falls off like a wooden piece (+ landing squash on the capturing piece, subtle board shake in Dynamic).
- **26 board themes** (colour, wood grain: Walnut/Dark/Light/Burled, Marble, Stone, Metal, Glass, Neon, Newspaper, Parchment…) and **15 open-licensed piece sets** with live previews in Settings. Chess.com's own themes/pieces are proprietary and cannot be copied; these are our own colourways + open artwork.
- **Opening Coach** (`#/openings`) — like a Lichess/Chessable-style trainer: 17 openings / 25 curated lines for White and Black, coach notes in **Arabic (default) or English**, auto-generated explanations for every other move from the real position, optional speech (Web Speech API; needs a device voice), Learn mode (step/auto-play), Practice mode (play your side from memory, hints, mistakes shown with the right move), **saving + spaced repetition** (boxes 1/3/7/14/30/60 days, due counter on the sidebar and homepage), review queue, and **your own custom lines**.
- **Opening data**: full CC0 ECO dataset (~3,865 named lines) powers Book moves and the Opening Explorer.
- **Puzzles**: modes Rated / By level (5 bands) / Rush (3 or 5 min, 3 strikes) / Daily, theme filters, previous/next navigation, engine-verified puzzles (see data/puzzles.json) (generator still running when this was written; run `node tools/gen_puzzles.mjs <seed> <minutes> out.json` to add more).
- **Vision** coordinate trainer (`#/vision`), saved best score.
- **Sidebar reorganised** into Play / Learn / You groups.

## Credits
Pieces: cburnett (GPLv2+), Merida (GPLv2+), Chessnut (Apache-2.0), Letter / Pirouetti / Pixel (AGPLv3+), Shapes (CC BY-SA 4.0), Rhos (CC0), Fantasy / Spatial / Celtic (MIT), Kiwen Suwi / Totoy / Papercut (CC BY 4.0), MP Chess (GPLv3+) — from lichess-org/lila. Openings: lichess-org/chess-openings (CC0).

## Round 3 — UI refresh
Library choice: **Uiverse.io** (MIT, plain HTML/CSS, cloned from github.com/uiverse-io/galaxy). *Forge UI* (Vue / Go / Tyler web-components) and *Uilora* (Next.js / React Native, premium) target frameworks this vanilla-JS static site does not use, so they were not adopted.
Adapted components (credit in `app.css`): gold shimmer button (vinodjangid07), dark skeuomorphic button (Afacanc38), toggle switch (WrongCodeU), segmented control (Yaya12085), glass card with floating orbs (G4b413l).
Re-ordering: Home is now Hero + Progress → **Today** strip (Daily Puzzle, Openings Coach, Bot Ladder) → Quick Play + Opponents → Recent Games beside Stats / Achievements / Academy. Sidebar has a primary *New game* button, slimmer profile, grouped sections (Play / Learn / You) and a gold active marker. Play page puts the setup card first; game tools are grouped (Board / Help / Moves / Game); Settings are split into tabs (Board & Pieces, Animation, Sound, Coach & Language, Engine, Data).
