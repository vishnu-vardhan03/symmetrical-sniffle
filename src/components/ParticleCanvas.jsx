'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import useScrollAnimation from '../hooks/useScrollAnimation'
import { createParticleShapeSet, smoothstep } from '../utils/particleShapes'

const CAMERA_Z = 18
const DESKTOP_COUNT = 22000
const MOBILE_COUNT = 7000
const GROWTH_ORB_SHAPE_INDEX = 4
const HOW_WE_WORK_SHAPE_INDEX = 5
const SECTION_SELECTORS = [
  '.hero-container',
  '.vision-section',
  '.pillars-section',
  '.ach-section',
  '.ach-growth',
  '.hww-section',
  '.cl-section',
  '.wcu-section',
  '.ctaf-cta-section',
]

const vertexShader = `
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uBaseSize;
  uniform float uMotion;
  uniform float uOpacity;
  attribute vec3 color;
  varying vec3 vColor;
  varying float vDepth;

  void main() {
    vColor = color;
    vec3 pos = position;
    pos.x += sin(uTime * 0.65 + pos.y * 0.9) * 0.015 * uMotion;
    pos.y += cos(uTime * 0.55 + pos.x * 0.75) * 0.015 * uMotion;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vDepth = smoothstep(28.0, 6.0, -mvPosition.z);
    gl_PointSize = uBaseSize * uPixelRatio * (18.0 / max(6.0, -mvPosition.z));
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vDepth;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.08, d) * (0.5 + vDepth * 0.42) * uOpacity;
    gl_FragColor = vec4(vColor, alpha);
  }
`

function lerp(a, b, t) {
  return a + (b - a) * t
}

function createInitialPositions(shape) {
  const out = new Float32Array(shape.length)
  out.set(shape)
  return out
}

