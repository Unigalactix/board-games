# Board Games 🎲

A little arcade of browser board games for 2–4 players on one device:
Chess, Catan, Ludo and Snakes & Ladders — with full rules engines, bot
opponents for the extra seats, and matches that save themselves as you play.

**Play:** https://unigalactix.github.io/board-games/

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # outputs dist/, deployed to the gh-pages branch
```

Built with React, Vite, Tailwind CSS and Framer Motion. The rules engines
(`src/games/*Rules.js`) ship with their own tests (`node --test src/games/`).
The repo also carries a shelf of smaller games, currently hidden from the
hub — flip `SHOW_LITTLE_GAMES` in `src/App.jsx` to bring them back.
