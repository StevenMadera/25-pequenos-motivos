import { useMemo } from 'react'

interface DistantCandlesProps { lit: number; highlight: boolean; reduced?: boolean }

const waxColors = ['#f4e8d2', '#d8a64f', '#9b3f48', '#e7d4a5', '#526b63', '#d9c4a1']
export default function DistantCandles({ lit, highlight, reduced = false }: DistantCandlesProps) {
  const candles = useMemo(() => Array.from({ length: 27 }, (_, i) => ({
    id: i,
    left: 3 + ((i * 37 + 13) % 94),
    // Keep the little candles around the lower edges, like a street and windows
    // glowing in the distance, leaving the central letter readable.
    bottom: 5 + ((i * 19 + 7) % 25),
    height: 17 + ((i * 11) % 17),
    width: 5 + (i % 3),
    color: waxColors[(i * 5 + 1) % waxColors.length],
    delay: i * .19,
    duration: 2.4 + (i % 5) * .48,
  })), [])

  return <div className="d7-distant" aria-hidden="true">
    <svg className="d7-neighborhood" viewBox="0 0 900 180" preserveAspectRatio="none">
      <path d="M0 180V92L72 48 142 91V65L215 22 300 82V112L382 55 465 108V71L548 28 635 90V52L720 8 812 76 900 42V180Z" fill="#080509" opacity=".78"/>
      <path d="M0 116L72 72 142 115M142 89L215 46 300 106M300 136L382 79 465 132M465 95L548 52 635 114M635 76L720 32 812 100 900 66" fill="none" stroke="#5b3032" strokeWidth="2" opacity=".36"/>
      {Array.from({ length: 18 }, (_, i) => <rect key={i} x={18 + (i * 53) % 850} y={105 + (i * 17) % 48} width="5" height="8" rx="1" fill="#e9a95e" opacity=".34"/>)}
    </svg>
    {candles.map((candle) =>
      <span key={candle.id}
        className={`d7-distant-candle ${candle.id < lit ? 'is-lit' : ''} ${highlight && candle.id === 18 ? 'is-her-light' : ''}`}
        style={{
          left: `${candle.left}%`, bottom: `${candle.bottom}%`,
          width: candle.width, height: candle.height,
          ['--wax-color' as string]: candle.color,
          animationDelay: `${candle.delay}s`,
          animationDuration: reduced ? '0s' : `${candle.duration}s`,
        }}>
        <i className="d7-distant-flame"/>
        <i className="d7-distant-wick"/>
        <i className="d7-distant-wax"/>
        <i className="d7-distant-base"/>
      </span>
    )}
  </div>
}
