export function turbulence(x: number, y: number, time: number): number {
  return Math.sin(x * 0.031 + time * 1.13) * 0.55
    + Math.sin(y * 0.027 - time * 0.79) * 0.3
    + Math.sin((x + y) * 0.014 + time * 0.43) * 0.15
}
