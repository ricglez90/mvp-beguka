// src/utils/feltPictograms.js
// Pictogramas geométricos monocromáticos (Canvas 2D) para las guías 4:5 de Beguka

const KEYWORD_RULES = [
  {
    type: 'sleep',
    regex: /dormir|cama|noche|pesadilla|luz nocturna|oscuridad|acostar|sueno|pijama/
  },
  {
    type: 'silence',
    regex: /silencio|pausa|esperar|enfriamiento|sin sermonear|sin discutir|pocas palabras|calla|no muerdas|no te enganches/
  },
  {
    type: 'limit',
    regex: /limite|deten|no ceder|regla|firmeza|no te dejo|sin ceder|consecuencia|cumple el limite|no reforzar/
  },
  {
    type: 'eye_level',
    regex: /altura|contacto visual|acercate|acompana|cerca|brazo|abrazo|mano|quedate|fisicamente/
  },
  {
    type: 'breathe',
    regex: /respira|calma|baja el volumen|tono neutro|voz pausada|serena|tranquil|descanso|agua/
  },
  {
    type: 'choices',
    regex: /dos opciones|eleccion|plan b|alternativa|elegir|escoger|entre dos/
  },
  {
    type: 'time',
    regex: /minutos|temporizador|alarma|rutina|horario|avisa|anticipa|reloj|calendario|tiempo/
  },
  {
    type: 'steps',
    regex: /pasos|divide|bloques|gradual|poco a poco|borrador|pequeno|primer paso|ensayen|practiquen/
  },
  {
    type: 'praise',
    regex: /elogia|refuerza|celebra|reconoce|valentia|esfuerzo|agradece|logro|destaca|iniciativa/
  },
  {
    type: 'team',
    regex: /repara|limpia|juntos|acuerdo|equipo|solucion|negociar|compart|tablero|familia|coordina/
  },
  {
    type: 'validate',
    regex: /valida|escucha|nombra|pregunta|siente|emocion|molest|tristeza|miedo|nervio|dolor/
  }
]

