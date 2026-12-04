// src/composables/useGuideCardExport.js
import { ref } from 'vue'
import { detectPictogramForStep, drawPictogram } from '@/utils/feltPictograms'

const WIDTH = 1080
const HEIGHT = 1350

const COLORS = {
  cream: '#faf4e6',
  white: '#fffdf8',
  ink: '#07002c',
  indigo: '#3c40ad',
  sky: '#00abf3',
  green: '#82d163',
  greenSoft: '#e6f4df',
  skySoft: '#dff3fd',
  gold: '#f8bb4a',
  goldSoft: '#fdecc4',
  coral: '#ee444d',
  coralSoft: '#fde6e8',
  purple: '#8d3bc6'
}

const AGE_LABELS = {
  '3_5': '3 a 5 años',
  '6_7': '6 a 7 años',
  '8_10': '8 a 10 años'
}

const STEP_THEMES = [
  { bg: COLORS.greenSoft, border: COLORS.green, badge: COLORS.green },
  { bg: COLORS.skySoft, border: COLORS.sky, badge: COLORS.sky },
  { bg: COLORS.goldSoft, border: COLORS.gold, badge: COLORS.gold }
]

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.lineTo(x + w - radius, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius)
  ctx.lineTo(x + w, y + h - radius)
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h)
  ctx.lineTo(x + radius, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius)
  ctx.lineTo(x, y + radius)
  ctx.quadraticCurveTo(x, y, x + radius, y)
  ctx.closePath()
}

/**
 * Crea un patrón sutil de fibras de fieltro en memoria (sin imágenes externas).
 */
function createFeltPattern(ctx) {
  const tile = document.createElement('canvas')
  tile.width = 120
  tile.height = 120
  const tctx = tile.getContext('2d')

  // Granulado suave determinista
  let seed = 42
  const rand = () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }

  for (let i = 0; i < 220; i++) {
    const x = rand() * 120
    const y = rand() * 120
    const isLight = rand() > 0.5
    tctx.fillStyle = isLight ? 'rgba(255,255,255,0.22)' : 'rgba(7,0,44,0.032)'
    tctx.fillRect(x, y, 2, 2)
  }

  // Fibras cortas aleatorias
  tctx.lineWidth = 1
  for (let i = 0; i < 36; i++) {
    const x = rand() * 120
    const y = rand() * 120
    const angle = rand() * Math.PI * 2
    const len = 4 + rand() * 6
    tctx.strokeStyle = rand() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(7,0,44,0.035)'
    tctx.beginPath()
    tctx.moveTo(x, y)
    tctx.lineTo(x + Math.cos(angle) * len, y + Math.sin(angle) * len)
    tctx.stroke()
  }

  return ctx.createPattern(tile, 'repeat')
}

function drawStitchedPatch(ctx, feltPattern, { x, y, w, h, r, fill, stitchColor, shadow = true }) {
  ctx.save()
  if (shadow) {
    ctx.shadowColor = 'rgba(7, 0, 44, 0.12)'
    ctx.shadowBlur = 18
    ctx.shadowOffsetY = 8
  }
  drawRoundedRectPath(ctx, x, y, w, h, r)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.restore()

  // Textura de fieltro encima
  ctx.save()
  drawRoundedRectPath(ctx, x, y, w, h, r)
  ctx.clip()
  ctx.fillStyle = feltPattern
  ctx.fillRect(x, y, w, h)
  ctx.restore()

  // Costura punteada remetida
  const inset = 11
  ctx.save()
  drawRoundedRectPath(ctx, x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(8, r - inset))
  ctx.strokeStyle = stitchColor
  ctx.lineWidth = 3.2
  ctx.setLineDash([12, 9])
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.restore()
}

