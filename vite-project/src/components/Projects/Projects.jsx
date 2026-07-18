import { motion } from 'framer-motion'
import { useOutletContext } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import TiltCard from '../ui/TiltCard'

const projects = [
  { number: '01', title: 'Personal Portfolio', description: 'A responsive personal website built to present my learning journey, technical interests, and project work.', stack: ['HTML', 'CSS', 'JavaScript'], color: 'from-orange-500 to-rose-500' },
  { number: '02', title: 'Twitter-inspired UI', description: 'A polished social-media interface focused on responsive layout, visual hierarchy, and reusable Tailwind styling.', stack: ['Tailwind CSS', 'Responsive UI'], color: 'from-cyan-500 to-blue-600' },
  { number: '03', title: 'To-Do List App', description: 'A focused productivity application that helps users organise tasks with a clean, approachable React interface.', stack: ['React', 'Tailwind CSS'], color: 'from-violet-500 to-fuchsia-600' },
  { number: '04', title: 'Password Manager', description: 'A React-based project exploring form handling, state management, and thoughtful user-focused UI patterns.', stack: ['React', 'Tailwind CSS'], color: 'from-emerald-500 to-teal-600' },
]

export default function Projects() {
  const { isDark } = useOutletContext()
  return <section className="relative overflow-hidden px-6 py-20"><div className="project-orb project-orb-left" /><div className="project-orb project-orb-right" />
    <div className="relative mx-auto max-w-6xl"><Reveal><div className="max-w-3xl"><p className="text-sm font-semibold uppercase tracking-[.22em] text-orange-400">Selected work</p><h1 className="mt-4 text-5xl font-black tracking-tight sm:text-6xl">Learning by <span className="text-gradient">building in public.</span></h1><p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Each project is an opportunity to learn a new concept, improve my craft, and turn an idea into something people can use.</p></div></Reveal>
      <div className="mt-14 grid gap-6 md:grid-cols-2">{projects.map((project, index) => <Reveal key={project.title} delay={index * .08}><TiltCard className="project-card group relative h-full overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 p-7"><div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${project.color}`} /><motion.div className={`project-depth absolute -right-10 -top-10 h-44 w-44 rounded-full bg-gradient-to-br ${project.color} opacity-20 blur-2xl`} animate={{ scale: [1, 1.18, 1], rotate: [0, 20, 0] }} transition={{ duration: 6 + index, repeat: Infinity, ease: 'easeInOut' }} /><div className="relative"><p className="font-mono text-sm font-bold text-orange-400">{project.number}</p><h2 className="mt-8 text-2xl font-bold text-white">{project.title}</h2><p className="mt-4 leading-7 text-slate-300">{project.description}</p><div className="mt-7 flex flex-wrap gap-2">{project.stack.map((item) => <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-cyan-300" key={item}>{item}</span>)}</div><div className="mt-10 flex items-center gap-2 text-sm font-semibold text-orange-400">Explore project <motion.span className="inline-block" whileHover={{ x: 5 }}>→</motion.span></div></div></TiltCard></Reveal>)}</div>
      <Reveal><div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/60 p-8 sm:p-10"><div className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-center"><div><p className="text-sm font-semibold uppercase tracking-[.2em] text-cyan-400">In progress</p><h2 className="mt-3 text-2xl font-bold">Exploring backend development next.</h2><p className="mt-3 leading-7 text-slate-400">I&apos;m currently building my understanding of Node.js and MongoDB to create more complete, data-driven applications.</p></div><motion.div animate={{ rotateY: [0, 12, 0], rotateX: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }} className="mx-auto grid h-24 w-24 place-items-center rounded-2xl border border-cyan-400/30 bg-cyan-400/10 text-4xl shadow-lg shadow-cyan-500/10" style={{ perspective: 800 }}>⌘</motion.div></div></div></Reveal>
    </div>
  </section>
}
