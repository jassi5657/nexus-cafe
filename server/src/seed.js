import { pool } from './db.js'

const games = [
  { slug: 'gta5', title: 'GTA 5', subtitle: 'Grand Theft Auto V', genre: 'Open World / Action', consoles: ['PS4', 'PS5', 'PC'], tag: 'Most Played', emoji: '🚗', gradient: 'linear-gradient(135deg,#1a1a2e,#e63946)' },
  { slug: 'gta6', title: 'GTA 6', subtitle: 'Grand Theft Auto VI', genre: 'Open World / Action', consoles: ['PS5'], tag: 'Coming Soon', emoji: '🌴', gradient: 'linear-gradient(135deg,#2b0a3d,#ff2bd6)' },
  { slug: 'god-of-war', title: 'God of War Ragnarök', subtitle: 'Santa Monica Studio', genre: 'Action / Adventure', consoles: ['PS4', 'PS5'], tag: 'AAA', emoji: '🪓', gradient: 'linear-gradient(135deg,#0d1b2a,#3fa7ff)' },
  { slug: 'spiderman-2', title: "Marvel's Spider-Man 2", subtitle: 'Insomniac Games', genre: 'Action / Superhero', consoles: ['PS5'], tag: 'AAA', emoji: '🕸️', gradient: 'linear-gradient(135deg,#1a0a0a,#ff2b2b)' },
  { slug: 'spiderman-remastered', title: "Marvel's Spider-Man Remastered", subtitle: 'Insomniac Games', genre: 'Action / Superhero', consoles: ['PS4', 'PS5', 'PC'], tag: 'AAA', emoji: '🕷️', gradient: 'linear-gradient(135deg,#1a0a0a,#ff5252)' },
  { slug: 'rdr2', title: 'Red Dead Redemption 2', subtitle: 'Rockstar Games', genre: 'Open World / Western', consoles: ['PS4', 'PC'], tag: 'AAA', emoji: '🤠', gradient: 'linear-gradient(135deg,#241a12,#d98e35)' },
  { slug: 'elden-ring', title: 'Elden Ring', subtitle: 'FromSoftware', genre: 'Action RPG', consoles: ['PS5', 'PC'], tag: 'AAA', emoji: '⚔️', gradient: 'linear-gradient(135deg,#1a1508,#f2b705)' },
  { slug: 'fc24', title: 'EA Sports FC 24', subtitle: 'EA Vancouver', genre: 'Sports', consoles: ['PS4', 'PS5', 'PC'], tag: 'Popular', emoji: '⚽', gradient: 'linear-gradient(135deg,#062b1a,#0fff8f)' },
  { slug: 'cod-mw3', title: 'Call of Duty: MW III', subtitle: 'Sledgehammer Games', genre: 'FPS', consoles: ['PS5', 'PC'], tag: 'AAA', emoji: '🔫', gradient: 'linear-gradient(135deg,#0a0a0a,#3bd6ff)' },
  { slug: 'horizon-fw', title: 'Horizon Forbidden West', subtitle: 'Guerrilla Games', genre: 'Action RPG', consoles: ['PS4', 'PS5'], tag: 'AAA', emoji: '🏹', gradient: 'linear-gradient(135deg,#0a1a14,#2bffb0)' },
  { slug: 'tlou2', title: 'The Last of Us Part II', subtitle: 'Naughty Dog', genre: 'Action / Survival', consoles: ['PS4', 'PS5'], tag: 'AAA', emoji: '🧟', gradient: 'linear-gradient(135deg,#141414,#7a8c6e)' },
  { slug: 'mk1', title: 'Mortal Kombat 1', subtitle: 'NetherRealm Studios', genre: 'Fighting', consoles: ['PS5', 'PC'], tag: 'AAA', emoji: '🥊', gradient: 'linear-gradient(135deg,#1a0505,#ff2b2b)' },
  { slug: 'cyberpunk', title: 'Cyberpunk 2077', subtitle: 'CD Projekt Red', genre: 'Open World / RPG', consoles: ['PS5', 'PC'], tag: 'AAA', emoji: '🌆', gradient: 'linear-gradient(135deg,#1a0a2e,#f9e900)' },
  { slug: 'tekken8', title: 'Tekken 8', subtitle: 'Bandai Namco', genre: 'Fighting', consoles: ['PS5', 'PC'], tag: 'New', emoji: '👊', gradient: 'linear-gradient(135deg,#0a0a1a,#ff2bd6)' },
  { slug: 'gt7', title: 'Gran Turismo 7', subtitle: 'Polyphony Digital', genre: 'Racing / Simulation', consoles: ['PS5'], tag: 'AAA', emoji: '🏎️', gradient: 'linear-gradient(135deg,#050c1a,#00eaff)' },
  { slug: 'ac-valhalla', title: "Assassin's Creed Valhalla", subtitle: 'Ubisoft', genre: 'Open World / Action', consoles: ['PS4', 'PS5', 'PC'], tag: 'AAA', emoji: '🪶', gradient: 'linear-gradient(135deg,#0a1410,#3fff8f)' },
]

async function seed() {
  const [[{ count }]] = await pool.query('SELECT COUNT(*) as count FROM games')

  if (count > 0) {
    console.log(`games table already has ${count} rows — skipping seed.`)
    process.exit(0)
  }

  for (const g of games) {
    await pool.query(
      'INSERT INTO games (slug, title, subtitle, genre, consoles, tag, emoji, gradient) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [g.slug, g.title, g.subtitle, g.genre, JSON.stringify(g.consoles), g.tag, g.emoji, g.gradient],
    )
  }

  console.log(`Seeded ${games.length} games.`)
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
