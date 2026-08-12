import { NavLink } from 'react-router-dom'
import Reveal from './Reveal.jsx'
import { PLANS as BASE_PLANS } from '../lib/constants.js'
import './Pricing.css'

const PLAN_DISPLAY = {
  half: {
    name: '30 Minutes',
    players: '1 Player',
    direction: 'left',
    features: ['PS4 or Gaming PC', 'Any single-player title', 'Perfect for a quick session'],
  },
  'hour-solo': {
    name: '1 Hour',
    players: '1 Player',
    direction: 'up',
    popular: true,
    features: ['PS4, PS5* or Gaming PC', 'Full AAA game library', 'Most popular choice'],
  },
  'hour-duo': {
    name: '1 Hour',
    players: '2 Players',
    direction: 'right',
    features: ['Dual-seat co-op / versus', 'FIFA, Tekken, Mortal Kombat & more', 'Split-screen & multiplayer ready'],
  },
}

const PLANS = BASE_PLANS.map((plan) => ({ ...plan, ...PLAN_DISPLAY[plan.id] }))

export default function Pricing() {
  return (
    <section className="section" id="pricing">
      <div className="container">
        <span className="eyebrow">Pricing</span>
        <h2 className="section-title">Simple, Honest Rates</h2>
        <p className="section-sub">
          Pay for exactly the time you play. No membership, no hidden fees.
        </p>

        <div className="pricing-grid">
          {PLANS.map((plan) => (
            <Reveal key={plan.id} direction={plan.direction} className="pricing-card-wrap">
              <div className={`pricing-card ${plan.popular ? 'pricing-card-popular' : ''}`}>
                {plan.popular && <span className="pricing-badge">Best Value</span>}
                <p className="pricing-players">{plan.players}</p>
                <h3 className="pricing-name">{plan.name}</h3>
                <div className="pricing-price">
                  <span className="pricing-currency">₹</span>
                  <span className="pricing-amount">{plan.price}</span>
                </div>
                <ul className="pricing-features">
                  {plan.features.map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <NavLink
                  to={`/book?plan=${plan.id}`}
                  className={`btn ${plan.popular ? 'btn-primary' : 'btn-ghost'} pricing-btn`}
                >
                  Reserve Now
                </NavLink>
              </div>
            </Reveal>
          ))}
        </div>

        <p className="pricing-note">*PS5 sessions open October — pricing applies at launch.</p>
      </div>
    </section>
  )
}
