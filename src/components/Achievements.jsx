import { useEffect, useRef, useState } from 'react'
import '../styles/achievements.css'

const D = [
  {
    y: '2019',
    hc: 2,
    t: 'Where it began',
    d: 'Two people, one belief — that finance and accounting firms deserve an offshore team that feels like their own.',
  },
  {
    y: 'FY21',
    hc: 3,
    t: 'First foundations',
    d: 'Small, deliberate beginnings — proving the model with our earliest client engagements.',
  },
  {
    y: 'FY22',
    hc: 46,
    t: 'Rapid growth',
    d: 'A breakout year — the team scaled fast as more firms trusted 4AT as their extended arm.',
  },
  {
    y: 'FY23',
    hc: 55,
    t: 'Building depth',
    d: 'Strengthening expertise and retention, deepening relationships with the firms we serve.',
  },
  {
    y: 'FY24',
    hc: 58,
    t: 'Steady expansion',
    d: 'Consistent, sustainable growth — adding specialists across finance and accounting.',
  },
  {
    y: 'FY25',
    hc: 73,
    t: 'Scaling the ecosystem',
    d: 'Hybrid delivery and AI workflows alongside a growing, skilled team.',
  },
  {
    y: 'FY26',
    hc: 80,
    t: 'Momentum',
    d: 'Eighty strong and still building — broader services, deeper capability.',
  },
  {
    y: 'FY27',
    hc: '90+',
    hcN: 90,
    t: 'The road ahead',
    d: 'Ninety and growing — an ecosystem of consulting, AI and talent under one brand.',
    proj: true,
  },
]

const maxHC = 90

function radiusFor(headcount, size) {
  const minRadius = size * 0.08
  const maxRadius = size * 0.46
  return minRadius + (maxRadius - minRadius) * Math.sqrt(headcount / maxHC)
}

function particleScaleFor(data) {
  const headcount = data.proj ? data.hcN : data.hc
  return 0.28 + 0.72 * Math.sqrt(headcount / maxHC)
}

