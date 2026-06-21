'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import '../styles/pillars.css'

gsap.registerPlugin(ScrollTrigger)

export default function Pillars() {
  const sectionRef = useRef(null)
  const cardsRef = useRef(null)

  useEffect(() => {
    const section = sectionRef.current
    const container = cardsRef.current
    if (!section || !container) return undefined

    const cards = gsap.utils.toArray('.pillars-card', container)
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduce) {
      gsap.set(cards, { opacity: 1, y: 0, scale: 1 })
      cards.forEach((card) => card.classList.add('is-visible'))
      return undefined
    }

    gsap.set(cards, {
      opacity: 0,
      y: 96,
      scale: 0.93,
      rotationX: -8,
      filter: 'blur(10px)',
      transformPerspective: 1000,
    })

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      const reveal = (card) => {
        gsap.to(card, {
          opacity: 1,
          y: 0,
          scale: 1,
          rotationX: 0,
          filter: 'blur(0px)',
          duration: 0.8,
          ease: 'power4.out',
          onStart: () => card.classList.add('is-visible'),
        })
      }

      // Mobile: each stacked card reveals when it scrolls into view.
      mm.add('(max-width: 880px)', () => {
        cards.forEach((card) => {
          ScrollTrigger.create({
            trigger: card,
            start: 'top 86%',
            once: true,
            onEnter: () => reveal(card),
          })
        })
      })

      // Desktop: pin the section so every card gets its own deliberate reveal beat.
      mm.add('(min-width: 881px)', () => {
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: container,
            start: 'top 18%',
            end: '+=1500',
            pin: container,
            scrub: 0.65,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        })

        cards.forEach((card, index) => {
          timeline.to(
            card,
            {
              opacity: 1,
              y: 0,
              scale: 1,
              rotationX: 0,
              filter: 'blur(0px)',
              duration: 0.52,
              ease: 'power4.out',
              onStart: () => card.classList.add('is-visible'),
              onReverseComplete: () => card.classList.remove('is-visible'),
            },
            index * 0.86,
          )

          if (index < cards.length - 1) {
            timeline.to({}, { duration: 0.34 })
          }
        })

        timeline.to({}, { duration: 0.42 })
      })

      return () => mm.revert()
    }, section)

    const refresh = () => ScrollTrigger.refresh()
    refresh()
    window.addEventListener('load', refresh)

    return () => {
      window.removeEventListener('load', refresh)
      ctx.revert()
    }
  }, [])

  return (
    <section className="pillars-section" ref={sectionRef}>
      <span className="pillars-eyebrow">What 4AT Does</span>
      <h2 className="pillars-title">
        One brand. <span className="pillars-g">Three pillars</span> working as one.
      </h2>
      <p className="pillars-sub">
        Everything 4AT offers sits in three connected pillars — expert <b>Consulting</b>, practical{' '}
        <b>AI</b>, and career-building <b>Academy</b> — all delivered through our offshore and
        hybrid model.
      </p>

      <div className="pillars-cards" ref={cardsRef}>
        {/* Card 1: Consulting */}
        <div className="pillars-card pillars-sky" data-i="0">
          <div className="pillars-glow pillars-g-sky" />
          <div className="pillars-row">
            <span className="pillars-num">01</span>
            <span className="pillars-badge pillars-b-sky">4AT Consulting</span>
          </div>
          <h3>Financial Strategy &amp; Advisory</h3>
          <p>
            Structured consulting that helps firms plan, manage and optimize performance —
            accounting, audit, advisory, tax and strategy.
          </p>
          <div className="pillars-art">
            <svg
              viewBox="0 0 300 190"
              xmlns="http://www.w3.org/2000/svg"
              className="orbart c-cons"
              style={{ width: '100%', height: 'auto' }}
            >
              <defs>
                <radialGradient id="orb-c-cons" cx="38%" cy="32%" r="75%">
                  <stop offset="0%" stopColor="#bae6fd" />
                  <stop offset="45%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#0c4a6e" />
                </radialGradient>
                <linearGradient id="ring-c-cons" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#a78bfa" stopOpacity=".25" />
                </linearGradient>
              </defs>
              <circle
                className="pulse"
                cx="150"
                cy="95"
                r="86"
                fill="none"
                stroke="#38bdf8"
                strokeOpacity=".15"
                strokeWidth="1"
              />
              <g className="spin">
                <circle
                  cx="150"
                  cy="95"
                  r="70"
                  fill="none"
                  stroke="url(#ring-c-cons)"
                  strokeWidth="1.5"
                  strokeDasharray="3 7"
                />
                <circle cx="220" cy="95" r="4" fill="#38bdf8" />
              </g>
              <g className="float">
                <circle cx="150" cy="95" r="54" fill="url(#orb-c-cons)" />
                <ellipse cx="133" cy="76" rx="20" ry="12" fill="#ffffff" fillOpacity=".28" />
              </g>
              <circle cx="150" cy="13" r="3" fill="#a78bfa" />
            </svg>
          </div>
          <div className="pillars-spacefill" />
          <a className="pillars-learn pillars-l-sky" href="#">
            Explore Consulting &rarr;
          </a>
          <div className="pillars-bar pillars-bar-sky" />
        </div>

        {/* Card 2: AI */}
        <div className="pillars-card pillars-violet" data-i="1">
          <div className="pillars-glow pillars-g-violet" />
          <div className="pillars-row">
            <span className="pillars-num">02</span>
            <span className="pillars-badge pillars-b-violet">4AT AI</span>
          </div>
          <h3>Intelligent Automation &amp; Analytics</h3>
          <p>
            Practical AI that automates financial workflows and turns data into real-time,
            decision-ready insight.
          </p>
          <div className="pillars-art">
            <svg
              viewBox="0 0 300 190"
              xmlns="http://www.w3.org/2000/svg"
              className="orbart c-ai"
              style={{ width: '100%', height: 'auto' }}
            >
              <defs>
                <radialGradient id="orb-c-ai" cx="38%" cy="32%" r="75%">
                  <stop offset="0%" stopColor="#ddd6fe" />
                  <stop offset="45%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#4c1d95" />
                </radialGradient>
                <linearGradient id="ring-c-ai" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#a78bfa" />
                  <stop offset="100%" stopColor="#7dd3fc" stopOpacity=".25" />
                </linearGradient>
              </defs>
              <circle
                className="pulse"
                cx="150"
                cy="95"
                r="86"
                fill="none"
                stroke="#a78bfa"
                strokeOpacity=".15"
                strokeWidth="1"
              />
              <g className="spin">
                <circle
                  cx="150"
                  cy="95"
                  r="70"
                  fill="none"
                  stroke="url(#ring-c-ai)"
                  strokeWidth="1.5"
                  strokeDasharray="3 7"
                />
                <circle cx="220" cy="95" r="4" fill="#a78bfa" />
              </g>
              <g className="float">
                <circle cx="150" cy="95" r="54" fill="url(#orb-c-ai)" />
                <ellipse cx="133" cy="76" rx="20" ry="12" fill="#ffffff" fillOpacity=".28" />
              </g>
              <circle cx="150" cy="13" r="3" fill="#7dd3fc" />
            </svg>
          </div>
          <div className="pillars-spacefill" />
          <a className="pillars-learn pillars-l-violet" href="#">
            Explore AI &rarr;
          </a>
          <div className="pillars-bar pillars-bar-violet" />
        </div>

        {/* Card 3: Academy */}
        <div className="pillars-card pillars-teal" data-i="2">
          <div className="pillars-glow pillars-g-teal" />
          <div className="pillars-row">
            <span className="pillars-num">03</span>
            <span className="pillars-badge pillars-b-teal">4AT Academy</span>
          </div>
          <h3>Skill Development &amp; Enablement</h3>
          <p>
            Industry-ready talent built through practical training in finance, accounting and
            technology — with mentorship and certification.
          </p>
          <div className="pillars-art">
            <svg
              viewBox="0 0 300 190"
              xmlns="http://www.w3.org/2000/svg"
              className="orbart c-acad"
              style={{ width: '100%', height: 'auto' }}
            >
              <defs>
                <radialGradient id="orb-c-acad" cx="38%" cy="32%" r="75%">
                  <stop offset="0%" stopColor="#a7f3d0" />
                  <stop offset="45%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#0f766e" />
                </radialGradient>
                <linearGradient id="ring-c-acad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#2dd4bf" />
                  <stop offset="100%" stopColor="#7dd3fc" stopOpacity=".25" />
                </linearGradient>
              </defs>
              <circle
                className="pulse"
                cx="150"
                cy="95"
                r="86"
                fill="none"
                stroke="#2dd4bf"
                strokeOpacity=".15"
                strokeWidth="1"
              />
              <g className="spin">
                <circle
                  cx="150"
                  cy="95"
                  r="70"
                  fill="none"
                  stroke="url(#ring-c-acad)"
                  strokeWidth="1.5"
                  strokeDasharray="3 7"
                />
                <circle cx="220" cy="95" r="4" fill="#2dd4bf" />
              </g>
              <g className="float">
                <circle cx="150" cy="95" r="54" fill="url(#orb-c-acad)" />
                <ellipse cx="133" cy="76" rx="20" ry="12" fill="#ffffff" fillOpacity=".28" />
              </g>
              <circle cx="150" cy="13" r="3" fill="#7dd3fc" />
            </svg>
          </div>
          <div className="pillars-spacefill" />
          <a className="pillars-learn pillars-l-teal" href="#">
            Explore Academy &rarr;
          </a>
          <div className="pillars-bar pillars-bar-teal" />
        </div>
      </div>

      <p className="pillars-bridge">Strategy, technology and talent — pulling in the same direction.</p>
    </section>
  )
}
