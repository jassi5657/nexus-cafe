import { NavLink } from 'react-router-dom'
import Hero from '../components/Hero.jsx'
import Consoles from '../components/Consoles.jsx'
import Pricing from '../components/Pricing.jsx'
import Carousel from '../components/Carousel.jsx'
import Reveal from '../components/Reveal.jsx'
import { useGames } from '../lib/useGames.js'
import { useConsoles, isConsoleAvailable } from '../lib/useConsoles.js'
import { useSeo } from '../lib/useSeo.js'
import { CONSOLES } from '../lib/constants.js'
import './Home.css'

export default function Home() {
  useSeo({
    path: '/',
    description:
      "Banga's first gaming cafe. PS4, PS5 (coming soon) and high-end gaming PCs. GTA 5, God of War, Spider-Man and more AAA titles. Book your seat online.",
  })
  const { games, loading, error } = useGames()
  const { consoles, loading: consolesLoading } = useConsoles()
  const nostalgia = games.filter((g) => g.tag === 'Nostalgia')
  const byConsole = CONSOLES.filter((c) => consolesLoading || isConsoleAvailable(consoles, c))
    .map((c) => ({
      platform: c,
      items: games.filter((g) => g.consoles.includes(c)),
    }))
    .filter((group) => group.items.length > 0)

  return (
    <>
      <Hero />

      <section className="section featured-games">
        <div className="container">
          {loading && <p className="games-status">Loading games…</p>}
          {error && <p className="games-status games-status-error">Couldn't load games: {error}</p>}
        </div>

        {!loading &&
          !error &&
          byConsole.map(({ platform, items }) => (
            <div key={platform} className="container featured-games-group">
              <div className="featured-header">
                <Reveal direction="left">
                  <div>
                    <span className="eyebrow">Game Library</span>
                    <h2 className="section-title">{platform} Games</h2>
                  </div>
                </Reveal>
                <Reveal direction="right">
                  <NavLink to="/games" className="btn btn-ghost">
                    View Full List
                  </NavLink>
                </Reveal>
              </div>
              <Carousel items={items} />
            </div>
          ))}
      </section>

      {!loading && !error && nostalgia.length > 0 && (
        <section className="section featured-games nostalgia-games">
          <div className="container">
            <div className="featured-header">
              <Reveal direction="left">
                <div>
                  <span className="eyebrow">Retro Corner</span>
                  <h2 className="section-title">Nostalgia Games</h2>
                  <p className="section-sub nostalgia-sub">
                    The cafe classics — GTA Vice City, CS 1.6, NFS Most Wanted and more. Relive
                    the LAN-cafe era.
                  </p>
                </div>
              </Reveal>
              <Reveal direction="right">
                <NavLink to="/games" className="btn btn-ghost">
                  View Full List
                </NavLink>
              </Reveal>
            </div>
          </div>
          <div className="container">
            <Carousel items={nostalgia} />
          </div>
        </section>
      )}

      <Consoles />
      <Pricing />

      <section className="section cta-band">
        <div className="container cta-band-inner">
          <Reveal direction="left">
            <div>
              <h2 className="section-title">Ready to level up?</h2>
              <p className="section-sub cta-sub">
                Grab a seat at Banga's gaming community hub. Walk-ins welcome, seats go fast
                on weekends.
              </p>
            </div>
          </Reveal>
          <Reveal direction="right">
            <NavLink to="/games" className="btn btn-primary cta-btn">
              Explore the Full Game List
            </NavLink>
          </Reveal>
        </div>
      </section>
    </>
  )
}
