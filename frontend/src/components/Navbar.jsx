import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import './Navbar.css'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/games', label: 'Games' },
  { to: '/#consoles', label: 'Consoles', hash: '#consoles' },
  { to: '/#pricing', label: 'Pricing', hash: '#pricing' },
]

// NavLink's built-in isActive only checks pathname, so hash links like
// "/#consoles" would stay "active" anywhere on "/" (e.g. the hero section).
function isLinkActive(link, location) {
  if (link.hash) return location.pathname === '/' && location.hash === link.hash
  if (link.end) return location.pathname === '/' && !location.hash
  return location.pathname === link.to || location.pathname.startsWith(`${link.to}/`)
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="container navbar-inner">
        <NavLink to="/" className="navbar-logo" onClick={() => setOpen(false)}>
          <span className="navbar-logo-mark">⚡</span>
          <span>
            NEXUS<span className="gradient-text">.cafe</span>
          </span>
        </NavLink>

        <nav className="navbar-links">
          {LINKS.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.end}
              className={() => `navbar-link ${isLinkActive(link, location) ? 'active' : ''}`}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <NavLink to="/book" className="btn btn-primary navbar-cta">
          Book a Seat
        </NavLink>

        <button
          className={`navbar-burger ${open ? 'open' : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            className="navbar-mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            {LINKS.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={() =>
                  `navbar-mobile-link ${isLinkActive(link, location) ? 'active' : ''}`
                }
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/games" className="btn btn-primary" onClick={() => setOpen(false)}>
              Book a Seat
            </NavLink>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
