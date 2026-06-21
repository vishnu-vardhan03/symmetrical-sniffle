"use client"

import { useRef, useMemo, useEffect } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const vertexShader = `
uniform float uTime;
uniform vec3 uMouse;
uniform float uHover;
attribute vec3 color;
varying vec3 vColor;

void main() {
  vColor = color;
  vec3 pos = position;

  // Subtle natural movement
  pos.y += sin(uTime * 0.5 + pos.x * 2.0) * 0.02;

  // Mouse repulsion
  vec3 dir = pos - uMouse;
  float dist = length(dir);
  float force = smoothstep(1.2, 0.0, dist) * uHover;
  pos += normalize(dir) * force * 0.5;

  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  
  // Point size attenuation
  gl_PointSize = (3.2 + sin(uTime + pos.x) * 1.0) * (100.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}
`

const fragmentShader = `
varying vec3 vColor;

void main() {
  // Soft circular particle
  float dist = length(gl_PointCoord - vec2(0.5));
  if(dist > 0.5) discard;
  
  float alpha = smoothstep(0.5, 0.1, dist);
  gl_FragColor = vec4(vColor, alpha * 0.8);
}
`

export default function HeroGlobe3D() {
  const pointsRef = useRef()
  const { mouse, viewport, camera } = useThree()
  const mouseVec = useMemo(() => new THREE.Vector3(), [])
  const targetHover = useRef(0)

  const particleCount = 90000

  // Generate golden ratio sphere points
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(particleCount * 3)
    const col = new Float32Array(particleCount * 3)
    
    // Palette: #a78bfa, #2dd4bf, #7dd3fc
    const colorPalette = [
      new THREE.Color('#a78bfa'),
      new THREE.Color('#2dd4bf'),
      new THREE.Color('#7dd3fc')
    ]

    const phi = Math.PI * (3 - Math.sqrt(5)) // golden angle

    for (let i = 0; i < particleCount; i++) {
      const y = 1 - (i / (particleCount - 1)) * 2 // y goes from 1 to -1
      const radius = Math.sqrt(1 - y * y) // radius at y
      const theta = phi * i // golden angle increment

      const x = Math.cos(theta) * radius
      const z = Math.sin(theta) * radius

      // Random jitter for organic look
      const jitter = 0.9 + Math.random() * 0.2
      
      pos[i * 3] = x * jitter
      pos[i * 3 + 1] = y * jitter
      pos[i * 3 + 2] = z * jitter

      const c = colorPalette[i % 3]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return [pos, col]
  }, [])

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector3() },
    uHover: { value: 0 }
  }), [])

  useFrame((state) => {
    const time = state.clock.getElapsedTime()
    
    if (pointsRef.current) {
      // Rotate slowly
      pointsRef.current.rotation.y = time * 0.1
      pointsRef.current.rotation.x = 0.2 + Math.sin(time * 0.2) * 0.1
      
      // Update uniforms
      pointsRef.current.material.uniforms.uTime.value = time

      // Raycast mouse to world plane for repulsion
      mouseVec.set(mouse.x, mouse.y, 0)
      mouseVec.unproject(camera)
      mouseVec.sub(camera.position).normalize()
      const distance = -camera.position.z / mouseVec.z
      const intersectPos = camera.position.clone().add(mouseVec.multiplyScalar(distance))
      
      // Inverse rotation to match local space of the points
      intersectPos.applyEuler(new THREE.Euler(-pointsRef.current.rotation.x, -pointsRef.current.rotation.y, -pointsRef.current.rotation.z))
      
      pointsRef.current.material.uniforms.uMouse.value.lerp(intersectPos, 0.1)
    }
  })

  useEffect(() => {
    const handleMouseLeave = () => { targetHover.current = 0 }
    const handleMouseEnter = () => { targetHover.current = 1 }
    
    window.addEventListener('mouseout', handleMouseLeave)
    window.addEventListener('mouseover', handleMouseEnter)
    return () => {
      window.removeEventListener('mouseout', handleMouseLeave)
      window.removeEventListener('mouseover', handleMouseEnter)
    }
  }, [])

  useFrame(() => {
    if (pointsRef.current) {
      // Lerp hover force
      pointsRef.current.material.uniforms.uHover.value += (targetHover.current - pointsRef.current.material.uniforms.uHover.value) * 0.05
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={particleCount}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
