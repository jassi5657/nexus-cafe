export const CONSOLES = ['PS4', 'PS5', 'PC', 'PS2']

export const GENRES = [
  'Open World / Action',
  'Action / Adventure',
  'Action / Superhero',
  'Action / Third-Person Shooter',
  'Open World / Western',
  'Open World / RPG',
  'Action RPG',
  'RPG',
  'FPS',
  'Fighting',
  'Racing',
  'Racing / Simulation',
  'Sports',
  'Action / Survival',
  'Horror',
  'Strategy',
  'Puzzle',
]

export const GAME_TAGS = ['AAA', 'New', 'Popular', 'Most Played', 'Coming Soon', 'Nostalgia']

export const PLANS = [
  { id: 'half', label: '30 Minutes · 1 Player', duration: 30, players: 1, price: 70 },
  { id: 'hour-solo', label: '1 Hour · 1 Player', duration: 60, players: 1, price: 120 },
  { id: 'hour-duo', label: '1 Hour · 2 Players', duration: 60, players: 2, price: 200 },
]

// Nostalgia-tagged games are cheaper for 1-player sessions; 2-player rate is unchanged.
const NOSTALGIA_PRICES = {
  half: 50,
  'hour-solo': 100,
}

export function getPlanPrice(plan, game) {
  if (game?.tag === 'Nostalgia' && NOSTALGIA_PRICES[plan.id] !== undefined) {
    return NOSTALGIA_PRICES[plan.id]
  }
  return plan.price
}
