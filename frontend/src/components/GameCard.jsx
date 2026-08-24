import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import './GameCard.css'

export default function GameCard({ game }) {
  const [imageFailed, setImageFailed] = useState(false)
  const bookHref = `/book?game=${encodeURIComponent(game.title)}&platform=${encodeURIComponent(
    game.consoles[0] || 'PS4',
  )}`

  return (
    <div className="game-card">
      <div className="game-card-art" style={{ background: game.gradient }}>
        {game.image_url && !imageFailed ? (
          <img
            className="game-card-image"
            src={game.image_url}
            alt={game.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="game-card-emoji">{game.emoji}</span>
        )}
        {game.tag && (
          <span
            className={`badge game-card-tag ${
              game.tag === 'Coming Soon' ? 'badge-pink' : 'badge-purple'
            }`}
          >
            {game.tag}
          </span>
        )}
      </div>
      <div className="game-card-body">
        <h3 className="game-card-title">{game.title}</h3>
        <p className="game-card-subtitle">{game.subtitle}</p>
        <p className="game-card-genre">{game.genre}</p>
        <div className="game-card-consoles">
          {game.consoles.map((c) => (
            <span key={c} className="game-card-console">
              {c}
            </span>
          ))}
        </div>
        <NavLink to={bookHref} className="btn btn-primary game-card-book-btn">
          Book Slot
        </NavLink>
      </div>
    </div>
  )
}
