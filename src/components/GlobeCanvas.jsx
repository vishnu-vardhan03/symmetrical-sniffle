import { useEffect, useRef } from 'react'

export default function GlobeCanvas() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined

    const ctx = canvas.getContext('2d')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const touch = window.matchMedia('(hover: none)').matches
    const N = 1200
    const cols = ['167,139,250', '45,212,191', '125,211,252']
    const pts = []

    for (let i = 0; i < N; i += 1) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / N)
      const th = Math.PI * (1 + Math.sqrt(5)) * i
      const j = 0.9 + Math.random() * 0.2
      pts.push({
        x: Math.sin(phi) * Math.cos(th) * j,
        y: Math.cos(phi) * j,
        z: Math.sin(phi) * Math.sin(th) * j,
        c: cols[i % 3],
        s: 1.5 + Math.random() * 2.5,
      })
    }

    let sz = 0
    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      sz = rect.width
      canvas.width = sz * dpr
      canvas.height = sz * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    let angY = 0
    let angX = 0.4
    let velY = 0.0023
    let velX = 0
    let targetTiltY = 0
    let targetTiltX = 0
    let dragging = false
    let lastX = 0
    let lastY = 0
    let frameId = 0

    let mouseX = -1000
    let mouseY = -1000

    const onMouseMove = (e) => {
      const cx = window.innerWidth / 2
      const cy = window.innerHeight / 2
      targetTiltY = ((e.clientX - cx) / cx) * 0.5
      targetTiltX = ((e.clientY - cy) / cy) * 0.35
      
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      mouseX = e.clientX - rect.left
      mouseY = e.clientY - rect.top
    }

    const onMouseDown = (e) => {
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      canvas.style.cursor = 'grabbing'
    }

    const onMouseUp = () => {
      dragging = false
      canvas.style.cursor = 'grab'
    }

    const onDragMove = (e) => {
      if (!dragging) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      velY = dx * 0.00018
      velX = dy * 0.00015
      angY += dx * 0.005
      angX += dy * 0.004
      angX = Math.max(-1.1, Math.min(1.1, angX))
      lastX = e.clientX
      lastY = e.clientY
    }

    if (!touch && !reducedMotion) {
      window.addEventListener('mousemove', onMouseMove)
    }

    if (!touch) {
      canvas.style.pointerEvents = 'auto'
      canvas.style.cursor = 'grab'
      canvas.addEventListener('mousedown', onMouseDown)
      window.addEventListener('mouseup', onMouseUp)
      window.addEventListener('mousemove', onDragMove)
    }

    const draw = () => {
      ctx.clearRect(0, 0, sz, sz)
      const cx = sz / 2
      const cy = sz / 2
      const rad = sz * 0.4
      const ca = Math.cos(angY)
      const sa = Math.sin(angY)
      const ct = Math.cos(angX)
      const st = Math.sin(angX)

      for (let i = 0; i < N; i += 1) {
        const p = pts[i]
        const x1 = p.x * ca - p.z * sa
        const z1 = p.x * sa + p.z * ca
        const y1 = p.y * ct - z1 * st
        const z2 = p.y * st + z1 * ct
        const sc = 1 / (1.8 - z2 * 0.6)
        let px = cx + x1 * rad * sc
        let py = cy + y1 * rad * sc

        // Cursor reaction (repulsion)
        const dx = px - mouseX
        const dy = py - mouseY
        const dist = Math.sqrt(dx * dx + dy * dy)
        const maxDist = 120
        
        if (dist < maxDist && !touch) {
          const force = Math.pow((maxDist - dist) / maxDist, 2)
          px += (dx / dist) * force * 60
          py += (dy / dist) * force * 60
        }

        const al = 0.3 + (z2 + 1) * 0.5
        const r = p.s * sc * 2.8
        ctx.beginPath()
        ctx.arc(px, py, r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${p.c},${al.toFixed(2)})`
        ctx.fill()
      }
    }

    if (reducedMotion) {
      angY = 0.7
      draw()
      return () => {
        window.removeEventListener('resize', resize)
        window.removeEventListener('mousemove', onMouseMove)
        canvas.removeEventListener('mousedown', onMouseDown)
        window.removeEventListener('mouseup', onMouseUp)
        window.removeEventListener('mousemove', onDragMove)
      }
    }

    const loop = () => {
      if (!dragging) {
        velY += (0.0023 - velY) * 0.02
        velX += (0 - velX) * 0.04
        angY += velY
        angX += velX
        if (!touch) {
          angX += (targetTiltX + 0.4 - angX) * 0.015
          angY += targetTiltY * 0.0015
        }
        angX = Math.max(-1.1, Math.min(1.1, angX))
      }
      draw()
      frameId = requestAnimationFrame(loop)
    }

    frameId = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouseMove)
      canvas.removeEventListener('mousedown', onMouseDown)
      window.removeEventListener('mouseup', onMouseUp)
      window.removeEventListener('mousemove', onDragMove)
    }
  }, [])

  return <canvas id="globe" ref={canvasRef} aria-hidden="true" />
}
