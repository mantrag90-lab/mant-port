import { AnimatePresence, motion } from 'framer-motion'
import { Outlet, useLocation } from 'react-router-dom'
import Header from './components/Header/Header'
import Footer from './components/Footer/Footer'
import ScrollExperience from './components/ui/ScrollExperience'
import Chatbot from './components/Chatbot/Chatbot'

function Layout() {
  const location = useLocation()
  const isDark = true
  return <div className="min-h-screen bg-slate-950 text-slate-100">
    <ScrollExperience /><Header />
    <main className="min-h-[calc(100vh-10rem)]"><AnimatePresence mode="wait"><motion.div key={location.pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .28 }}><Outlet context={{ isDark }} /></motion.div></AnimatePresence></main>
    <Footer />
    <Chatbot />
  </div>
}
export default Layout
