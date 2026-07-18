import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Link, NavLink } from 'react-router-dom'

export default function Header() {
  const [visible, setVisible] = useState(true)
  useEffect(() => { let last = window.scrollY; const listen = () => { setVisible(window.scrollY < 80 || window.scrollY < last); last = window.scrollY }; window.addEventListener('scroll', listen, { passive: true }); return () => window.removeEventListener('scroll', listen) }, [])
  const navClass = ({ isActive }) => `relative transition-colors ${isActive ? 'text-orange-400' : 'text-slate-300 hover:text-orange-300'}`
  return <motion.header animate={{ y: visible ? 0 : -100 }} transition={{ duration: .3 }} className="sticky top-0 z-50 border-b border-slate-800 bg-slate-950/90 backdrop-blur-xl"><nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4"><Link to="/" className="text-xl font-bold tracking-tight text-orange-500">Mantra Gupta</Link><div className="flex items-center gap-5 text-sm font-medium"><NavLink to="/" end className={navClass}>Home</NavLink><NavLink to="/about" className={navClass}>About</NavLink><NavLink to="/projects" className={navClass}>Projects</NavLink><NavLink to="/contact" className={navClass}>Contact</NavLink><a href="/mantra-gupta-resume.pdf" download className="rounded-lg bg-orange-600 px-3 py-2 text-white transition hover:-translate-y-0.5 hover:bg-orange-700">Resume ↓</a></div></nav></motion.header>
}
