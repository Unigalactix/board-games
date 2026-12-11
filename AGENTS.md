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
- Online multiplayer (built 2026-12-06): rooms across devices over
  WebRTC via PeerJS's free cloud broker (`src/online/`). The host is
  authoritative — `protocol.js` owns the room (lobby, seats, turn
  validation, bot takeover when a guest leaves), game specifics live in
  `gameConfigs.js` (createMatch / currentSeat / canAct / applyAction /
  botAction / redact). Catan state is redacted per guest before broadcast
  (hands, development cards and deck stay hidden; full state only once
  the game ends). Room ids are `boardgames-v1-<4-letter code>` on the
  broker. Known limits: the host must keep the room page open (host
  leaving ends the game), no reconnects or saved online games, chess has
  no bots and freezes if a player leaves. The protocol is covered by
  `protocol.test.js` over an in-memory transport.
- Join resilience (fixed 2026-12-10 after a real-device join failed with
  "No room with that code"): the host tab gets backgrounded when the host
  switches apps to send the invite, dropping its broker socket and
  silently unregistering the room. `peerTransport.js` therefore
  auto-reconnects the host to the broker on socket drop and on
  visibilitychange, and guests retry joining for ~45 s instead of
  failing on the first `peer-unavailable`. The lobby tells the host to
  keep the page open / come back after sharing.
- Invite links (added 2026-12-06): the lobby's "Share invite link" button
  shares `<site>#/<game-id>?room=<CODE>` (`src/online/invite.js`) — the
  phone's native share sheet where available (WhatsApp, Messages, …),
  clipboard copy as fallback. Opening the link lands on that game in
  Online room mode with the code prefilled and an invite banner; the
  guest only types their name and taps Join. The code rides inside the
  hash so Pages serves it like any other game link.
- Every game screen carries a "How to play" section
  (`src/components/HowToPlay.jsx`) and the online setup explains how
  rooms work — keep instructions in sync when rules or flows change.
- The Playground (moved here from the portfolio homepage, 2026-12-06):
  `public/playground/` holds the Tech Quiz (`tech-quiz.html` +
  `tech-games.js`) and the Arcade (`arcade.html` + `multi-games.js` +
  the extracted `#gameModal` markup), styled by `playground.css` (the
  portfolio's tech-games.css plus its celestial modal theme). They are
  standalone static pages, not React routes; the hub links to them from
  its Playground section, and rajeshkodaganti.com's Playground buttons
  are now shortcuts to these pages. The portfolio copies of the JS/CSS
  were deleted — this repo is the source of truth for both.
