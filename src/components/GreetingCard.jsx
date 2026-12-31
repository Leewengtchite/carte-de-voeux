import { useEffect, useRef, useState } from 'react'
import YearReveal from './YearReveal'
import PhotoSection from './PhotoSection'
import GreetingMessage from './GreetingMessage'
import ShareButton from './ShareButton'
import VideoExport from './VideoExport'

const SCENES = [
  { id: 'scene-year', label: '2027' },
  { id: 'scene-photo', label: 'Photo' },
  { id: 'scene-message', label: 'Message' },
]

function ConfettiBurst({ active }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    if (!active) return undefined
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = window.innerWidth
    const height = window.innerHeight
    canvas.width = width * dpr
    canvas.height = height * dpr
    canvas.style.width = `${width}px`
    canvas.style.height = `${height}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const pieces = Array.from({ length: 78 }, (_, index) => ({
      x: width * 0.5 + (Math.random() - 0.5) * 120,
      y: height * 0.3,
      vx: (Math.random() - 0.5) * 7.5,
      vy: -4 - Math.random() * 6,
      r: 2 + Math.random() * 3.4,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.24,
      life: 1,
      star: index % 4 === 0,
    }))

    let raf = 0
    const tick = () => {
      ctx.clearRect(0, 0, width, height)
      let alive = false
      for (const p of pieces) {
        p.vy += 0.12
        p.x += p.vx
        p.y += p.vy
        p.rot += p.vr
        p.life -= 0.008
        if (p.life > 0 && p.y < height + 20) alive = true
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.rot)
        ctx.fillStyle = `rgba(228, 201, 138, ${Math.max(p.life, 0)})`
        if (p.star) {
          ctx.beginPath()
          ctx.moveTo(0, -p.r * 1.4)
          ctx.lineTo(p.r * 0.4, -p.r * 0.4)
          ctx.lineTo(p.r * 1.4, 0)
          ctx.lineTo(p.r * 0.4, p.r * 0.4)
          ctx.lineTo(0, p.r * 1.4)
          ctx.lineTo(-p.r * 0.4, p.r * 0.4)
          ctx.lineTo(-p.r * 1.4, 0)
          ctx.lineTo(-p.r * 0.4, -p.r * 0.4)
          ctx.closePath()
          ctx.fill()
        } else {
          ctx.fillRect(-p.r, -p.r * 0.4, p.r * 2, p.r * 0.8)
        }
        ctx.restore()
      }
      if (alive) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active])

  if (!active) return null
  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />
}

export default function GreetingCard({ onRestart, onToast, musicOn, getAudio }) {
  const [active, setActive] = useState('scene-year')
  const [finale, setFinale] = useState(false)

  useEffect(() => {
    const nodes = SCENES.map((scene) => document.getElementById(scene.id)).filter(Boolean)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target?.id) setActive(visible.target.id)
      },
      { threshold: [0.45, 0.7] },
    )
    nodes.forEach((node) => observer.observe(node))
    return () => observer.disconnect()
  }, [])

  const goTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="card-journey">
      <nav className="progress" aria-label="Progression de la carte">
        {SCENES.map((scene) => (
          <button
            key={scene.id}
            type="button"
            className={active === scene.id ? 'is-active' : ''}
            aria-label={`Aller à ${scene.label}`}
            onClick={() => goTo(scene.id)}
          />
        ))}
      </nav>

      <YearReveal />
      <PhotoSection />
      <GreetingMessage onSignatureDone={() => setFinale(true)} />

      <section className="scene" id="scene-close" style={{ minHeight: 'auto', paddingTop: 12 }}>
        <div className="closing-actions">
          <ShareButton onToast={onToast} />
          <button type="button" className="gold-btn ghost" onClick={onRestart}>
            Recommencer
          </button>
        </div>
        <VideoExport musicOn={musicOn} getAudio={getAudio} onToast={onToast} />
      </section>

      <ConfettiBurst active={finale} />
    </div>
  )
}
