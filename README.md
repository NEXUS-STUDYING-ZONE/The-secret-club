# NEXUS — The Private Chess Club

Static site (no backend). Everything runs in the browser.

## Deploy
Upload the contents of `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, any web server). Nothing else is required.
`.wasm` must be served as `application/wasm` (all major hosts do this).

## Develop
```
npm install
node tools/build.mjs      # bundles src -> dist
cd dist && python3 -m http.server 8080
```

## What is real
- Opponents: Stockfish 19 (lite WASM) in a Web Worker; 8 bots from 400 to 2700 Elo.
- Puzzles: 219 puzzles generated and verified by Stockfish (tools/gen_puzzles.mjs).
- Game review: engine analysis, win-% based move classification and accuracy.
- Play a Friend: WebRTC peer-to-peer through PeerJS (uses the public PeerJS signalling server).
- Ratings, XP, history: stored in the browser (localStorage). Export/import in Settings.

## Credits
- Stockfish.js — Chess.com / Stockfish team, GPLv3 (https://github.com/nmrugg/stockfish.js). Source for this build is available at that repository.
- chess.js (BSD-2), PeerJS (MIT), Cinzel & Inter fonts (SIL OFL), Cburnett piece set (CC BY-SA 3.0 / GPL).
- Artwork derived from the supplied NEXUS cover (upscaled with EDSR).

---
## Repo layout
- `/` (root) — the built, deployable site. Serve this folder as-is (GitHub Pages: Settings → Pages → Deploy from branch `main` / root).
- `source/` — source code. `cd source && npm install && node tools/build.mjs` rebuilds into `source/dist`.
