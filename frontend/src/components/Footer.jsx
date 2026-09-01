import { NavLink } from 'react-router-dom'
import './Footer.css'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="footer-glow" />
      <div className="container footer-inner">
        <div className="footer-brand">
          <div className="navbar-logo">
            <span className="navbar-logo-mark">⚡</span>
            <span>
              NEXUS<span className="gradient-text">.cafe</span>
            </span>
          </div>
          <p className="footer-tagline">
            Banga's first gaming cafe. PS4, PS5 &amp; high-end gaming PCs under one roof.
          </p>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/games">Games</NavLink>
          <NavLink to="/#consoles">Consoles</NavLink>
          <NavLink to="/#pricing">Pricing</NavLink>
        </div>

        <div className="footer-col">
  <h4>Visit Us</h4>

  <p className="location">
    📍 Bharo Mazara, Banga, Punjab
  </p>

  <a
    href="https://maps.app.goo.gl/2NJfKAB5bX6Yer1F8"
    target="_blank"
    rel="noopener noreferrer"
    className="map-link"
  >
    📍 View on Google Maps →
  </a>

  <p>🕒 10:00 AM – 7:00 PM, All Days</p>
  <p>📞 +91 7009742487</p>
</div>
      </div>

      <div className="container footer-bottom">
        <p>© {year} NEXUS Gaming Cafe, Banga. All rights reserved.</p>
        <p className="footer-signature">First &amp; only gaming cafe in Banga.</p>
      </div>
    </footer>
  )
}
