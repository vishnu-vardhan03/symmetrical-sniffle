const TAU = Math.PI * 2

function seededRandom(seed) {
  let value = seed >>> 0
  return () => {
    value += 0x6d2b79f5
    let t = value
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function createArray(count) {
  return new Float32Array(count * 3)
}

function setPoint(array, index, x, y, z) {
  const i = index * 3
  array[i] = x
  array[i + 1] = y
  array[i + 2] = z
}

function repeatToCount(points, count, jitter = 0.015) {
  const out = createArray(count)
  const random = seededRandom(points.length + count)

  for (let i = 0; i < count; i += 1) {
    const source = points[i % points.length]
    setPoint(
      out,
      i,
      source[0] + (random() - 0.5) * jitter,
      source[1] + (random() - 0.5) * jitter,
      source[2] + (random() - 0.5) * jitter,
    )
  }

  return out
}

function sphereShape(count, radius = 3.8, options = {}) {
  const { offsetX = 0, offsetY = 0, offsetZ = 0, flatten = 1, noise = 0.18 } = options
  const out = createArray(count)
  const random = seededRandom(41 + count)

  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / Math.max(1, count - 1)) * 2
    const r = Math.sqrt(1 - y * y)
    const theta = i * Math.PI * (3 - Math.sqrt(5))
    const wobble = 1 - noise / 2 + random() * noise
    setPoint(
      out,
      i,
      Math.cos(theta) * r * radius * wobble + offsetX,
      y * radius * flatten * wobble + offsetY,
      Math.sin(theta) * r * radius * wobble + offsetZ,
    )
  }

  return out
}

function circleParticleShape(count) {
  const out = createArray(count)
  const random = seededRandom(59 + count)

  for (let i = 0; i < count; i += 1) {
    if (i % 4 !== 0) {
      // Keep the growth circle airy even though the global system has many points.
      setPoint(out, i, 0, 0, 200)
      continue
    }

    const angle = random() * TAU
    const radius = 0.88 + Math.pow(random(), 0.72) * 0.12
    const jitter = (random() - 0.5) * 0.025

    setPoint(
      out,
      i,
      Math.cos(angle) * (radius + jitter),
      Math.sin(angle) * (radius + jitter),
      (random() - 0.5) * 0.28,
    )
  }

  return out
}

function globeShellShape(count, radius = 4.4, options = {}) {
  const out = createArray(count)
  const {
    offsetX = 0,
    offsetY = 0,
    offsetZ = 0,
    flatten = 1,
    bandStrength = 0.42,
  } = options
  const random = seededRandom(79 + count)

  for (let i = 0; i < count; i += 1) {
    const band = i % 7
    const t = (i / count) * TAU * 7
    const y = ((band / 6) - 0.5) * 1.75
    const ringRadius = Math.sqrt(Math.max(0.08, 1 - y * y * 0.32))
    const jitter = (random() - 0.5) * 0.08
    const latitudeWave = Math.sin(t * 0.7 + band) * bandStrength * 0.12

    setPoint(
      out,
      i,
      Math.cos(t) * ringRadius * radius + offsetX + jitter,
      (y + latitudeWave) * radius * 0.42 * flatten + offsetY,
      Math.sin(t) * ringRadius * radius + offsetZ + (random() - 0.5) * 0.1,
    )
  }

  return out
}

function infinityShape(count, { scale = 1, offsetX = 0, offsetY = 0 } = {}) {
  const out = createArray(count)
  const random = seededRandom(97 + count)

  for (let i = 0; i < count; i += 1) {
    const t = (i / count) * TAU
    const wave = Math.sin(t)
    const denom = 1 + wave * wave
    const centerX = (Math.cos(t) / denom) * 4.9 * scale
    const centerY = (Math.sin(t) * Math.cos(t) / denom) * 3.05 * scale
    const tubeAngle = random() * TAU
    const tubeRadius = (0.18 + random() * 0.32) * scale
    const normalX = Math.sin(t)
    const normalY = Math.cos(t) * 0.75
    const depth = Math.sin(t * 2) * 0.42 * scale

    setPoint(
      out,
      i,
      centerX + normalX * Math.cos(tubeAngle) * tubeRadius + offsetX,
      centerY + normalY * Math.cos(tubeAngle) * tubeRadius + offsetY,
      depth + Math.sin(tubeAngle) * tubeRadius * 1.4,
    )
  }

  return out
}

