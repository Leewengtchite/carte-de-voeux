import { useEffect, useRef } from 'react'

function drawStar(ctx, x, y, r, alpha) {
  ctx.save()
  ctx.translate(x, y)
  ctx.beginPath()
  for (let i = 0; i < 4; i += 1) {
    const angle = (Math.PI / 2) * i
    ctx.lineTo(Math.cos(angle) * r, Math.sin(angle) * r)
    ctx.lineTo(Math.cos(angle + Math.PI / 4) * r * 0.38, Math.sin(angle + Math.PI / 4) * r * 0.38)
  }
  ctx.closePath()
  ctx.fillStyle = `rgba(255, 236, 186, ${alpha})`
  ctx.shadowColor = 'rgba(228, 201, 138, 0.8)'
  ctx.shadowBlur = 8
  ctx.fill()
  ctx.restore()
}

export default function GoldParticles({ density = 72, paused = false }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    let raf = 0
    let particles = []
    let width = 0
    let height = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const spawn = (count) => {
      particles = Array.from({ length: count }, (_, index) => {
        const kind = index % 7 === 0 ? 'star' : index % 5 === 0 ? 'bokeh' : 'dust'
        return {
          kind,
          x: Math.random() * width,
          y: Math.random() * height,
          r: kind === 'bokeh' ? 6 + Math.random() * 14 : kind === 'star' ? 2.2 + Math.random() * 2.4 : 0.7 + Math.random() * 1.8,
          s: kind === 'bokeh' ? 0.08 + Math.random() * 0.16 : 0.16 + Math.random() * 0.42,
          a: kind === 'bokeh' ? 0.08 + Math.random() * 0.12 : 0.22 + Math.random() * 0.5,
          drift: (Math.random() - 0.5) * 0.35,
          tw: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.04,
        }
      })
    }

    const paint = (p, glow) => {
      if (p.kind === 'star') {
        drawStar(ctx, p.x, p.y, p.r, glow)
        return
      }
      ctx.beginPath()
      if (p.kind === 'bokeh') {
        const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
        gradient.addColorStop(0, `rgba(255, 228, 170, ${glow})`)
        gradient.addColorStop(1, 'rgba(255, 228, 170, 0)')
        ctx.fillStyle = gradient
      } else {
        ctx.fillStyle = `rgba(212, 175, 119, ${glow})`
      }
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
      ctx.fill()
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        if (!paused) {
          p.y -= p.s
          p.x += p.drift + Math.sin(p.tw) * 0.15
          p.tw += 0.035
        }
        if (p.y < -18) {
          p.y = height + 18
          p.x = Math.random() * width
        }
        const glow = p.a * (0.55 + 0.45 * Math.sin(p.tw))
        paint(p, Math.max(glow, 0.04))
      }
      raf = requestAnimationFrame(draw)
    }

    resize()
    const count = width < 700 ? Math.round(density * 0.7) : density
    spawn(count)
    draw()
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [density, paused])

  return <canvas ref={canvasRef} className="particles-canvas" aria-hidden="true" />
}
