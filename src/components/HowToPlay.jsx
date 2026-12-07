const GUIDES = {
  'couple-chess': {
    title: 'How to play Chess',
    points: [
      'White moves first. Tap one of your pieces, then tap a highlighted square to move it. Pawns that reach the far end promote to a queen automatically in online games (choose in local games).',
      'Win by checkmate: attack the enemy king so it cannot escape. Watch for the "check!" warning on your own king.',
      'Stalemate, threefold repetition, the fifty-move rule and insufficient material are draws — use "Claim draw" when one applies.',
      'You can offer a draw or resign from the buttons under the board. In an online room, your opponent accepts or declines the offer.',
    ],
  },
  'couple-catan': {
    title: 'How to play Catan',
    points: [
      'First to 10 victory points wins: settlements are worth 1, cities 2, plus 2 each for Longest Road and Largest Army, and hidden victory cards.',
      'Setup: take turns placing two settlements and two roads (second settlement first in the second round). Your second settlement immediately earns the resources of the hexes it touches.',
      'On your turn, roll the dice: every settlement or city next to a hex with that number earns its resource (cities earn double). Rolling a 7 moves the robber — anyone holding more than 7 cards discards half first, then the roller moves the robber onto a hex to block it and steal a card.',
      'Build with the buttons below the board: road 1 wood + 1 brick; settlement 1 of each of wood, brick, sheep, wheat; city 2 wheat + 3 ore; development card 1 sheep + 1 wheat + 1 ore.',
      'Trade: use the bank and harbors (4:1 normally, 3:1 at a ? harbor, 2:1 at a matching harbor), or offer trades to other players from the Player trade panel — they can accept or decline.',
      'Development cards: knights move the robber and count toward Largest Army (3+ knights); the other cards give free roads, free resources, or every player’s stock of one resource.',
    ],
  },
  'couple-ludo': {
    title: 'How to play Ludo',
    points: [
      'Race all four of your tokens from your yard, around the board, and up your home lane. First to bring all four home wins.',
      'Roll a 6 to move a token out of the yard — and rolling a 6 earns another roll. Three 6s in a row ends your turn.',
      'After rolling, tap one of your glowing tokens to move it. Landing on an opponent’s token sends it back to their yard.',
      'Tokens need the exact roll to step onto the final home square; an overshoot simply cannot be played with that token.',
    ],
  },
  'couple-snakes': {
    title: 'How to play Snakes & Ladders',
    points: [
      'Take turns rolling the die and moving your counter forward that many squares.',
      'Land at the foot of a ladder to climb it; land on a snake’s head to slide down to its tail.',
      'You need the exact roll to land on square 100 — a bigger roll leaves you where you are. First to 100 wins.',
    ],
  },
}

export default function HowToPlay({ gameId }) {
  const guide = GUIDES[gameId]
  if (!guide) return null
  return (
    <details className="surface mt-6 rounded-xl p-4">
      <summary className="cursor-pointer font-display text-lg text-ink">{guide.title}</summary>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-muted">
        {guide.points.map((point) => <li key={point.slice(0, 24)}>{point}</li>)}
      </ul>
    </details>
  )
}
