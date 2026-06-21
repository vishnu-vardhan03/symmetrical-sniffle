import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * A highly optimized WebGL Particle System that repels from the mouse cursor.
 * Uses BufferGeometry and a custom ShaderMaterial to handle 10,000+ particles at 60fps.
 */
export default function Particles({ count = 5000, radius = 5, strength = 2.0 }) {
  const pointsRef = useRef()
  const { viewport } = useThree()

  // Track the mouse position in world space
  const mousePos = useMemo(() => new THREE.Vector3(), [])
  // Keep track of the "smoothed" mouse position for organic damping
  const targetMousePos = useMemo(() => new THREE.Vector3(), [])

  // 1. Generate random particle positions and colors once
  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)

    const palette = [
      new THREE.Color('#a78bfa'), // Violet
      new THREE.Color('#2dd4bf'), // Teal
      new THREE.Color('#7dd3fc'), // Sky Blue
    ]

    for (let i = 0; i < count; i++) {
      // Random position within a sphere volume
      const r = radius * Math.cbrt(Math.random())
      const theta = Math.random() * 2 * Math.PI
      const phi = Math.acos(2 * Math.random() - 1)

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      pos[i * 3 + 2] = r * Math.cos(phi)

      // Random color from palette
      const c = palette[Math.floor(Math.random() * palette.length)]
      col[i * 3] = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return [pos, col]
  }, [count, radius])

  // 2. Define the Custom Shader Material
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector3(0, 0, 0) },
    uRadius: { value: 2.5 }, // Influence radius of the cursor
    uStrength: { value: strength } // Repulsion strength
  }), [strength])

  const vertexShader = `
    uniform float uTime;
    uniform vec3 uMouse;
    uniform float uRadius;
    uniform float uStrength;
    
    attribute vec3 color;
    varying vec3 vColor;

    void main() {
      vColor = color;
      
      // Original particle position
      vec3 pos = position;
      
      // Subtle natural floating animation
      pos.y += sin(uTime + pos.x * 2.0) * 0.1;
      pos.x += cos(uTime + pos.y * 2.0) * 0.1;

      // Mouse Repulsion Logic
      vec3 dir = pos - uMouse; // Direction from mouse to particle
      float dist = length(dir); // Distance to mouse
      
      // If particle is within influence radius
      if(dist < uRadius) {
        // Calculate force (stronger when closer)
        float force = smoothstep(uRadius, 0.0, dist) * uStrength;
        // Push particle outward
        pos += normalize(dir) * force;
      }

      vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
      
      // Size attenuation (closer particles appear larger)
      gl_PointSize = 4.0 * (100.0 / -mvPosition.z);
      gl_Position = projectionMatrix * mvPosition;
    }
  `

  const fragmentShader = `
    varying vec3 vColor;

    void main() {
      // Create a soft circular point instead of a hard square
      float dist = length(gl_PointCoord - vec2(0.5));
      if(dist > 0.5) discard; // Crop to circle
      
      // Smooth fade towards the edges
      float alpha = smoothstep(0.5, 0.1, dist);
      
      gl_FragColor = vec4(vColor, alpha * 0.8);
    }
  `

  // 3. Update Loop
  useFrame((state) => {
    if (!pointsRef.current) return

    // Update time uniform for natural floating
    pointsRef.current.material.uniforms.uTime.value = state.clock.elapsedTime

    // Map normalized mouse (-1 to 1) to world space coordinates
    // Assuming the camera is looking at Z=0
    targetMousePos.set(
      (state.pointer.x * viewport.width) / 2,
      (state.pointer.y * viewport.height) / 2,
      0
    )

    // Smoothly lerp (ease) the shader's mouse position to the real mouse position
    // This creates the organic "spring/damping" effect as forces are applied
    mousePos.lerp(targetMousePos, 0.1)
    pointsRef.current.material.uniforms.uMouse.value.copy(mousePos)
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending} // Adds a nice glow effect
      />
    </points>
  )
}