export default function ParticleCanvas() {
  const mountRef = useRef(null)
  const progressRef = useRef({ progress: 0, targetProgress: 0 })
  const shapeCountRef = useRef(0)
  const growthOrbScaleRef = useRef({ current: 1, target: 1 })

  useScrollAnimation({
    progressRef,
    sectionCount: SECTION_SELECTORS.length,
    sectionSelectors: SECTION_SELECTORS,
    enabled: true,
  })

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return undefined

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mobileQuery = window.matchMedia('(max-width: 760px)')
    const isMobile = () => mobileQuery.matches
    const count = isMobile() ? MOBILE_COUNT : DESKTOP_COUNT
    const data = createParticleShapeSet(count, { isMobile: isMobile() })
    const { shapes, colors, blast } = data
    shapeCountRef.current = shapes.length

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100)
    camera.position.z = CAMERA_Z

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'high-performance',
    })
    renderer.setClearColor(0x000000, 0)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.4 : 1.75))
    mount.appendChild(renderer.domElement)

    const positions = createInitialPositions(shapes[0])
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: renderer.getPixelRatio() },
        uBaseSize: { value: isMobile() ? 4.2 : 3.6 },
        uMotion: { value: 1 },
        uOpacity: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
    })

    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    scene.add(points)

    const pointer = new THREE.Vector2(-10, -10)
    const easedPointer = new THREE.Vector2(-10, -10)
    const viewport = { width: 1, height: 1 }
    let raf = 0
    let alive = true
    let clientsVisible = false
    let lastTime = performance.now()

    const resize = () => {
      const width = window.innerWidth
      const height = window.innerHeight
      renderer.setSize(width, height, false)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.4 : 1.75))
      material.uniforms.uPixelRatio.value = renderer.getPixelRatio()
      material.uniforms.uBaseSize.value = isMobile() ? 4.2 : 3.6
      camera.aspect = width / height
      camera.updateProjectionMatrix()

      const distance = camera.position.z
      viewport.height = 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * distance
      viewport.width = viewport.height * camera.aspect
    }

    const onPointerMove = (event) => {
      pointer.x = ((event.clientX / window.innerWidth) - 0.5) * viewport.width
      pointer.y = (0.5 - (event.clientY / window.innerHeight)) * viewport.height
    }

    const onPointerLeave = () => {
      pointer.set(-10, -10)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerleave', onPointerLeave)

    const clientsBanner = document.querySelector('.cl-banner')
    const growthOrb = document.querySelector('.ach-orbwrap')
    const onGrowthOrbScale = (event) => {
      growthOrbScaleRef.current.target = event.detail?.scale ?? 1
    }
    window.addEventListener('ach-growth-particle-scale', onGrowthOrbScale)

    const render = (time) => {
      if (!alive) return

      if (clientsBanner) {
        const rect = clientsBanner.getBoundingClientRect()
        const nextClientsVisible = rect.top < window.innerHeight && rect.bottom > 0

        if (nextClientsVisible !== clientsVisible) {
          clientsVisible = nextClientsVisible
          mount.style.opacity = clientsVisible ? '0' : ''
        }
      }

      const dt = Math.min(0.04, (time - lastTime) / 1000)
      lastTime = time

      const progressState = progressRef.current
      progressState.progress = lerp(
        progressState.progress,
        progressState.targetProgress,
        1 - Math.pow(0.0008, dt),
      )

      const raw = Math.min(shapes.length - 1, Math.max(0, progressState.progress))
      const shapeIndex = Math.floor(raw)
      const nextIndex = Math.min(shapes.length - 1, shapeIndex + 1)
      const local = raw - shapeIndex
      const morph = smoothstep(local)
      const explode = reduce ? 0 : Math.sin(local * Math.PI) * (isMobile() ? 0.58 : 0.82)
      const settled = reduce ? 0 : Math.max(0, 1 - explode * 1.25)
      const source = shapes[shapeIndex]
      const target = shapes[nextIndex]
      const pos = geometry.attributes.position.array
      const seconds = time * 0.001
      const useGrowthOrb = shapeIndex === GROWTH_ORB_SHAPE_INDEX || nextIndex === GROWTH_ORB_SHAPE_INDEX
      const useHowWeWorkBeam = shapeIndex === HOW_WE_WORK_SHAPE_INDEX || nextIndex === HOW_WE_WORK_SHAPE_INDEX
      let growthOrbX = 0
      let growthOrbY = 0
      let growthOrbScale = 1

      if (useGrowthOrb && growthOrb) {
        const rect = growthOrb.getBoundingClientRect()
        growthOrbX = ((rect.left + rect.width * 0.5) / window.innerWidth - 0.5) * viewport.width
        growthOrbY = (0.5 - (rect.top + rect.height * 0.5) / window.innerHeight) * viewport.height
        const orbScale = growthOrbScaleRef.current
        orbScale.current += (orbScale.target - orbScale.current) * 0.1
        growthOrbScale = Math.max(0.01, (rect.width / window.innerWidth) * viewport.width * 0.5 * orbScale.current)
      }

      const growthScale = growthOrbScaleRef.current.current
      material.uniforms.uBaseSize.value = (isMobile() ? 4.2 : 3.6) * (useGrowthOrb ? 0.78 + growthScale * 0.22 : useHowWeWorkBeam ? 0.82 : 1)
      material.uniforms.uOpacity.value = useGrowthOrb ? 0.14 + growthScale * 0.12 : useHowWeWorkBeam ? 0.3 : 1

      easedPointer.lerp(pointer, 0.08)
      const mouseRadius = isMobile() ? 1.2 : 1.75
      const mouseStrength = isMobile() ? 0.38 : 0.62

      for (let i = 0; i < count; i += 1) {
        const n = i * 3
        const sourceScale = shapeIndex === GROWTH_ORB_SHAPE_INDEX ? growthOrbScale : 1
        const targetScale = nextIndex === GROWTH_ORB_SHAPE_INDEX ? growthOrbScale : 1
        const sourceOffsetX = shapeIndex === GROWTH_ORB_SHAPE_INDEX ? growthOrbX : 0
        const sourceOffsetY = shapeIndex === GROWTH_ORB_SHAPE_INDEX ? growthOrbY : 0
        const targetOffsetX = nextIndex === GROWTH_ORB_SHAPE_INDEX ? growthOrbX : 0
        const targetOffsetY = nextIndex === GROWTH_ORB_SHAPE_INDEX ? growthOrbY : 0
        const sourceX = source[n] * sourceScale + sourceOffsetX
        const sourceY = source[n + 1] * sourceScale + sourceOffsetY
        const sourceZ = source[n + 2] * sourceScale
        const targetX = target[n] * targetScale + targetOffsetX
        const targetY = target[n + 1] * targetScale + targetOffsetY
        const targetZ = target[n + 2] * targetScale
        let x = sourceX + (targetX - sourceX) * morph + blast[n] * explode
        let y = sourceY + (targetY - sourceY) * morph + blast[n + 1] * explode
        let z = sourceZ + (targetZ - sourceZ) * morph + blast[n + 2] * explode

        const lineFlow = Math.sin(seconds * 1.6 + i * 0.021 + shapeIndex * 0.7) * 0.035 * settled
        const threadFlow = Math.cos(seconds * 1.1 + i * 0.013) * 0.028 * settled
        const dropSeed = (i * 16807) % 97

        if (dropSeed < 8) {
          const drop = ((seconds * 0.24 + dropSeed * 0.031 + i * 0.00009) % 1)
          const fall = Math.sin(drop * Math.PI)
          y += fall * 0.55 * settled
          z += fall * 0.18 * settled
        }

        x += lineFlow
        y += threadFlow
        z += (lineFlow - threadFlow) * 0.42

        const dx = x - easedPointer.x
        const dy = y - easedPointer.y
        const distSq = dx * dx + dy * dy

        if (distSq < mouseRadius * mouseRadius) {
          const dist = Math.max(0.001, Math.sqrt(distSq))
          const force = (1 - dist / mouseRadius) * mouseStrength
          x += (dx / dist) * force
          y += (dy / dist) * force
          z += force * 0.9
        }

        pos[n] = x
        pos[n + 1] = y
        pos[n + 2] = z
      }

      geometry.attributes.position.needsUpdate = true
      material.uniforms.uTime.value = seconds
      material.uniforms.uMotion.value = settled
      points.rotation.y = Math.sin(time * 0.00018) * 0.08
      points.rotation.x = Math.cos(time * 0.00014) * 0.035
      renderer.render(scene, camera)
      raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('ach-growth-particle-scale', onGrowthOrbScale)
      mount.style.opacity = ''
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [])

  return <div className="particle-canvas" ref={mountRef} aria-hidden="true" />
}
