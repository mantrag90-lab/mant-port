import { useRef } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

export default function TiltCard({ children, className = '' }) {
  const card = useRef(null)
  const reducedMotion = useReducedMotion()
  const onMove = (event) => {
    if (reducedMotion || !card.current) return
    const bounds = card.current.getBoundingClientRect()
    const x = (event.clientX - bounds.left) / bounds.width - .5
    const y = (event.clientY - bounds.top) / bounds.height - .5
    card.current.style.transform = `perspective(900px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) translateY(-5px)`
  }
  return <motion.article ref={card} onMouseMove={onMove} onMouseLeave={() => { if (card.current) card.current.style.transform = '' }} whileTap={{ scale: .99 }} className={`tilt-card transform-gpu ${className}`}>{children}</motion.article>
}
