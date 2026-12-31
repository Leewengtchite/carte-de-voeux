const WIDTH = 1080
const HEIGHT = 1920
const FPS = 30
const DURATION = 30

const IVORY = '#f6f0e6'
const CREAM = '#fbf7f0'
const GOLD = '#c4a46a'
const GOLD_DEEP = '#8f7040'
const INK = '#3d2e24'
const BROWN = '#6b5344'

const MESSAGE = [
  "En cette nouvelle année 2027, nous souhaitons à toute notre famille et à nos chers proches une année remplie de bonheur, de santé, d'amour et de réussite.",
  "Que cette nouvelle année soit l'occasion de réaliser de beaux projets, de créer de merveilleux souvenirs et de profiter pleinement de chaque instant avec ceux qui nous sont chers.",
  "Que la joie, la paix et la prospérité accompagnent chacun de vos pas tout au long de cette année.",
  "Avec toute notre affection, nous vous souhaitons une merveilleuse année 2027 !",
  'Bonne et heureuse année ! ❤️',
]

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function ease(t) {
  return 1 - (1 - t) ** 3
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = reject
    image.src = src
  })
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ')
  const lines = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function drawBackground(ctx) {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT)
  gradient.addColorStop(0, '#fbf7f0')
  gradient.addColorStop(0.45, IVORY)
  gradient.addColorStop(1, '#efe4d2')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  const glow = ctx.createRadialGradient(WIDTH / 2, 720, 40, WIDTH / 2, 760, 620)
  glow.addColorStop(0, 'rgba(255, 236, 196, 0.38)')
  glow.addColorStop(1, 'rgba(255, 236, 196, 0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, WIDTH, HEIGHT)
}

