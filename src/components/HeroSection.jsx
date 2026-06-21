"use client"

import { Canvas } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import HeroGlobe3D from './HeroGlobe3D'
import Hero from './Hero'
import { useEffect, useRef } from 'react'
import gsap from 'gsap'

export default function HeroSection() {
  const containerRef = useRef(null)
  const globeWrapperRef = useRef(null)
  const contentRef = useRef(null)

  useEffect(() => {
    let ctx = gsap.context(() => {
      // Pin the whole hero container
      gsap.to(containerRef.current, {
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=2000",
          pin: true,
          scrub: 1,
        }
      })

      // Fade out text, scale up globe
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "+=2000",
          scrub: 1,
        }
      })

      tl.to(contentRef.current, {
        opacity: 0,
        y: -100,
        duration: 1
      }, 0)

      tl.to(globeWrapperRef.current, {
        scale: 2.5,
        y: 200,
        duration: 2,
        ease: "power2.inOut"
      }, 0)

    }, containerRef)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={containerRef} className="relative w-full h-screen overflow-hidden bg-[#08060d]">
      <div ref={globeWrapperRef} className="absolute inset-0 z-0">
        <Canvas camera={{ position: [0, 0, 3], fov: 45 }}>
          <Environment preset="city" />
          <HeroGlobe3D />
        </Canvas>
      </div>
      
      <div ref={contentRef} className="relative z-10 flex flex-col items-center justify-center w-full h-full pointer-events-none">
        <div className="pointer-events-auto">
          <Hero />
        </div>
      </div>
    </div>
  )
}
