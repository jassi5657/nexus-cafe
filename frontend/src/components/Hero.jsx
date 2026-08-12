import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import './Hero.css'

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-bg">
        <div className="hero-blob hero-blob-cyan" />
        <div className="hero-blob hero-blob-pink" />
        <div className="hero-grid" />
      </div>

      <div className="container hero-inner">
        <motion.div
          className="badge badge-green hero-open-badge"
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="dot-pulse" /> Now Open in Banga
        </motion.div>

        <motion.h1
          className="hero-title"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          Banga's <span className="gradient-text">First Gaming Cafe</span>
          <br /> Is Now Live.
        </motion.h1>

        <motion.p
          className="hero-sub"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
        >
          There isn't another gaming cafe within a <strong>25&nbsp;km radius</strong> of Banga —
          which makes us the closest, and the best, place to play PS4, PS5 and high-end
          gaming PCs loaded with the latest AAA titles.
        </motion.p>

        <motion.div
          className="hero-cta-row"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
        >
          <NavLink to="/games" className="btn btn-primary">
            Explore Games
          </NavLink>
          <NavLink to="/#pricing" className="btn btn-ghost">
            View Pricing
          </NavLink>
        </motion.div>

        <motion.div
          className="hero-stats"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.4 }}
        >
          <div className="hero-stat">
            <span className="hero-stat-num gradient-text">#1</span>
            <span className="hero-stat-label">Gaming Cafe in Banga</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="hero-stat-num gradient-text">25km</span>
            <span className="hero-stat-label">Zero Competition Radius</span>
          </div>
          <div className="hero-stat-divider" />
          <div className="hero-stat">
            <span className="hero-stat-num gradient-text">16+</span>
            <span className="hero-stat-label">AAA Titles &amp; Growing</span>
          </div>
        </motion.div>
      </div>

      <div className="hero-scroll-cue">
        <span>Scroll</span>
        <div className="hero-scroll-line" />
      </div>
    </section>
  )
}