function persistentLoopShape(count, { scale = 1, offsetX = 0, offsetY = 0 } = {}) {
  const out = createArray(count)
  const random = seededRandom(127 + count)

  const samplePath = (choice, t) => {
    if (choice < 0.34) {
      const a = t * TAU
      return {
        x: -1.25 + Math.cos(a) * 1.45,
        y: -1.05 + Math.sin(a) * 1.18,
        nx: Math.cos(a),
        ny: Math.sin(a),
      }
    }

    if (choice < 0.68) {
      const a = t * TAU
      return {
        x: 1.25 + Math.cos(a) * 1.32,
        y: 1.05 + Math.sin(a) * 1.32,
        nx: Math.cos(a),
        ny: Math.sin(a),
      }
    }

    if (choice < 0.84) {
      return {
        x: 0.0,
        y: -1.4 + t * 3.15,
        nx: 1,
        ny: 0,
      }
    }

    const leftArm = choice < 0.92
    return {
      x: leftArm ? -1.45 + t * 1.45 : 0.42 + t * 1.25,
      y: leftArm ? -0.02 + t * 0.04 : 0.08 - t * 0.08,
      nx: 0,
      ny: 1,
    }
  }

  for (let i = 0; i < count; i += 1) {
    const choice = random()
    const t = random()
    const p = samplePath(choice, t)
    const tubeAngle = random() * TAU
    const tubeRadius = (0.18 + random() * 0.34) * scale
    const ribbonBias = Math.sin(t * Math.PI) * 0.08 * scale

    setPoint(
      out,
      i,
      (p.x * 1.28) * scale + offsetX + p.nx * Math.cos(tubeAngle) * tubeRadius,
      p.y * scale + offsetY + p.ny * Math.cos(tubeAngle) * tubeRadius + ribbonBias,
      Math.sin(tubeAngle) * tubeRadius * 1.35 + Math.sin((p.x + p.y) * 1.2) * 0.18,
    )
  }

  return out
}

function splitDnaShape(count, { scale = 1, horizontalSpread = 6.35, offsetY = 0 } = {}) {
  const out = createArray(count)
  const random = seededRandom(181 + count)

  for (let i = 0; i < count; i += 1) {
    const side = random() < 0.5 ? -1 : 1
    const isRung = random() < 0.24
    const t = random()
    const phase = t * TAU * 3.15
    const y = (t - 0.5) * 9.4 * scale + offsetY
    const helixRadius = 0.92 * scale
    const centerX = side * horizontalSpread * scale
    const strand = random() < 0.5 ? -1 : 1

    if (isRung) {
      const rungProgress = random()
      const edge = Math.cos(phase) * helixRadius
      setPoint(
        out,
        i,
        centerX + (rungProgress * 2 - 1) * Math.abs(edge) + (random() - 0.5) * 0.08,
        y + (random() - 0.5) * 0.09,
        Math.sin(phase) * 0.5 * scale + (random() - 0.5) * 0.14,
      )
      continue
    }

    const tubeAngle = random() * TAU
    const tubeRadius = (0.09 + random() * 0.16) * scale
    const strandX = strand * Math.cos(phase) * helixRadius
    const strandZ = strand * Math.sin(phase) * 0.74 * scale

    setPoint(
      out,
      i,
      centerX + strandX + Math.cos(tubeAngle) * tubeRadius,
      y + Math.sin(tubeAngle) * tubeRadius,
      strandZ + Math.sin(tubeAngle) * tubeRadius * 0.7,
    )
  }

  return out
}