function drawEnvelope(ctx, time) {
  const cx = WIDTH / 2
  const cy = 980
  const w = 760
  const h = 500
  const x = cx - w / 2
  const y = cy - h / 2

  ctx.save()
  ctx.shadowColor = 'rgba(80, 56, 28, 0.16)'
  ctx.shadowBlur = 36
  ctx.shadowOffsetY = 18
  ctx.fillStyle = '#efe3d0'
  roundRect(ctx, x, y, w, h, 18)
  ctx.fill()
  ctx.restore()

  ctx.strokeStyle = 'rgba(196, 164, 106, 0.7)'
  ctx.lineWidth = 2
  roundRect(ctx, x, y, w, h, 18)
  ctx.stroke()

  const flapOpen = clamp((time - 1.7) / 1.15, 0, 1)
  const cardRise = clamp((time - 3.05) / 1.25, 0, 1)
  const envelopeFade = clamp((time - 4.7) / 0.7, 0, 1)

  ctx.save()
  ctx.globalAlpha = 1 - envelopeFade

  if (cardRise > 0) {
    const cardY = y + 70 - cardRise * 280
    ctx.fillStyle = CREAM
    roundRect(ctx, x + 54, cardY, w - 108, 360, 8)
    ctx.fill()
    ctx.strokeStyle = 'rgba(196, 164, 106, 0.45)'
    ctx.stroke()
    ctx.fillStyle = GOLD_DEEP
    ctx.font = '600 64px "Cormorant Garamond", Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('2027', cx, cardY + 200)
  }

  ctx.fillStyle = '#eadcc6'
  ctx.beginPath()
  ctx.moveTo(x, y + h * 0.48)
  ctx.lineTo(x, y + h)
  ctx.lineTo(x + w, y + h)
  ctx.lineTo(x + w, y + h * 0.48)
  ctx.closePath()
  ctx.fill()

  ctx.fillStyle = '#f3eadc'
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + w, y)
  ctx.lineTo(cx, y + h * lerp(0.62, 0.08, ease(flapOpen)))
  ctx.closePath()
  ctx.fill()

  const sealBreak = clamp((time - 1.15) / 0.45, 0, 1)
  if (sealBreak < 1) {
    ctx.save()
    ctx.translate(cx, y + h * 0.5)
    ctx.scale(1 - sealBreak * 0.55, 1 - sealBreak * 0.55)
    ctx.globalAlpha = 1 - sealBreak
    const seal = ctx.createRadialGradient(-12, -14, 8, 0, 0, 58)
    seal.addColorStop(0, '#f0d9a0')
    seal.addColorStop(0.45, GOLD)
    seal.addColorStop(1, '#6f542c')
    ctx.fillStyle = seal
    ctx.beginPath()
    ctx.arc(0, 0, 58, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fbf3de'
    ctx.font = '500 28px "Cormorant Garamond", Georgia, serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('2027', 0, 2)
    ctx.restore()
  }

  ctx.restore()

  if (time < 1.15) {
    ctx.fillStyle = BROWN
    ctx.font = 'italic 48px "Cormorant Garamond", Georgia, serif'
    ctx.textAlign = 'center'
    ctx.fillText('Une petite surprise vous attend...', cx, 430)
    ctx.fillStyle = GOLD_DEEP
    ctx.font = '500 36px "Cormorant Garamond", Georgia, serif'
    ctx.fillText('OUVREZ VOTRE CARTE', cx, 1420)
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function drawYear(ctx, time) {
  const local = time - 5.6
  const appear = ease(clamp(local / 0.8, 0, 1))
  const fill = ease(clamp((local - 0.9) / 2.8, 0, 1))
  const quote = ease(clamp((local - 3.4) / 0.8, 0, 1))

  ctx.save()
  ctx.globalAlpha = appear
  ctx.fillStyle = GOLD_DEEP
  ctx.font = '500 34px Outfit, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('HAPPY NEW YEAR', WIDTH / 2, 620)

  ctx.font = '600 220px "Cormorant Garamond", Georgia, serif'
  ctx.textAlign = 'center'
  ctx.lineWidth = 3
  ctx.strokeStyle = 'rgba(196, 164, 106, 0.9)'
  ctx.fillStyle = 'rgba(255,255,255,0.18)'
  ctx.strokeText('2027', WIDTH / 2, 920)
  ctx.fillText('2027', WIDTH / 2, 920)

  ctx.save()
  ctx.beginPath()
  ctx.rect(80, 980 - fill * 300, 920, fill * 300)
  ctx.clip()
  const sand = ctx.createLinearGradient(0, 700, 0, 940)
  sand.addColorStop(0, '#f0d78c')
  sand.addColorStop(0.5, '#d4af77')
  sand.addColorStop(1, '#8f7040')
  ctx.fillStyle = sand
  ctx.fillText('2027', WIDTH / 2, 920)
  ctx.restore()

  if (local > 0.8 && local < 3.6) {
    for (let i = 0; i < 18; i += 1) {
      const px = WIDTH / 2 + Math.sin(local * 8 + i) * 16
      const py = 640 + ((local * 180 + i * 18) % 220)
      ctx.fillStyle = 'rgba(196, 164, 106, 0.7)'
      ctx.beginPath()
      ctx.arc(px, py, 2.2, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.globalAlpha = quote
  ctx.fillStyle = BROWN
  ctx.font = 'italic 42px "Cormorant Garamond", Georgia, serif'
  const quoteLines = wrapText(
    ctx,
    'Une nouvelle année, de nouveaux espoirs, de nouvelles aventures et surtout de merveilleux moments à partager.',
    820,
  )
  quoteLines.forEach((line, index) => {
    ctx.fillText(line, WIDTH / 2, 1120 + index * 58)
  })
  ctx.restore()
}

function drawPhoto(ctx, image, time) {
  const local = time - 11.6
  const appear = ease(clamp(local / 1.1, 0, 1))
  const zoom = lerp(1.05, 1, ease(clamp(local / 2.2, 0, 1)))
  const frameW = 760
  const imgW = frameW - 48
  const imgH = imgW * (image.height / image.width)
  const frameH = imgH + 48
  const x = (WIDTH - frameW) / 2
  const y = Math.max(280, (HEIGHT - frameH - 90) / 2)

  ctx.save()
  ctx.globalAlpha = appear
  ctx.fillStyle = CREAM
  ctx.shadowColor = 'rgba(80, 56, 28, 0.16)'
  ctx.shadowBlur = 40
  ctx.shadowOffsetY = 18
  ctx.fillRect(x, y, frameW, frameH + 70)
  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = 'rgba(196, 164, 106, 0.8)'
  ctx.lineWidth = 2
  ctx.strokeRect(x, y, frameW, frameH + 70)

  const dx = x + 24
  const dy = y + 24
  ctx.save()
  ctx.beginPath()
  ctx.rect(dx, dy, imgW, imgH)
  ctx.clip()
  const drawW = imgW * zoom
  const drawH = imgH * zoom
  ctx.drawImage(image, dx - (drawW - imgW) / 2, dy - (drawH - imgH) / 2, drawW, drawH)
  ctx.restore()

  const ray = clamp((local - 0.4) / 1.4, 0, 1)
  if (ray > 0 && ray < 1) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, y, frameW, frameH)
    ctx.clip()
    ctx.globalAlpha = 0.28
    ctx.fillStyle = '#fff'
    ctx.translate(x + ray * frameW, y)
    ctx.rotate(-0.4)
    ctx.fillRect(-40, -80, 70, frameH + 200)
    ctx.restore()
  }

  ctx.fillStyle = BROWN
  ctx.font = 'italic 36px "Cormorant Garamond", Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('Avec toute notre affection', WIDTH / 2, y + frameH + 48)
  ctx.restore()
}

function drawMessage(ctx, time) {
  const local = time - 17.4
  ctx.save()
  ctx.fillStyle = CREAM
  ctx.shadowColor = 'rgba(80, 56, 28, 0.12)'
  ctx.shadowBlur = 30
  roundRect(ctx, 90, 250, 900, 1420, 8)
  ctx.fill()
  ctx.shadowColor = 'transparent'
  ctx.strokeStyle = 'rgba(196, 164, 106, 0.45)'
  ctx.stroke()

  ctx.fillStyle = INK
  ctx.font = '600 64px "Cormorant Garamond", Georgia, serif'
  ctx.textAlign = 'center'
  ctx.fillText('Nos vœux', WIDTH / 2, 360)

  ctx.font = '500 34px "Cormorant Garamond", Georgia, serif'
  ctx.fillStyle = '#4a392c'
  let y = 450
  MESSAGE.forEach((paragraph, index) => {
    const appear = ease(clamp((local - index * 0.85) / 0.7, 0, 1))
    ctx.globalAlpha = appear
    const lines = wrapText(ctx, paragraph, 760)
    lines.forEach((line) => {
      ctx.fillText(line, WIDTH / 2, y)
      y += 46
    })
    y += 28
  })

  const sign = clamp((local - 5.4) / 2.2, 0, 1)
  ctx.globalAlpha = 1
  ctx.save()
  ctx.beginPath()
  ctx.rect(140, y + 10, 800 * sign, 90)
  ctx.clip()
  ctx.fillStyle = GOLD_DEEP
  ctx.font = '72px "Great Vibes", cursive'
  ctx.fillText('Avec toute notre affection ❤️', WIDTH / 2, y + 70)
  ctx.restore()

  if (local > 8.2) {
    ctx.fillStyle = GOLD_DEEP
    ctx.font = '500 26px Outfit, sans-serif'
    ctx.fillText('BONNE ANNÉE 2027', WIDTH / 2, y + 140)
  }
  ctx.restore()
}

function drawConfetti(ctx, time) {
  const local = time - 27.6
  if (local < 0) return
  for (let i = 0; i < 42; i += 1) {
    const seed = i * 17.13
    const x = WIDTH / 2 + Math.sin(seed) * 280 + local * Math.cos(seed) * 90
    const y = 520 + local * (80 + (i % 7) * 30) + (i % 5) * 12
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(local * 2 + i)
    ctx.fillStyle = `rgba(196, 164, 106, ${clamp(1 - local / 2.2, 0, 1)})`
    ctx.fillRect(-6, -2, 12, 4)
    ctx.restore()
  }
}

function pickMimeType() {
  const types = [
    'video/mp4',
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
  ]
  return types.find((type) => window.MediaRecorder?.isTypeSupported?.(type)) || ''
}

export async function generateGreetingVideo({ musicOn, audio, onProgress }) {
  if (!window.MediaRecorder) {
    throw new Error("L'export vidéo n'est pas pris en charge par ce navigateur.")
  }

  await document.fonts.ready
  const photo = await loadImage('./images/photo-principale.jpg')

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')

  const stream = canvas.captureStream(FPS)
  let restoreAudio = null

  if (musicOn && audio) {
    try {
      const wasPaused = audio.paused
      const previousTime = audio.currentTime
      if (wasPaused) await audio.play()
      const audioStream = audio.captureStream?.()
      audioStream?.getAudioTracks().forEach((track) => stream.addTrack(track))
      restoreAudio = () => {
        if (wasPaused) {
          audio.pause()
          audio.currentTime = previousTime
        }
      }
    } catch {
      restoreAudio = null
    }
  }

  const mimeType = pickMimeType()
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType, videoBitsPerSecond: 6_000_000 } : undefined)
  const chunks = []
  recorder.ondataavailable = (event) => {
    if (event.data?.size) chunks.push(event.data)
  }

  const done = new Promise((resolve, reject) => {
    recorder.onstop = () => resolve()
    recorder.onerror = () => reject(new Error("La génération de la vidéo a échoué."))
  })

  recorder.start(200)

  const start = performance.now()
  await new Promise((resolve) => {
    const frame = (now) => {
      const time = Math.min((now - start) / 1000, DURATION)
      drawBackground(ctx)
      if (time < 5.8) drawEnvelope(ctx, time)
      if (time >= 5.4 && time < 12.0) {
        ctx.save()
        ctx.globalAlpha = time < 5.8 ? (time - 5.4) / 0.4 : 1
        drawYear(ctx, time)
        ctx.restore()
      }
      if (time >= 11.6 && time < 17.8) drawPhoto(ctx, photo, time)
      if (time >= 17.4) drawMessage(ctx, time)
      drawConfetti(ctx, time)
      onProgress?.(time / DURATION)
      if (time < DURATION) requestAnimationFrame(frame)
      else resolve()
    }
    requestAnimationFrame(frame)
  })

  recorder.stop()
  await done
  restoreAudio?.()
  stream.getTracks().forEach((track) => track.stop())

  const type = recorder.mimeType || mimeType || 'video/webm'
  const blob = new Blob(chunks, { type })
  const extension = type.includes('mp4') ? 'mp4' : 'webm'
  return { blob, extension, mimeType: type }
}
