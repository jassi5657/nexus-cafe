import { useCallback, useEffect, useRef, useState } from 'react'
import GameCard from './GameCard.jsx'
import './Carousel.css'

export default function Carousel({ items }) {
  const trackRef = useRef(null)
  const [paused, setPaused] = useState(false)

  const scrollByCard = useCallback((dir) => {
    const track = trackRef.current
    if (!track) return
    const card = track.querySelector('.carousel-item')
    const step = card ? card.offsetWidth + 24 : 320
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4

    if (dir === 1 && atEnd) {
      track.scrollTo({ left: 0, behavior: 'smooth' })
    } else {
      track.scrollBy({ left: dir * step, behavior: 'smooth' })
    }
  }, [])

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => scrollByCard(1), 3200)
    return () => clearInterval(id)
  }, [paused, scrollByCard])

  return (
    <div
      className="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="carousel-track" ref={trackRef}>
        {items.map((game) => (
          <div className="carousel-item" key={game.id}>
            <GameCard game={game} />
          </div>
        ))}
      </div>

      <button
        className="carousel-arrow carousel-arrow-left"
        onClick={() => scrollByCard(-1)}
        aria-label="Previous game"
      >
        ‹
      </button>
      <button
        className="carousel-arrow carousel-arrow-right"
        onClick={() => scrollByCard(1)}
        aria-label="Next game"
      >
        ›
      </button>
    </div>
  )
}
