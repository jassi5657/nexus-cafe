import { useCallback, useEffect, useRef, useState } from 'react'
import GameCard from './GameCard.jsx'
import './Carousel.css'

function getCurrentIndex(track) {
  const trackRect = track.getBoundingClientRect()
  const center = trackRect.left + trackRect.width / 2
  const cards = Array.from(track.querySelectorAll('.carousel-item'))

  let closest = 0
  let minDist = Infinity
  cards.forEach((card, i) => {
    const rect = card.getBoundingClientRect()
    const cardCenter = rect.left + rect.width / 2
    const dist = Math.abs(cardCenter - center)
    if (dist < minDist) {
      minDist = dist
      closest = i
    }
  })
  return closest
}

export default function Carousel({ items }) {
  const trackRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const resumeTimer = useRef(null)

  const scrollByCard = useCallback(
    (dir) => {
      const track = trackRef.current
      if (!track) return
      const cards = track.querySelectorAll('.carousel-item')
      if (!cards.length) return

      const current = getCurrentIndex(track)
      const next = (current + dir + cards.length) % cards.length
      const card = cards[next]

      const trackRect = track.getBoundingClientRect()
      const cardRect = card.getBoundingClientRect()
      const delta = (cardRect.left + cardRect.width / 2) - (trackRect.left + trackRect.width / 2)
      track.scrollTo({ left: track.scrollLeft + delta, behavior: 'smooth' })
    },
    []
  )

  useEffect(() => {
    if (paused) return
    const id = setInterval(() => scrollByCard(1), 3200)
    return () => clearInterval(id)
  }, [paused, scrollByCard])

  useEffect(() => () => clearTimeout(resumeTimer.current), [])

  const pauseForInteraction = () => {
    clearTimeout(resumeTimer.current)
    setPaused(true)
  }

  const resumeAfterInteraction = () => {
    clearTimeout(resumeTimer.current)
    resumeTimer.current = setTimeout(() => setPaused(false), 2000)
  }

  return (
    <div
      className="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="carousel-track"
        ref={trackRef}
        onTouchStart={pauseForInteraction}
        onTouchEnd={resumeAfterInteraction}
      >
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