function splitPipeShape(count, { scale = 1, horizontalSpread = 8.8, offsetY = 0 } = {}) {
  const out = createArray(count)
  const random = seededRandom(199 + count)

  for (let i = 0; i < count; i += 1) {
    const side = random() < 0.5 ? -1 : 1
    const t = random()
    const y = (t - 0.5) * 11.4 * scale + offsetY
    const phase = t * TAU * 1.65 + side * 0.6
    const tubeAngle = random() * TAU
    const tubeRadius = (0.55 + random() * 0.25) * scale
    const centerX = side * horizontalSpread * scale + Math.sin(phase) * 0.26 * scale

    setPoint(
      out,
      i,
      centerX + Math.cos(tubeAngle) * tubeRadius,
      y + Math.sin(phase * 1.6 + tubeAngle) * 0.11 * scale,
      Math.sin(tubeAngle) * tubeRadius,
    )
  }

  return out
}

function verticalBeamShape(count, { scale = 1, horizontalSpread = 10.5, offsetY = 0 } = {}) {
  const out = createArray(count)
  const random = seededRandom(211 + count)

  for (let i = 0; i < count; i += 1) {
    if (i % 3 !== 0) {
      setPoint(out, i, 0, 0, 200)
      continue
    }

    const progress = random()
    const side = random() < 0.5 ? -1 : 1
    const y = (progress - 0.5) * 13.2 * scale + offsetY
    const taper = Math.pow(Math.sin(progress * Math.PI), 0.48)
    const core = random() < 0.74
    const radius = core
      ? (0.025 + random() * 0.13) * taper * scale
      : (0.16 + random() * 0.75) * taper * scale
    const angle = random() * TAU

    setPoint(
      out,
      i,
      side * horizontalSpread * scale + Math.cos(angle) * radius,
      y + (random() - 0.5) * 0.06,
      Math.sin(angle) * radius * 0.42,
    )
  }

  return out
}

function gridShape(count, width = 8.6, height = 4.8) {
  const out = createArray(count)
  const random = seededRandom(113 + count)
  const cols = Math.ceil(Math.sqrt(count * 1.65))
  const rows = Math.ceil(count / cols)

  for (let i = 0; i < count; i += 1) {
    const x = (i % cols) / Math.max(1, cols - 1) - 0.5
    const y = Math.floor(i / cols) / Math.max(1, rows - 1) - 0.5
    const wave = Math.sin(x * TAU * 2.4 + y * 4.0)
    setPoint(
      out,
      i,
      x * width + (random() - 0.5) * 0.08,
      -y * height + (random() - 0.5) * 0.08,
      wave * 0.55 + (random() - 0.5) * 0.45,
    )
  }

  return out
}

function stackShape(count, columns = 3) {
  const out = createArray(count)
  const random = seededRandom(157 + count)
  const perColumn = Math.ceil(count / columns)

  for (let i = 0; i < count; i += 1) {
    const col = i % columns
    const row = Math.floor(i / columns) % perColumn
    const progress = row / Math.max(1, perColumn - 1)
    const x = (col - (columns - 1) / 2) * 2.7
    const y = (0.5 - progress) * 5.5
    setPoint(
      out,
      i,
      x + Math.sin(progress * TAU * 4 + col) * 0.22 + (random() - 0.5) * 0.12,
      y + (random() - 0.5) * 0.08,
      Math.cos(progress * TAU * 3 + col) * 0.75,
    )
  }

  return out
}

