import Reveal from './Reveal.jsx'
import { useConsoles, isConsoleAvailable } from '../lib/useConsoles.js'
import './Consoles.css'

const CONSOLES = [
  {
    id: 'ps4',
    code: 'PS4',
    name: 'PS4',
    full: 'PlayStation 4',
    direction: 'left',
    specs: ['Full HD gaming', 'DualShock 4 controllers', 'GTA 5, Spider-Man, God of War & more'],
    emoji: '🎮',
  },
  {
    id: 'ps5',
    code: 'PS5',
    name: 'PS5',
    full: 'PlayStation 5',
    direction: 'up',
    specs: ['4K · Ray tracing', 'DualSense haptic controllers', 'GTA 6, Spider-Man 2 & next-gen AAA'],
    emoji: '🕹️',
  },
  {
    id: 'pc',
    code: 'PC',
    name: 'PC',
    full: 'Gaming PC',
    direction: 'right',
    specs: ['RTX-class graphics · 165Hz displays', 'Mechanical keyboard & gaming mouse', 'Elden Ring, Cyberpunk 2077 & more'],
    emoji: '🖥️',
  },
  {
    id: 'ps2',
    code: 'PS2',
    name: 'PS2',
    full: 'PlayStation 2',
    direction: 'right',
    specs: ['Classic retro gaming', 'Dual analog controllers', 'GTA San Andreas, God of War & nostalgia hits'],
    emoji: '📀',
  },
]

export default function Consoles() {
  const { consoles, loading } = useConsoles()

  return (
    <section className="section" id="consoles">
      <div className="container">
        <span className="eyebrow">Our Setups</span>
        <h2 className="section-title">Pick Your Platform</h2>
        <p className="section-sub">
          Availability updates live — check back here to see what's ready to play.
        </p>

        <div className="consoles-grid">
          {CONSOLES.map((c) => {
            const available = loading ? true : isConsoleAvailable(consoles, c.code)
            return (
              <Reveal key={c.id} direction={c.direction} className="console-card-wrap">
                <div className={`console-card ${!available ? 'console-card-soon' : ''}`}>
                  <div className="console-card-top">
                    <span className="console-emoji">{c.emoji}</span>
                    <span className={`badge ${available ? 'badge-green' : 'badge-pink'}`}>
                      {!available && <span className="dot-pulse" />}
                      {available ? 'Available Now' : 'Coming Soon'}
                    </span>
                  </div>
                  <h3 className="console-name">{c.name}</h3>
                  <p className="console-full">{c.full}</p>
                  <ul className="console-specs">
                    {c.specs.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
