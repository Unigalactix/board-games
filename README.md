# Couple Games 🎮

A little arcade for two: the board games we play together (Chess, Catan, Ludo,
Snakes & Ladders) and a shelf of tiny games — memory match, a jigsaw, a quiz,
sudoku, duck hunt and more.

Every game here first appeared on [For My Num Num](https://unigalactix.github.io/NumNum/).
This repo collects them into one standalone site so they can be played without
the rest of that world around them.

**Play:** https://unigalactix.github.io/couple-games/

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build   # outputs dist/, deployed to the gh-pages branch
```

Built with React, Vite, Tailwind CSS and Framer Motion. Game rules engines
(`src/games/*Rules.js`) ship with their own tests (`node --test src/games/`).