function logoMarkShape(count, { scale = 1, offsetX = 0, offsetY = 0 } = {}) {
  const out = createArray(count)
  const random = seededRandom(223 + count)
  const bands = [
    { points: [[-3.28, -1.58], [-2.62, -1.58], [-1.28, 1.64], [-1.62, 1.64]], weight: 1.34, z: 0.08 },
    { points: [[-1.62, 1.64], [-1.28, 1.64], [-0.1, -0.18], [-0.52, -0.84]], weight: 0.86, z: 0.1 },
    { points: [[0.1, -0.18], [1.28, 1.64], [1.62, 1.64], [0.52, -0.84]], weight: 0.86, z: 0.1 },
    { points: [[1.28, 1.64], [1.62, 1.64], [3.28, -1.58], [2.62, -1.58]], weight: 1.34, z: 0.08 },
    { points: [[-1.48, -1.9], [-0.92, -1.9], [0, -0.2], [-0.32, 0.28]], weight: 0.96, z: 0.34 },
    { points: [[0.92, -1.9], [1.48, -1.9], [0.32, 0.28], [0, -0.2]], weight: 0.96, z: 0.34 },
    { points: [[-0.56, -1.62], [-0.22, -1.62], [0, -1.18], [-0.17, -0.92]], weight: 0.22, z: 0.5 },
    { points: [[0.22, -1.62], [0.56, -1.62], [0.17, -0.92], [0, -1.18]], weight: 0.22, z: 0.5 },
  ]

  const totalWeight = bands.reduce((sum, band) => sum + band.weight, 0)

  for (let i = 0; i < count; i += 1) {
    let pick = random() * totalWeight
    let band = bands[0]

    for (let s = 0; s < bands.length; s += 1) {
      pick -= bands[s].weight
      if (pick <= 0) {
        band = bands[s]
        break
      }
    }

    const [a, b, c, d] = band.points
    const u = random()
    const v = random()
    const x = a[0] * (1 - u) * (1 - v) + b[0] * u * (1 - v) + c[0] * u * v + d[0] * (1 - u) * v
    const y = a[1] * (1 - u) * (1 - v) + b[1] * u * (1 - v) + c[1] * u * v + d[1] * (1 - u) * v

    setPoint(
      out,
      i,
      x * scale + offsetX,
      y * scale + offsetY,
      (band.z + (random() - 0.5) * 0.16) * scale,
    )
  }

  return out
}

function colorArray(count) {
  const out = createArray(count)
  const random = seededRandom(307 + count)
  const palette = [
    [0.49, 0.83, 0.99],
    [0.65, 0.55, 0.98],
    [0.18, 0.83, 0.75],
    [0.96, 0.98, 1],
  ]

  for (let i = 0; i < count; i += 1) {
    const color = palette[Math.floor(random() * palette.length)]
    const energy = 0.72 + random() * 0.35
    setPoint(out, i, color[0] * energy, color[1] * energy, color[2] * energy)
  }

  return out
}

function randomDirections(count) {
  const out = createArray(count)
  const random = seededRandom(389 + count)

  for (let i = 0; i < count; i += 1) {
    const theta = random() * TAU
    const z = random() * 2 - 1
    const r = Math.sqrt(1 - z * z)
    const power = 1.8 + random() * 4.8
    setPoint(out, i, Math.cos(theta) * r * power, Math.sin(theta) * r * power, z * power)
  }

  return out
}

export function createParticleShapeSet(count, { isMobile = false } = {}) {
  const safeCount = Math.max(1000, count)
  const heroRadius = isMobile ? 3.05 : 5.15
  const sectionRadius = isMobile ? 2.5 : 3.85

  return {
    colors: colorArray(safeCount),
    blast: randomDirections(safeCount),
    shapes: [
      sphereShape(safeCount, heroRadius),
      persistentLoopShape(safeCount, {
        scale: isMobile ? 1.04 : 1.9,
        offsetX: isMobile ? 0 : 4.55,
        offsetY: isMobile ? -0.1 : 0.0,
      }),
      splitDnaShape(safeCount, {
        scale: isMobile ? 0.58 : 1.16,
        horizontalSpread: isMobile ? 5.6 : 8.4,
        offsetY: isMobile ? -0.2 : -0.35,
      }),
      splitPipeShape(safeCount, {
        scale: isMobile ? 0.68 : 1,
        horizontalSpread: isMobile ? 4.15 : 11.8,
        offsetY: isMobile ? -0.2 : -0.15,
      }),
      circleParticleShape(safeCount),
      verticalBeamShape(safeCount, {
        scale: isMobile ? 0.74 : 1,
        horizontalSpread: isMobile ? 3.8 : 10.5,
        offsetY: -0.1,
      }),
      sphereShape(safeCount, sectionRadius, { offsetX: isMobile ? 0 : 2.2, flatten: 0.82 }),
      gridShape(safeCount, isMobile ? 5.2 : 8.2, isMobile ? 4.2 : 4.8),
      logoMarkShape(safeCount, {
        scale: isMobile ? 0.72 : 1.12,
        offsetY: isMobile ? -0.08 : -0.06,
      }),
    ],
  }
}

export function smoothstep(value) {
  const x = Math.min(1, Math.max(0, value))
  return x * x * (3 - 2 * x)
}
