# AGENTS.md — couple-games

- Created 2026-12-06 by copying the games suite out of `Unigalactix/NumNum`
  (`src/games/` + the hooks/lib/components/content/store they depend on) at
  Rajesh's request, and giving it a standalone hub (`src/App.jsx`) instead of
  the NumNum love-letter shell. NumNum itself is unchanged and stays the
  original home of these games.
- Adaptations vs NumNum: no RiddleGate entry flow, no daily-challenge cycle,
  no letters/stickers/companions, no OneSignal. Completion state is local to
  this site (`couple-games-completed-v1` in localStorage; the copied zustand
  store persists as `couple-games-progress-v1` — never reuse NumNum's key,
  both sites share the unigalactix.github.io origin).
- Deployment: `npm run build`, then publish `dist/` on the `gh-pages` branch
  (GitHub Pages serves from that branch). `vite.config.js` base is
  `/couple-games/` and must match the repo name.
- Content (quiz questions, puzzle photo, names) lives in `src/content.js`,
  copied from NumNum — if the two copies ever diverge, NumNum's is the
  original; do not sync changes back without Rajesh's ask.