function normalizeText(text = '') {
  return String(text)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

/**
 * Selecciona el pictograma más representativo para un paso de la guía.
 * Evita repetir íconos ya usados en pasos anteriores de la misma tarjeta.
 */
export function detectPictogramForStep(stepText, usedTypes = new Set()) {
  const clean = normalizeText(stepText)
  const matches = KEYWORD_RULES.filter((rule) => rule.regex.test(clean)).map((r) => r.type)

  const unusedMatch = matches.find((type) => !usedTypes.has(type))
  if (unusedMatch) {
    usedTypes.add(unusedMatch)
    return unusedMatch
  }
  if (matches.length > 0) {
    return matches[0]
  }
  return 'default'
}

/**
 * Dibuja un pictograma geométrico monocromático centrado en (cx, cy).
 */
export function drawPictogram(ctx, type, cx, cy, size = 64, color = '#07002c') {
  const r = size / 2
  const lw = Math.max(3, size * 0.075)

  ctx.save()
  ctx.translate(cx, cy)
  ctx.strokeStyle = color
  ctx.fillStyle = color
  ctx.lineWidth = lw
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  switch (type) {
    case 'silence': {
      // Cara minimalista con boca de zipper (silencio / pausa)
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2)
      ctx.stroke()

      // Ojos (bolitas)
      ctx.beginPath()
      ctx.arc(-r * 0.3, -r * 0.22, lw * 0.55, 0, Math.PI * 2)
      ctx.arc(r * 0.3, -r * 0.22, lw * 0.55, 0, Math.PI * 2)
      ctx.fill()

      // Línea horizontal del zipper
      const yZip = r * 0.25
      ctx.beginPath()
      ctx.moveTo(-r * 0.42, yZip)
      ctx.lineTo(r * 0.38, yZip)
      ctx.stroke()

      // Dientitos verticales del zipper
      for (let i = -3; i <= 2; i++) {
        const x = i * (r * 0.14)
        ctx.beginPath()
        ctx.moveTo(x, yZip - r * 0.1)
        ctx.lineTo(x, yZip + r * 0.1)
        ctx.stroke()
      }

      // Jaladera del zipper
      ctx.beginPath()
      ctx.rect(r * 0.36, yZip - r * 0.08, r * 0.18, r * 0.26)
      ctx.stroke()
      break
    }

    case 'breathe': {
      // 3 ondas horizontales de respiración y calma
      const ys = [-r * 0.36, 0, r * 0.36]
      ys.forEach((y) => {
        ctx.beginPath()
        ctx.moveTo(-r * 0.72, y)
        ctx.quadraticCurveTo(-r * 0.36, y - r * 0.22, 0, y)
        ctx.quadraticCurveTo(r * 0.36, y + r * 0.22, r * 0.72, y)
        ctx.stroke()
      })
      break
    }

    case 'limit': {
      // Señal de tránsito octagonal (ALTO / límite claro)
      const sides = 8
      const rad = r * 0.86
      ctx.beginPath()
      for (let i = 0; i < sides; i++) {
        const angle = (Math.PI / 8) + (i * Math.PI * 2) / sides
        const x = Math.cos(angle) * rad
        const y = Math.sin(angle) * rad
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.stroke()

      // Barra central horizontal de alto
      ctx.beginPath()
      ctx.moveTo(-r * 0.42, 0)
      ctx.lineTo(r * 0.42, 0)
      ctx.stroke()
      break
    }

    case 'eye_level': {
      // Dos figuras de palitos y bolitas a la misma altura (adulto agachado + niño)
      // Niño (derecha)
      ctx.beginPath()
      ctx.arc(r * 0.38, -r * 0.18, r * 0.2, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(r * 0.38, r * 0.04)
      ctx.lineTo(r * 0.38, r * 0.56)
      ctx.moveTo(r * 0.38, r * 0.56)
      ctx.lineTo(r * 0.22, r * 0.82)
      ctx.moveTo(r * 0.38, r * 0.56)
      ctx.lineTo(r * 0.54, r * 0.82)
      ctx.stroke()

      // Adulto arrodillado a su altura (izquierda)
      ctx.beginPath()
      ctx.arc(-r * 0.38, -r * 0.18, r * 0.22, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(-r * 0.38, r * 0.06)
      ctx.lineTo(-r * 0.44, r * 0.5)
      ctx.lineTo(-r * 0.16, r * 0.58)
      ctx.lineTo(-r * 0.16, r * 0.82)
      ctx.moveTo(-r * 0.44, r * 0.5)
      ctx.lineTo(-r * 0.62, r * 0.82)
      // Brazo extendido cálido
      ctx.moveTo(-r * 0.38, r * 0.22)
      ctx.lineTo(-r * 0.02, r * 0.22)
      ctx.stroke()

      // Línea punteada de contacto visual
      ctx.save()
      ctx.setLineDash([lw * 0.7, lw * 1.1])
      ctx.beginPath()
      ctx.moveTo(-r * 0.12, -r * 0.18)
      ctx.lineTo(r * 0.14, -r * 0.18)
      ctx.stroke()
      ctx.restore()
      break
    }

    case 'validate': {
      // Globo de diálogo geométrico con corazón minimalista
      ctx.beginPath()
      ctx.arc(0, -r * 0.08, r * 0.72, 0.25 * Math.PI, 0.85 * Math.PI, true)
      ctx.lineTo(-r * 0.62, r * 0.72)
      ctx.closePath()
      ctx.stroke()

      // Corazón sencillo al centro
      const hs = r * 0.28
      ctx.beginPath()
      ctx.moveTo(0, hs * 0.85 - r * 0.08)
      ctx.bezierCurveTo(-hs * 1.4, 0 - r * 0.08, -hs * 1.2, -hs * 1.1 - r * 0.08, 0, -hs * 0.25 - r * 0.08)
      ctx.bezierCurveTo(hs * 1.2, -hs * 1.1 - r * 0.08, hs * 1.4, 0 - r * 0.08, 0, hs * 0.85 - r * 0.08)
      ctx.stroke()
      break
    }

    case 'choices': {
      // Flecha bifurcada en Y (dos opciones)
      ctx.beginPath()
      ctx.moveTo(0, r * 0.75)
      ctx.lineTo(0, r * 0.05)
      // Rama izquierda
      ctx.moveTo(0, r * 0.05)
      ctx.lineTo(-r * 0.54, -r * 0.52)
      ctx.moveTo(-r * 0.54, -r * 0.52)
      ctx.lineTo(-r * 0.54, -r * 0.18)
      ctx.moveTo(-r * 0.54, -r * 0.52)
      ctx.lineTo(-r * 0.2, -r * 0.52)
      // Rama derecha
      ctx.moveTo(0, r * 0.05)
      ctx.lineTo(r * 0.54, -r * 0.52)
      ctx.moveTo(r * 0.54, -r * 0.52)
      ctx.lineTo(r * 0.54, -r * 0.18)
      ctx.moveTo(r * 0.54, -r * 0.52)
      ctx.lineTo(r * 0.2, -r * 0.52)
      ctx.stroke()
      break
    }

    case 'time': {
      // Reloj minimalista con manecillas
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.8, 0, Math.PI * 2)
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(0, -r * 0.48)
      ctx.lineTo(0, 0)
      ctx.lineTo(r * 0.36, r * 0.22)
      ctx.stroke()

      // Botón superior de cronómetro
      ctx.beginPath()
      ctx.moveTo(-r * 0.22, -r * 0.94)
      ctx.lineTo(r * 0.22, -r * 0.94)
      ctx.stroke()
      break
    }

    case 'steps': {
      // 3 escalones ascendentes con flecha
      ctx.beginPath()
      ctx.moveTo(-r * 0.72, r * 0.65)
      ctx.lineTo(-r * 0.24, r * 0.65)
      ctx.lineTo(-r * 0.24, r * 0.22)
      ctx.lineTo(r * 0.24, r * 0.22)
      ctx.lineTo(r * 0.24, -r * 0.22)
      ctx.lineTo(r * 0.72, -r * 0.22)
      ctx.stroke()

      // Flecha diagonal ascendente
      ctx.beginPath()
      ctx.moveTo(-r * 0.58, r * 0.12)
      ctx.lineTo(r * 0.38, -r * 0.68)
      ctx.moveTo(r * 0.06, -r * 0.68)
      ctx.lineTo(r * 0.38, -r * 0.68)
      ctx.lineTo(r * 0.38, -r * 0.36)
      ctx.stroke()
      break
    }

    case 'praise': {
      // Estrella geométrica de 5 puntas
      const spikes = 5
      const outerR = r * 0.84
      const innerR = r * 0.38
      ctx.beginPath()
      for (let i = 0; i < spikes * 2; i++) {
        const rad = i % 2 === 0 ? outerR : innerR
        const angle = -Math.PI / 2 + (i * Math.PI) / spikes
        const x = Math.cos(angle) * rad
        const y = Math.sin(angle) * rad
        if (i === 0) ctx.moveTo(x, y)
        else ctx.lineTo(x, y)
      }
      ctx.closePath()
      ctx.stroke()
      break
    }

    case 'team': {
      // Dos círculos entrelazados (equipo / acuerdo / reparación)
      ctx.beginPath()
      ctx.arc(-r * 0.32, 0, r * 0.48, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(r * 0.32, 0, r * 0.48, 0, Math.PI * 2)
      ctx.stroke()
      break
    }

    case 'sleep': {
      // Media luna + estrella minimalista
      ctx.beginPath()
      ctx.arc(r * 0.05, 0, r * 0.72, 0.35 * Math.PI, 1.65 * Math.PI, false)
      ctx.quadraticCurveTo(-r * 0.1, 0, r * 0.05 + Math.cos(0.35 * Math.PI) * r * 0.72, Math.sin(0.35 * Math.PI) * r * 0.72)
      ctx.stroke()

      // Estrellita de 2 trazos
      const sx = r * 0.46
      const sy = -r * 0.32
      ctx.beginPath()
      ctx.moveTo(sx - r * 0.16, sy)
      ctx.lineTo(sx + r * 0.16, sy)
      ctx.moveTo(sx, sy - r * 0.16)
      ctx.lineTo(sx, sy + r * 0.16)
      ctx.stroke()
      break
    }

    case 'warning': {
      // Triángulo de advertencia con signo de exclamación
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.82)
      ctx.lineTo(r * 0.84, r * 0.72)
      ctx.lineTo(-r * 0.84, r * 0.72)
      ctx.closePath()
      ctx.stroke()

      ctx.beginPath()
      ctx.moveTo(0, -r * 0.25)
      ctx.lineTo(0, r * 0.22)
      ctx.stroke()

      ctx.beginPath()
      ctx.arc(0, r * 0.46, lw * 0.55, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    default: {
      // Brújula / rombo guía neutro
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.78, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, -r * 0.46)
      ctx.lineTo(r * 0.24, 0)
      ctx.lineTo(0, r * 0.46)
      ctx.lineTo(-r * 0.24, 0)
      ctx.closePath()
      ctx.stroke()
      break
    }
  }

  ctx.restore()
}