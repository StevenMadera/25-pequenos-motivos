export function smoothNoise(time: number, seed = 0): number {
  const a = Math.sin(time * 1.73 + seed * 17.1)
  const b = Math.sin(time * 2.91 + seed * 8.7 + 1.2)
  const c = Math.sin(time * 0.83 + seed * 31.4 + 2.4)
  return (a * 0.48 + b * 0.32 + c * 0.2)
}
