"use client"

import Hero from '../components/Hero'
import Navbar from '../components/Navbar'
import ParticleCanvas from '../components/ParticleCanvas'
import SmoothScroll from '../components/SmoothScroll'
import Vision from '../components/Vision'
import Pillars from '../components/Pillars'
import Achievements from '../components/Achievements'
import HowWeWork from '../components/HowWeWork'
import Clients from '../components/Clients'
import WhyChooseUs from '../components/WhyChooseUs'
import CTAFooter from '../components/CTAFooter'
import '../styles/hero.css'

export default function App() {
  return (
    <SmoothScroll>
      <div className="bg-grid" />
      <ParticleCanvas />
      <Navbar />
      <div className="hero-container">
        <Hero />
      </div>
      <Vision />
      <Pillars />
      <Achievements />
      <HowWeWork />
      <Clients />
      <WhyChooseUs />
      <CTAFooter />
    </SmoothScroll>
  )
}
