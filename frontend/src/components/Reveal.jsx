import { motion } from 'framer-motion'

const DIRECTIONS = {
  left: { x: -80, y: 0 },
  right: { x: 80, y: 0 },
  up: { x: 0, y: 60 },
  down: { x: 0, y: -60 },
}

export default function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.7,
  once = true,
  amount = 0.2,
  className,
  as: Component = motion.div,
}) {
  const offset = DIRECTIONS[direction] || DIRECTIONS.up

  return (
    <Component
      className={className}
      initial={{ opacity: 0, x: offset.x, y: offset.y }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </Component>
  )
}
