import { useEffect, useRef } from 'react'
import { motion } from 'motion/react'

export default function YearReveal() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    let raf = 0
    const grains = []
    const start = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const tick = (now) => {
      const t = (now - start) / 1000
      const { width, height } = canvas.getBoundingClientRect()
      ctx.clearRect(0, 0, width, height)

      if (t > 0.3 && t < 3.2 && grains.length < 180) {
        for (let i = 0; i < 4; i += 1) {
          grains.push({
            x: width * 0.5 + (Math.random() - 0.5) * 18,
            y: 8,
            vx: (Math.random() - 0.5) * 0.6,
            vy: 1.4 + Math.random() * 1.8,
            r: 0.7 + Math.random() * 1.3,
            life: 1,
          })
        }
      }

      if (t > 2.4 && grains.length < 220) {
        grains.push({
          x: width * (0.18 + Math.random() * 0.64),
          y: height * 0.72,
          vx: (Math.random() - 0.5) * 0.4,
          vy: 0.6 + Math.random() * 1.1,
          r: 0.6 + Math.random() * 1.1,
          life: 1,
        })
      }

      for (const g of grains) {
        g.x += g.vx
        g.y += g.vy
        g.vy += 0.03
        g.life -= 0.008
        ctx.beginPath()
        ctx.fillStyle = `rgba(196, 164, 106, ${Math.max(g.life, 0) * 0.85})`
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2)
        ctx.fill()
      }

      raf = requestAnimationFrame(tick)
    }

    resize()
    raf = requestAnimationFrame(tick)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <section className="scene scene-year" id="scene-year" aria-labelledby="year-title">
      <motion.p
        className="year-kicker"
        id="year-title"
        initial={{ opacity: 0, letterSpacing: '0.7em' }}
        whileInView={{ opacity: 1, letterSpacing: '0.42em' }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        Happy New Year
      </motion.p>

      <motion.div
        className="year-lockup"
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.9, delay: 0.15 }}
      >
        <svg className="year-svg" viewBox="0 0 720 240" role="img" aria-label="2027">
          <defs>
            <linearGradient id="glassFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0.72)" />
              <stop offset="45%" stopColor="rgba(255,255,255,0.12)" />
              <stop offset="100%" stopColor="rgba(196,164,106,0.22)" />
            </linearGradient>
            <linearGradient id="sandFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f0d78c" />
              <stop offset="42%" stopColor="#d4af77" />
              <stop offset="100%" stopColor="#8f7040" />
            </linearGradient>
            <pattern id="sandGrain" width="8" height="8" patternUnits="userSpaceOnUse">
              <rect width="8" height="8" fill="url(#sandFill)" />
              <circle cx="2" cy="3" r="0.7" fill="rgba(255,236,190,0.7)" />
              <circle cx="6" cy="6" r="0.6" fill="rgba(111,84,44,0.35)" />
            </pattern>
            <clipPath id="yearGlyphs">
              <text
                x="360"
                y="178"
                textAnchor="middle"
                fontFamily="Cormorant Garamond, Georgia, serif"
                fontWeight="600"
                fontSize="188"
                letterSpacing="6"
              >
                2027
              </text>
            </clipPath>
          </defs>

          <text
            x="360"
            y="178"
            textAnchor="middle"
            fontFamily="Cormorant Garamond, Georgia, serif"
            fontWeight="600"
            fontSize="188"
            letterSpacing="6"
            fill="url(#glassFill)"
            stroke="rgba(196,164,106,0.85)"
            strokeWidth="1.6"
          >
            2027
          </text>

          <g clipPath="url(#yearGlyphs)">
            <rect
              className="year-sand-rise is-filling"
              x="80"
              y="20"
              width="560"
              height="200"
              fill="url(#sandGrain)"
            />
            <rect
              className="year-shine-bar"
              x="0"
              y="20"
              width="70"
              height="200"
              fill="rgba(255,255,255,0.38)"
            />
          </g>
        </svg>
        <div className="sand-stream is-on" aria-hidden="true" />
        <canvas ref={canvasRef} className="sand-canvas" aria-hidden="true" />
        <span className="year-sparkles" aria-hidden="true">
          <i /><i /><i /><i /><i /><i /><i /><i />
        </span>
      </motion.div>

      <motion.hr
        className="year-rule"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 1.4, duration: 0.8 }}
      />

      <motion.p
        className="year-quote"
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.7 }}
        transition={{ delay: 1.7, duration: 0.9 }}
      >
        Une nouvelle année, de nouveaux espoirs, de nouvelles aventures et surtout de merveilleux moments à partager.
      </motion.p>

      <motion.p
        className="scroll-hint"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 2.4, duration: 0.8 }}
      >
        Faites défiler
      </motion.p>
    </section>
  )
}
