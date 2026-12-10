export const THEME = {
  wine: '#1a0910', wineLight: '#3a1522', rose: '#c58e9a',
  rosePale: '#f0dce0', cream: '#f8eee2', gold: '#d8bd8a',
  skyTop: '#2d1a3d', skyBottom: '#8b4a6b',
  sphereSize: 'min(78vw, 360px)',
  particleCount: 300, reducedParticleCount: 150, dprMax: 2,
  gravity: 10, airDrag: 0.986, calmEnergy: 0.018,
  calmDurationMs: 1200, shakeCooldownMs: 1200,
  shakeThreshold: 500, motionThreshold: 17,
  maxImpulse: 1.8, maxDelta: 0.032,
  entranceMs: 3000, finaleMs: 3000, shakeMs: 600,
  spring: { stiffness: 120, damping: 14 },
} as const
