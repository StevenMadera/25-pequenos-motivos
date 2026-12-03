import { useEffect, useState } from 'react'
import './DayThreeCodePanel.css'

interface Props {
  startedAt: number
}

const SOURCE_LINES = [
  'import math',
  'import random',
  'from dataclasses import dataclass',
  '',
  'FPS_DEFECTO = 30',
  'T_SEMILLA = 4.0',
  'T_FLORERO = 10.0',
  'T_DISOLUCION = 17.0',
  'T_MENSAJE = 21.0',
  '',
  'class Escena:',
  '    def __init__(self, nombre="PAULA"):',
  '        self.nombre = nombre',
  '        self.particulas = []',
  '        self.flores = []',
  '',
  '    def crear_ramo(self, t):',
  '        # Siete flores nacen desde una pequeña semilla.',
  '        for indice in range(7):',
  '            flor = crear_flor(indice, t)',
  '            self.flores.append(flor)',
  '',
  '    def actualizar_tallos(self, dt):',
  '        for tallo in self.tallos:',
  '            tallo.crecer_suavemente(dt)',
  '',
  '    def dibujar_flor(self, flor, t):',
  '        pulso = 1 + math.sin(t * 2.4) * 0.08',
  '        flor.dibujar(pulso=pulso)',
  '',
  '    def transformar_en_mensaje(self, t):',
  '        destino = formar_texto(self.nombre, "TE AMO")',
  '        mover_particulas(self.flores, destino, t)',
  '',
  '    def renderizar(self, tiempo):',
  '        dibujar_cielo_estrellado()',
  '        dibujar_luciérnagas()',
  '        self.crear_ramo(tiempo)',
  '        self.dibujar_florero()',
  '',
  '        if tiempo >= T_DISOLUCION:',
  '            self.transformar_en_mensaje(tiempo)',
  '',
  '        if tiempo >= T_MENSAJE:',
  '            dibujar_corazon_que_late()',
  '',
  'def suavizar(inicio, fin, valor):',
  '    x = max(0.0, min(1.0, (valor - inicio) / (fin - inicio)))',
  '    return x * x * (3 - 2 * x)',
  '',
  'def crear_particulas(flores, destino):',
  '    # Cada pequeño carácter encuentra su lugar.',
  '    return distribuir_particulas(flores, destino)',
  '',
  'def main():',
  '    escena = Escena(nombre="PAULA")',
  '    reproducir(escena, duracion=30.0)',
  '',
  'if __name__ == "__main__":',
  '    main()',
]

const FUNCTION_NAMES = new Set([
  'crear_flor', 'formar_texto', 'mover_particulas',
  'dibujar_cielo_estrellado', 'dibujar_luciérnagas',
  'dibujar_corazon_que_late', 'distribuir_particulas',
  'crear_ramo', 'actualizar_tallos', 'dibujar_flor',
  'transformar_en_mensaje', 'renderizar', 'dibujar_florero',
  'reproducir', 'suavizar', 'crear_particulas', 'main',
])

function tokenClass(token: string) {
  if (/^#/.test(token)) return 'comment'
  if (/^(def|class|if|else|elif|for|in|return|import|from|as|with|True|False|None|and|or|not|self)$/.test(token)) return 'keyword'
  if (/^(\".*\"|'.*')$/.test(token)) return 'string'
  if (/^\d+(\.\d+)?$/.test(token)) return 'number'
  if (/^[A-Z_][A-Z_0-9]*$/.test(token)) return 'constant'
  if (FUNCTION_NAMES.has(token)) return 'function'
  return ''
}

function highlight(line: string) {
  const parts = line.match(/#[^\n]*|\x22[^\x22]*\x22|'[^']*'|\b(?:def|class|if|else|elif|for|in|return|import|from|as|with|True|False|None|and|or|not|self)\b|\b[A-Z_][A-Z_0-9]*\b|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_][a-zA-Z_0-9]*(?=\s*\()|[^#\x22'\w]+|\w+/g) ?? [line]
  let cursor = 0
  return parts.map((part, index) => {
    const start = line.indexOf(part, cursor)
    if (start < 0) return <span key={index}>{part}</span>
    const prefix = line.slice(cursor, start)
    cursor = start + part.length
    const cls = tokenClass(part)
    return (
      <span key={index}>
        {prefix}
        <span className={cls ? `day-three-code-${cls}` : undefined}>{part}</span>
      </span>
    )
  })
}

export default function DayThreeCodePanel({ startedAt }: Props) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    let frame = 0
    let active = true
    const update = () => {
      if (!active) return
      setElapsed(Math.max(0, (performance.now() - startedAt) / 1000))
      frame = window.requestAnimationFrame(update)
    }
    frame = window.requestAnimationFrame(update)
    return () => {
      active = false
      window.cancelAnimationFrame(frame)
    }
  }, [startedAt])

  const fadeIn = Math.max(0, Math.min(1, (elapsed - 0.6) / 1))
  const fadeOut = 1 - Math.max(0, Math.min(1, (elapsed - 20.6) / 1.4))
  const opacity = fadeIn * fadeOut
  const visible = elapsed >= 0.6 && opacity > 0.01
  const firstLine = Math.floor(Math.max(0, elapsed - 0.6) * 14)
  const fraction = Math.max(0, Math.min(1, (Math.max(0, elapsed - 0.6) * 14) % 1))
  const rows = [0, 1, 2].map((offset) => {
    const index = (firstLine + offset) % SOURCE_LINES.length
    return { index, text: SOURCE_LINES[index] }
  })

  return (
    <div
      className="day-three-code-panel"
      aria-hidden="true"
      style={{ opacity, visibility: visible ? 'visible' : 'hidden' }}
    >
      <div className="day-three-code-header">
        <span className="day-three-code-dot day-three-code-dot-red" />
        <span className="day-three-code-dot day-three-code-dot-yellow" />
        <span className="day-three-code-dot day-three-code-dot-green" />
        <span className="day-three-code-filename">animacion_paula.py</span>
        <span className="day-three-code-status">PYTHON</span>
      </div>
      <div className="day-three-code-lines">
        {rows.map((row, index) => (
          <div className="day-three-code-line" key={`${firstLine}-${index}`}>
            <span className="day-three-code-number">{String(row.index + 1).padStart(4, ' ')}</span>
            <span className="day-three-code-source">
              {index === 2 && fraction < 1
                ? highlight(row.text.slice(0, Math.floor(row.text.length * fraction)))
                : highlight(row.text)}
              {index === 2 && fraction > 0 && fraction < 1 && (
                <i className="day-three-code-cursor" />
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
