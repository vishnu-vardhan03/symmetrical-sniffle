import { useEffect, useRef } from 'react'
import '../styles/vision.css'

export default function Vision() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = window.devicePixelRatio || 1

    let W = 0
    let H = 0

    const rs = () => {
      const rect = canvas.getBoundingClientRect()
      W = rect.width
      H = rect.height
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    rs()
    window.addEventListener('resize', rs)

    // simple dotted-world: scatter dots in a rough landmass band, plus a hub (India) with arcs to client cities
    const dots = []
    for (let i = 0; i < 460; i += 1) {
      const lon = Math.random()
      let lat = Math.random()
      // bias dots into two horizontal bands (northern + equatorial landmasses)
      if (Math.random() < 0.6) {
        lat = 0.28 + Math.random() * 0.22
      } else {
        lat = 0.5 + Math.random() * 0.25
      }
      dots.push({
        x: lon,
        y: lat,
        p: Math.random() * Math.PI * 2,
        s: 0.6 + Math.random() * 1.0,
      })
    }

    // hub + targets in normalized coords (x:0-1 left-right, y:0-1 top-bottom)
    const hub = { x: 0.70, y: 0.55 } // India-ish (right side)
    const targets = [
      { x: 0.18, y: 0.40 },
      { x: 0.30, y: 0.34 },
      { x: 0.46, y: 0.36 },
      { x: 0.40, y: 0.60 },
      { x: 0.83, y: 0.42 },
    ]
    let t = 0
    let frameId = 0

    const px = (nx) => nx * W
    const py = (ny) => ny * H

    const draw = () => {
      ctx.clearRect(0, 0, W, H)

      // dots
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i]
        const tw = reduce ? 0.5 : 0.35 + 0.35 * Math.sin(t * 0.02 + d.p)
        ctx.beginPath()
        ctx.arc(px(d.x), py(d.y), d.s, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(125, 180, 230, ${(tw * 0.5).toFixed(2)})`
        ctx.fill()
      }

      // arcs
      for (let j = 0; j < targets.length; j += 1) {
        const tg = targets[j]
        const x1 = px(hub.x)
        const y1 = py(hub.y)
        const x2 = px(tg.x)
        const y2 = py(tg.y)
        const mx = (x1 + x2) / 2
        const my = (y1 + y2) / 2 - Math.abs(x2 - x1) * 0.28 // lift control point for arc

        // base faint arc
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.quadraticCurveTo(mx, my, x2, y2)
        ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)'
        ctx.lineWidth = 1
        ctx.stroke()

        // travelling pulse
        if (!reduce) {
          const prog = (t * 0.004 + j * 0.2) % 1
          const bx = (1 - prog) * (1 - prog) * x1 + 2 * (1 - prog) * prog * mx + prog * prog * x2
          const by = (1 - prog) * (1 - prog) * y1 + 2 * (1 - prog) * prog * my + prog * prog * y2
          const grd = ctx.createRadialGradient(bx, by, 0, bx, by, 6)
          grd.addColorStop(0, 'rgba(167, 139, 250, 0.9)')
          grd.addColorStop(1, 'rgba(167, 139, 250, 0)')
          ctx.beginPath()
          ctx.arc(bx, by, 6, 0, Math.PI * 2)
          ctx.fillStyle = grd
          ctx.fill()
        }

        // target node
        ctx.beginPath()
        ctx.arc(x2, y2, 2.5, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(45, 212, 191, 0.8)'
        ctx.fill()
      }

      // hub node (glowing)
      const hg = ctx.createRadialGradient(px(hub.x), py(hub.y), 0, px(hub.x), py(hub.y), 16)
      hg.addColorStop(0, 'rgba(125, 211, 252, 0.9)')
      hg.addColorStop(1, 'rgba(125, 211, 252, 0)')
      ctx.beginPath()
      ctx.arc(px(hub.x), py(hub.y), 16, 0, Math.PI * 2)
      ctx.fillStyle = hg
      ctx.fill()

      ctx.beginPath()
      ctx.arc(px(hub.x), py(hub.y), 3.5, 0, Math.PI * 2)
      ctx.fillStyle = '#fff'
      ctx.fill()

      t += 1
      frameId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', rs)
    }
  }, [])

  return (
    <section className="vision-section">
      <div className="vision-glowline" />
      <div className="vision-mapwrap">
        <canvas id="map" className="vision-map" ref={canvasRef} />
      </div>
      <div className="vision-fade" />

      <div className="vision-content">
        <div className="vision-inner">
          <span className="vision-eyebrow">Our Vision</span>
          <h2 className="vision-title">
            Your team —
            <br />
            <span className="vision-g">across the world,</span>
            <br />
            in sync.
          </h2>
          <p className="vision-lead">
            4AT is the <b>offshore extended arm</b> of finance and accounting firms. Our skilled
            professionals work like your own in-house team — <b>at a fraction of the cost</b>, in
            your timezone when you need it, delivered offshore or hybrid.
          </p>
          <div className="vision-modes">
            <span className="vision-mode">
              <b>Offshore</b> &nbsp;our core
            </span>
            <span className="vision-mode">
              <b>Hybrid</b> &nbsp;offshore + onsite
            </span>
          </div>
          <div className="vision-quote">
            <p>
              &ldquo;Our clients get the capacity and expertise of a full team, without the cost or
              the hiring. That&rsquo;s what an extended arm should deliver.&rdquo;
            </p>
            <div className="vision-by">&mdash; Ravi Krovvidi, Founder</div>
          </div>
        </div>
      </div>
    </section>
  )
}