export default function Achievements() {
  const canvasRef = useRef(null)
  const statsRef = useRef(null)
  const stageRef = useRef(null)

  // Stats count-up states
  const [statsLit, setStatsLit] = useState(false)
  const [stat1, setStat1] = useState(0)
  const [stat2, setStat2] = useState(0)
  const [stat3, setStat3] = useState(0)

  // Headcount timeline states
  const [curIndex, setCurIndex] = useState(0)
  const [hoverIndex, setHoverIndex] = useState(null)
  const [readoutHC, setReadoutHC] = useState(2)
  const displayIndex = hoverIndex ?? curIndex
  const targetRadiusRef = useRef(0)
  const currentRadiusRef = useRef(0)
  const particleAngleRef = useRef(0)
  const canvasSizeRef = useRef(0)
  const localParticlesRef = useRef([])

  const pausedRef = useRef(false)

  // Auto-play control ref
  const timerRef = useRef(null)

  // Setup count-up triggers via intersection observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setStatsLit(true)
          }
        })
      },
      { threshold: 0.1 }
    )

    if (statsRef.current) {
      observer.observe(statsRef.current)
    }

    return () => {
      observer.disconnect()
    }
  }, [])

  // Stat counting animation
  useEffect(() => {
    if (!statsLit) return

    let st = null
    const dur = 1200

    const frame = (ts) => {
      if (!st) st = ts
      const p = Math.min((ts - st) / dur, 1)

      setStat1(Math.round(p * 62))
      setStat2(Math.round(p * 5))
      setStat3(Math.round(p * 98))

      if (p < 1) {
        requestAnimationFrame(frame)
      }
    }

    requestAnimationFrame(frame)
  }, [statsLit])

  // Keep the original local particle circle for the growth visual.
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const context = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const pixelRatio = window.devicePixelRatio || 1
    const count = 1500

    localParticlesRef.current = Array.from({ length: count }, (_, index) => {
      const edgeBiased = Math.random() < 0.7
      return {
        angle: Math.random() * Math.PI * 2,
        radius: edgeBiased ? 0.78 + Math.random() * 0.22 : Math.sqrt(Math.random()) * 0.72,
        size: 0.75 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
        color: index % 3,
      }
    })

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      canvasSizeRef.current = rect.width
      canvas.width = rect.width * pixelRatio
      canvas.height = rect.width * pixelRatio
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)

      if (currentRadiusRef.current === 0) {
        const initial = radiusFor(D[0].hc, rect.width)
        currentRadiusRef.current = initial
        targetRadiusRef.current = initial
      }
    }

    resize()
    window.addEventListener('resize', resize)

    let frameId = 0
    const render = () => {
      const size = canvasSizeRef.current
      const center = size * 0.5
      context.clearRect(0, 0, size, size)
      currentRadiusRef.current += (targetRadiusRef.current - currentRadiusRef.current) * 0.08

      const colors = ['45,212,191', '125,211,252', '167,139,250']
      for (const particle of localParticlesRef.current) {
        const drift = reduce ? 0 : Math.sin(particleAngleRef.current * 2.4 + particle.phase) * 0.018
        const angle = particle.angle + (reduce ? 0 : particleAngleRef.current * (0.18 + particle.radius * 0.18))
        const distance = currentRadiusRef.current * Math.max(0.04, particle.radius + drift)
        const alpha = 0.18 + Math.pow(particle.radius, 2.2) * 0.62

        context.beginPath()
        context.arc(
          center + Math.cos(angle) * distance,
          center + Math.sin(angle) * distance,
          particle.size,
          0,
          Math.PI * 2,
        )
        context.fillStyle = `rgba(${colors[particle.color]},${alpha.toFixed(2)})`
        context.fill()
      }

      context.beginPath()
      context.arc(center, center, currentRadiusRef.current, 0, Math.PI * 2)
      context.strokeStyle = 'rgba(255,255,255,0.16)'
      context.lineWidth = 1
      context.stroke()

      if (!reduce) particleAngleRef.current += 0.004
      frameId = requestAnimationFrame(render)
    }

    frameId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  // Auto-play timeline control
  const startAuto = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) return

    stopAuto()
    timerRef.current = setInterval(() => {
      if (pausedRef.current) return
      setCurIndex((prev) => (prev + 1) % D.length)
    }, 2600)
  }

  const stopAuto = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }

  // Handle intersection for starting auto play
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startAuto()
          } else {
            stopAuto()
          }
        })
      },
      { threshold: 0.1 }
    )

    if (stageRef.current) {
      observer.observe(stageRef.current)
    }

    return () => {
      observer.disconnect()
      stopAuto()
    }
  }, [])

  // Synchronize index transitions
  useEffect(() => {
    const d = D[displayIndex]
    const headcount = d.proj ? d.hcN : d.hc
    targetRadiusRef.current = radiusFor(headcount, canvasSizeRef.current)
    window.dispatchEvent(new CustomEvent('ach-growth-particle-scale', {
      detail: { scale: particleScaleFor(d) },
    }))

    // Readout Headcount counting transition
    if (d.proj) {
      setReadoutHC('90+')
    } else {
      let st = null
      const dur = 600
      const fromVal = typeof readoutHC === 'number' ? readoutHC : parseInt(readoutHC) || 0
      const toVal = d.hc

      const tick = (ts) => {
        if (!st) st = ts
        const p = Math.min((ts - st) / dur, 1)
        setReadoutHC(Math.round(fromVal + (toVal - fromVal) * p))

        if (p < 1) {
          requestAnimationFrame(tick)
        }
      }
      requestAnimationFrame(tick)
    }
  }, [displayIndex])

  const handleStepClick = (index) => {
    setCurIndex(index)
    setHoverIndex(null)
    startAuto() // Restart auto-play interval
  }

  const handleStepHover = (index) => {
    setHoverIndex(index)
  }

  const restoreActiveParticleScale = () => {
    setHoverIndex(null)
  }

  return (
    <section className="ach-section">
      {/* TOP: headline + stats */}
      <div className="ach-top" ref={statsRef}>
        <div>
          <h2>
            From insight to impact —
            <br />
            <span className="ach-g">empowering businesses and future talent.</span>
          </h2>
          <a className="ach-cta" href="#">
            <span className="ach-t">Get started now</span>
            <span className="ach-a">&rarr;</span>
          </a>
        </div>
        <div className="ach-stats">
          <div className={`ach-stat ${statsLit ? 'ach-lit' : ''}`}>
            <div className="ach-n">{stat1}+</div>
            <div className="ach-l">Finance &amp; accounting firms supported</div>
          </div>
          <div className={`ach-stat ${statsLit ? 'ach-lit' : ''}`}>
            <div className="ach-n">{stat2}+</div>
            <div className="ach-l">Years as an offshore partner</div>
          </div>
          <div className={`ach-stat ${statsLit ? 'ach-lit' : ''}`}>
            <div className="ach-n">{stat3}%</div>
            <div className="ach-l">Client retention rate</div>
          </div>
        </div>
      </div>
      <p className="ach-note">Stats are placeholders — replace with real 4AT figures before launch.</p>

      <div className="ach-divider" />

      {/* GROWTH ORBIT (headcount growth visual) */}
      <div className="ach-growth">
        <div className="ach-ghead">
        <span className="ach-eyebrow">Our Growth</span>
        <h3>
          From <span className="ach-g">2 people</span> to a <span className="ach-g">90+ team</span>.
        </h3>
        <p>Real headcount growth since 2019 — built steadily, year after year.</p>
      </div>

      <div
        className="ach-stage"
        ref={stageRef}
        onMouseEnter={() => {
          pausedRef.current = true
        }}
        onMouseLeave={() => {
          pausedRef.current = false
        }}
        >
        <div className="ach-orbwrap">
          <div className="ach-readout">
            <div className="ach-num">{readoutHC}</div>
            <div className="ach-cap">Team members</div>
          </div>
        </div>
        <div className="ach-right">
          <div className="ach-yr">{D[displayIndex].y}</div>
          <h4>{D[displayIndex].t}</h4>
          <p>{D[displayIndex].d}</p>
          <div className="ach-track">
            <div className="ach-tline">
              <div
                className="ach-tfill"
                style={{ width: `${(displayIndex / (D.length - 1)) * 100}%` }}
              />
            </div>
            <div className="ach-yrs">
              {D.map((step, idx) => (
                <button
                  key={idx}
                  className={`ach-ystep ${idx === displayIndex ? 'ach-active' : ''}`}
                  onClick={() => handleStepClick(idx)}
                  onMouseEnter={() => handleStepHover(idx)}
                  onMouseLeave={restoreActiveParticleScale}
                  onFocus={() => handleStepHover(idx)}
                  onBlur={restoreActiveParticleScale}
                >
                  {step.y}
                </button>
              ))}
            </div>
          </div>
          <p className="ach-note">Real headcount figures. FY26–27 (90+) is a projection.</p>
        </div>
        </div>
      </div>
    </section>
  )
}