function drawCraftButton(ctx, cx, cy, radius, color) {
  ctx.save()
  ctx.shadowColor = 'rgba(7, 0, 44, 0.22)'
  ctx.shadowBlur = 8
  ctx.shadowOffsetY = 4
  ctx.beginPath()
  ctx.arc(cx, cy, radius, 0, Math.PI * 2)
  ctx.fillStyle = color
  ctx.fill()
  ctx.restore()

  ctx.save()
  ctx.beginPath()
  ctx.arc(cx, cy, radius - 5, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)'
  ctx.lineWidth = 2.5
  ctx.stroke()

  // 4 ojales con hilo cruzado
  const d = radius * 0.28
  const holes = [
    [cx - d, cy - d],
    [cx + d, cy - d],
    [cx - d, cy + d],
    [cx + d, cy + d]
  ]
  ctx.fillStyle = COLORS.ink
  holes.forEach(([hx, hy]) => {
    ctx.beginPath()
    ctx.arc(hx, hy, radius * 0.11, 0, Math.PI * 2)
    ctx.fill()
  })

  ctx.strokeStyle = COLORS.cream
  ctx.lineWidth = 2.5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(cx - d, cy - d)
  ctx.lineTo(cx + d, cy + d)
  ctx.moveTo(cx + d, cy - d)
  ctx.lineTo(cx - d, cy + d)
  ctx.stroke()
  ctx.restore()
}

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean)
  const lines = []
  let current = ''

  for (const word of words) {
    const test = current ? `${current} ${word}` : word
    if (ctx.measureText(test).width <= maxWidth) {
      current = test
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
}

/**
 * Divide guia_adulto en pasos individuales (1., 2., 3.) o párrafos limpios.
 */
function parseGuideSteps(guideText) {
  const cleaned = String(guideText || '').trim()
  if (!cleaned) return []

  const parts = cleaned
    .split(/(?:^|\s+)[1-5]\.\s+/)
    .map((s) => s.trim())
    .filter(Boolean)

  if (parts.length >= 2) {
    return parts.slice(0, 4)
  }

  // Fallback si la guía no viene numerada
  const byLines = cleaned
    .split(/\n+/)
    .map((s) => s.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)

  return byLines.length > 0 ? byLines.slice(0, 4) : [cleaned]
}

/**
 * Normaliza distintos formatos de respuesta (PipelineResult actual o fila de Supabase).
 */
function normalizePayload(raw) {
  const ageBucket = raw.age_bucket || raw.ageBucket || raw.route?.age_bucket || ''
  const title =
    raw.observable_label ||
    raw.title ||
    raw.route?.observable?.label ||
    raw.route?.observable?.chip_label ||
    'Guía práctica para acompañar'

  const adultGuide =
    raw.guia_adulto ||
    raw.adult_guide ||
    raw.route?.intervention?.adult_guide ||
    raw.route?.intervention?.guia_adulto ||
    ''

  const caution =
    raw.nota_cautela ||
    raw.clinical_caution ||
    raw.caution_note ||
    raw.route?.intervention?.clinical_caution ||
    raw.route?.intervention?.nota_cautela ||
    ''

  const idSlug =
    raw.observable_id ||
    raw.route?.observable?.id ||
    'guia'

  return { ageBucket, title, adultGuide, caution, idSlug }
}

export function useGuideCardExport() {
  const isExporting = ref(false)
  const exportError = ref('')

  const exportGuideCard = async (rawPayload) => {
    isExporting.value = true
    exportError.value = ''

    try {
      // Asegurar que Fredoka y Nunito estén listas antes de dibujar
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready
      }

      const { ageBucket, title, adultGuide, caution, idSlug } = normalizePayload(rawPayload)
      if (!adultGuide) {
        throw new Error('No se encontró texto de guía para exportar.')
      }

      const steps = parseGuideSteps(adultGuide)
      const canvas = document.createElement('canvas')
      canvas.width = WIDTH
      canvas.height = HEIGHT
      const ctx = canvas.getContext('2d')
      const feltPattern = createFeltPattern(ctx)

      // 1. Fondo general de fieltro crema
      ctx.fillStyle = COLORS.cream
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      ctx.fillStyle = feltPattern
      ctx.fillRect(0, 0, WIDTH, HEIGHT)

      // 2. Tarjeta principal blanca cosida
      const cardX = 52
      const cardY = 52
      const cardW = WIDTH - 104
      const cardH = HEIGHT - 104
      drawStitchedPatch(ctx, feltPattern, {
        x: cardX,
        y: cardY,
        w: cardW,
        h: cardH,
        r: 44,
        fill: COLORS.white,
        stitchColor: 'rgba(60, 64, 173, 0.38)',
        shadow: true
      })

      // Botones decorativos en las esquinas superiores
      drawCraftButton(ctx, cardX + 46, cardY + 46, 20, COLORS.gold)
      drawCraftButton(ctx, cardX + cardW - 46, cardY + 46, 20, COLORS.green)

      // 3. Encabezado: Etiqueta de edad + sello Beguka
      const ageText = AGE_LABELS[ageBucket] ? `GUÍA PARA ${AGE_LABELS[ageBucket].toUpperCase()}` : 'GUÍA PARA ADULTOS'
      ctx.font = '800 24px "Nunito", sans-serif'
      const pillW = Math.max(290, ctx.measureText(ageText).width + 64)
      const pillH = 54
      const pillX = (WIDTH - pillW) / 2
      const pillY = 104

      drawStitchedPatch(ctx, feltPattern, {
        x: pillX,
        y: pillY,
        w: pillW,
        h: pillH,
        r: 27,
        fill: COLORS.gold,
        stitchColor: 'rgba(7, 0, 44, 0.3)',
        shadow: false
      })

      ctx.fillStyle = COLORS.ink
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(ageText, WIDTH / 2, pillY + pillH / 2 + 1)

      // Título de la situación (máx 2 líneas)
      const titleMaxW = cardW - 120
      let titleFontSize = 40
      ctx.font = `700 ${titleFontSize}px "Fredoka", "Nunito", sans-serif`
      let titleLines = wrapText(ctx, title, titleMaxW)
      if (titleLines.length > 2) {
        titleFontSize = 33
        ctx.font = `700 ${titleFontSize}px "Fredoka", "Nunito", sans-serif`
        titleLines = wrapText(ctx, title, titleMaxW).slice(0, 3)
      }

      let cursorY = pillY + pillH + 44
      ctx.fillStyle = COLORS.ink
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      const titleLH = titleFontSize * 1.2
      titleLines.forEach((line) => {
        ctx.fillText(line, WIDTH / 2, cursorY)
        cursorY += titleLH
      })

      // Subtítulo corto de orientación
      cursorY += 8
      ctx.font = '800 22px "Nunito", sans-serif'
      ctx.fillStyle = COLORS.indigo
      ctx.fillText('QUÉ HACER PASO A PASO', WIDTH / 2, cursorY)
      cursorY += 42

      // 4. Cálculo dinámico del área para los pasos y nota de cautela
      const footerTop = cardY + cardH - 84
      let cautionH = 0
      let cautionLines = []
      const innerX = cardX + 54
      const innerW = cardW - 108

      if (caution) {
        ctx.font = '700 22px "Nunito", sans-serif'
        cautionLines = wrapText(ctx, caution, innerW - 135).slice(0, 3)
        cautionH = Math.max(108, cautionLines.length * 30 + 46)
      }

      const stepsBottomLimit = caution ? footerTop - cautionH - 22 : footerTop - 16
      const availableStepsH = stepsBottomLimit - cursorY
      const gap = 22
      const stepCount = steps.length
      const maxPerStepH = Math.floor((availableStepsH - gap * (stepCount - 1)) / stepCount)

      // Elegir tamaño de fuente que asegure que ningún paso se desborde
      let stepFontSize = 27
      const iconColW = 148
      const textColW = innerW - iconColW - 44

      for (const candidateSize of [27, 25, 23, 21]) {
        ctx.font = `700 ${candidateSize}px "Nunito", sans-serif`
        const lh = candidateSize * 1.38
        const fitsAll = steps.every((s) => {
          const lines = wrapText(ctx, s, textColW)
          return lines.length * lh + 48 <= maxPerStepH
        })
        stepFontSize = candidateSize
        if (fitsAll) break
      }

      // 5. Dibujar cada tarjeta de paso con su pictograma monocromático
      const usedPictograms = new Set()
      let stepY = cursorY

      steps.forEach((stepText, idx) => {
        const theme = STEP_THEMES[idx % STEP_THEMES.length]
        const stepH = maxPerStepH

        drawStitchedPatch(ctx, feltPattern, {
          x: innerX,
          y: stepY,
          w: innerW,
          h: stepH,
          r: 28,
          fill: theme.bg,
          stitchColor: theme.border,
          shadow: false
        })

        // Círculo de pictograma a la izquierda
        const iconCx = innerX + 82
        const iconCy = stepY + stepH / 2
        const iconCircleR = Math.min(54, stepH * 0.34)

        ctx.save()
        ctx.beginPath()
        ctx.arc(iconCx, iconCy, iconCircleR, 0, Math.PI * 2)
        ctx.fillStyle = COLORS.white
        ctx.fill()
        ctx.strokeStyle = theme.border
        ctx.lineWidth = 3
        ctx.setLineDash([7, 6])
        ctx.stroke()
        ctx.restore()

        const pictoType = detectPictogramForStep(stepText, usedPictograms)
        drawPictogram(ctx, pictoType, iconCx, iconCy, iconCircleR * 1.15, COLORS.ink)

        // Mini badge con número del paso (1, 2, 3)
        const numR = 19
        const numX = iconCx - iconCircleR * 0.72
        const numY = iconCy - iconCircleR * 0.72
        ctx.save()
        ctx.beginPath()
        ctx.arc(numX, numY, numR, 0, Math.PI * 2)
        ctx.fillStyle = theme.badge
        ctx.fill()
        ctx.strokeStyle = COLORS.white
        ctx.lineWidth = 3
        ctx.stroke()
        ctx.fillStyle = COLORS.ink
        ctx.font = '700 22px "Fredoka", "Nunito", sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(idx + 1), numX, numY + 1)
        ctx.restore()

        // Texto del paso a la derecha (centrado verticalmente)
        ctx.font = `700 ${stepFontSize}px "Nunito", sans-serif`
        const lines = wrapText(ctx, stepText, textColW)
        const lh = stepFontSize * 1.38
        const blockH = lines.length * lh
        let textY = stepY + (stepH - blockH) / 2

        ctx.fillStyle = COLORS.ink
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        lines.forEach((line) => {
          ctx.fillText(line, innerX + iconColW + 14, textY)
          textY += lh
        })

        stepY += stepH + gap
      })

      // 6. Bloque de nota de cautela (si existe) con triángulo de advertencia
      if (caution && cautionLines.length > 0) {
        const cautionY = footerTop - cautionH - 10
        drawStitchedPatch(ctx, feltPattern, {
          x: innerX,
          y: cautionY,
          w: innerW,
          h: cautionH,
          r: 22,
          fill: COLORS.coralSoft,
          stitchColor: COLORS.coral,
          shadow: false
        })

        drawPictogram(ctx, 'warning', innerX + 62, cautionY + cautionH / 2, 50, COLORS.coral)

        ctx.font = '700 22px "Nunito", sans-serif'
        ctx.fillStyle = COLORS.ink
        ctx.textAlign = 'left'
        ctx.textBaseline = 'top'
        const cLH = 30
        let cy = cautionY + (cautionH - cautionLines.length * cLH) / 2
        cautionLines.forEach((line) => {
          ctx.fillText(line, innerX + 112, cy)
          cy += cLH
        })
      }

      // 7. Pie de ficha (marca + aviso psicoeducativo)
      ctx.save()
      ctx.strokeStyle = 'rgba(7, 0, 44, 0.14)'
      ctx.lineWidth = 2
      ctx.setLineDash([8, 8])
      ctx.beginPath()
      ctx.moveTo(innerX, footerTop + 4)
      ctx.lineTo(innerX + innerW, footerTop + 4)
      ctx.stroke()
      ctx.restore()

      ctx.textAlign = 'left'
      ctx.textBaseline = 'middle'
      ctx.font = '700 25px "Fredoka", "Nunito", sans-serif'
      ctx.fillStyle = COLORS.indigo
      ctx.fillText('beguka.com', innerX, footerTop + 38)

      ctx.textAlign = 'right'
      ctx.font = '700 18px "Nunito", sans-serif'
      ctx.fillStyle = 'rgba(7, 0, 44, 0.65)'
      ctx.fillText('Guía de apoyo · No sustituye atención profesional', innerX + innerW, footerTop + 38)

      // 8. Exportar y descargar PNG (compatible con Desktop, Android y Safari iOS)
      const safeId = String(idSlug).toLowerCase().replace(/[^a-z0-9_-]/g, '')
      const safeAge = String(ageBucket || 'guia').replace(/[^a-z0-9_-]/gi, '')
      const filename = `guia-beguka-${safeAge}-${safeId}.png`

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png', 1.0))

      if (blob) {
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        link.remove()
        setTimeout(() => URL.revokeObjectURL(url), 1500)
      } else {
        // Fallback si algún navegador bloquea toBlob
        const dataUrl = canvas.toDataURL('image/png')
        const link = document.createElement('a')
        link.href = dataUrl
        link.download = filename
        document.body.appendChild(link)
        link.click()
        link.remove()
      }
    } catch (err) {
      console.error('Error exportando guía 4:5:', err)
      exportError.value = 'No se pudo generar la imagen. Intenta de nuevo.'
    } finally {
      isExporting.value = false
    }
  }

  return {
    isExporting,
    exportError,
    exportGuideCard
  }
}