import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import GameCard from '../components/GameCard.jsx'
import Reveal from '../components/Reveal.jsx'
import { useGames } from '../lib/useGames.js'
import { useSeo } from '../lib/useSeo.js'
import { CONSOLES, GAME_TAGS } from '../lib/constants.js'
import './Games.css'

const FILTERS = ['All', ...CONSOLES]
const TAG_FILTERS = ['All', ...GAME_TAGS]

export default function Games() {
  useSeo({
    title: 'Game Library',
    path: '/games',
    description:
      'Browse every game at NEXUS Gaming Cafe, Banga — GTA 5, God of War, Spider-Man, FIFA and more AAA titles on PS4, PS5 and gaming PCs. Filter by platform and book a seat.',
  })
  const { games, loading, error } = useGames()
  const [filter, setFilter] = useState('All')
  const [tagFilter, setTagFilter] = useState('All')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return games.filter((g) => {
      const matchesConsole = filter === 'All' || g.consoles.includes(filter)
      const matchesTag = tagFilter === 'All' || g.tag === tagFilter
      const matchesQuery = g.title.toLowerCase().includes(query.trim().toLowerCase())
      return matchesConsole && matchesTag && matchesQuery
    })
  }, [games, filter, tagFilter, query])

  return (
    <div className="games-page">
      <section className="games-hero">
        <div className="container">
          <Reveal direction="up">
            <span className="eyebrow">Full Library</span>
            <h1 className="section-title">Every Game We Run</h1>
            <p className="section-sub">
              From open-world epics to competitive fighters — filter by platform and find your
              next session.
            </p>
          </Reveal>

          <Reveal direction="up" delay={0.15}>
            <div className="games-controls">
              <div className="games-filters">
                {FILTERS.map((f) => (
                  <button
                    key={f}
                    className={`games-filter-btn ${filter === f ? 'active' : ''}`}
                    onClick={() => setFilter(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
              <input
                className="games-search"
                type="text"
                placeholder="Search games…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <div className="games-controls games-controls-tags">
              <div className="games-filters">
                {TAG_FILTERS.map((t) => (
                  <button
                    key={t}
                    className={`games-filter-btn games-filter-btn-tag ${tagFilter === t ? 'active' : ''}`}
                    onClick={() => setTagFilter(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="container games-grid-section">
        {loading && <p className="games-status">Loading games…</p>}
        {error && <p className="games-status games-status-error">Couldn't load games: {error}</p>}
        {!loading && !error && filtered.length === 0 ? (
          <p className="games-empty">No games match your search.</p>
        ) : null}
        {!loading && !error && filtered.length > 0 && (
          <div className="games-grid">
            {filtered.map((game, i) => (
              <motion.div
                key={game.id}
                initial={{ opacity: 0, x: i % 2 === 0 ? -60 : 60 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: (i % 4) * 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                <GameCard game={game} />
              </motion.div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
