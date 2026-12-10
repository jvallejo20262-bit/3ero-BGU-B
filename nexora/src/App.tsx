import { MotionConfig, motion, useScroll, useSpring } from 'motion/react'
import { useEffect } from 'react'
import { Navbar } from './components/Navbar'
import { Footer } from './components/Footer'
import { Hero } from './sections/Hero'
import { Intro } from './sections/Intro'
import { Solutions } from './sections/Solutions'
import { Products } from './sections/Products'
import { ConnectedIntelligence } from './sections/ConnectedIntelligence'
import { Why } from './sections/Why'
import { About } from './sections/About'
import { Contact } from './sections/Contact'
import { initSmoothScroll, scrollToId } from './lib/scroll'

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return <motion.div aria-hidden="true" style={{ scaleX }} className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-blue" />
}

export function App() {
  useEffect(() => {
    const stop = initSmoothScroll()
    // honour deep links like nexora.com/#contact
    const id = location.hash.slice(1)
    if (id) setTimeout(() => scrollToId(id), 100)
    return stop
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <Hero />
        <Intro />
        <Solutions />
        <Products />
        <ConnectedIntelligence />
        <Why />
        <About />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
