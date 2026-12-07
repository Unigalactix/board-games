# AGENTS.md — board-games

- This repo began 2026-12-06 as a copy of the games suite from a personal
  site, renamed the same day from `couple-games` to `board-games`. It is a
  generic, reusable collection: **no personal names or couple-specific
  defaults anywhere in the product**. Players are "Player 1" / "Player 2"
  by default and every name is editable in the setup screens; avatars are
  initial tiles, never photos of real people.
- Hub scope (2026-12-06): the hub shows ONLY the four board games (Chess,
  Catan, Ludo, Snakes & Ladders). The smaller games are hidden via
  `SHOW_LITTLE_GAMES = false` in `src/App.jsx` — code and routes stay in
  place; flip the flag to bring them back.
- Player counts (2026-12-06): Catan, Ludo and Snakes & Ladders are
  up-to-4-player games. The rules engines are player-count generic and
  tested at 4 players; `CoupleGameSetup` leads with an explicit
  "How many players?" selector (extra seats are Bot or Human). Catan keeps
  its 3-player minimum. Chess stays 2-player, with side-based result
  strings ("White wins by checkmate") so saved matches validate for any
  player names.
- Storage keys are prefixed `board-games-` (matches, progress, chess
  names, hub completion). Renaming a key resets that saved state — do it
  only deliberately.
- Deployment: `npm run build`, then publish `dist/` on the `gh-pages`
  branch (GitHub Pages serves from that branch). `vite.config.js` base is
  `/board-games/` and must match the repo name.
- Online multiplayer (rooms across devices) is a planned direction, not
  yet built: the intended design is host-authoritative state sync over
  WebRTC (PeerJS), since the match state is already centralised and
  serialisable. GitHub Pages is static hosting and cannot run rooms by
  itself.
