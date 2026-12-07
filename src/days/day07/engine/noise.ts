function hashGradient(index: number): number {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453
  return (value - Math.floor(value)) * 2 - 1
}

// Ruido simplex 1D: gradientes deterministas y atenuación suave entre celdas.
export function simplex1D(value: number): number {
  const cell = Math.floor(value)
  const x0 = value - cell
  const x1 = x0 - 1
  let n0 = 0
  let n1 = 0
  let attenuation = 1 - x0 * x0
  if (attenuation > 0) {
    attenuation *= attenuation
    n0 = attenuation * attenuation * hashGradient(cell) * x0
  }
  attenuation = 1 - x1 * x1
  if (attenuation > 0) {
    attenuation *= attenuation
    n1 = attenuation * attenuation * hashGradient(cell + 1) * x1
  }
  return (n0 + n1) * 0.395
}

export function smoothNoise(time: number, seed = 0): number {
  return simplex1D(time * 0.72 + seed * 13.7) * 0.72
    + simplex1D(time * 1.31 + seed * 4.3 + 17) * 0.28
}
