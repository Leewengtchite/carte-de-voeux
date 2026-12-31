import { useEffect, useRef } from 'react'
import { motion, useInView } from 'motion/react'

const PARAS = [
  "En cette nouvelle année 2027, nous souhaitons à toute notre famille et à nos chers proches une année remplie de bonheur, de santé, d'amour et de réussite.",
  "Que cette nouvelle année soit l'occasion de réaliser de beaux projets, de créer de merveilleux souvenirs et de profiter pleinement de chaque instant avec ceux qui nous sont chers.",
  "Que la joie, la paix et la prospérité accompagnent chacun de vos pas tout au long de cette année.",
  "Avec toute notre affection, nous vous souhaitons une merveilleuse année 2027 !",
  "Bonne et heureuse année ! ❤️",
]

export default function GreetingMessage({ onSignatureDone }) {
  const signRef = useRef(null)
  const inView = useInView(signRef, { once: true, amount: 0.8 })

  useEffect(() => {
    if (!inView) return undefined
    const id = setTimeout(() => onSignatureDone?.(), 2800)
    return () => clearTimeout(id)
  }, [inView, onSignatureDone])

  return (
    <section className="scene" id="scene-message" aria-labelledby="letter-title">
      <article className="letter">
        <h2 id="letter-title">Nos vœux</h2>
        <div className="letter-flourish" aria-hidden="true" />
        {PARAS.map((text, index) => (
          <motion.p
            key={text}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.7 }}
            transition={{ duration: 0.7, delay: index * 0.12 }}
          >
            {text}
          </motion.p>
        ))}
        <div className="signature-block" ref={signRef}>
          <div className={`signature ${inView ? 'is-writing' : ''}`}>
            Avec toute notre affection ❤️
          </div>
          <p className="finale-note">Bonne année 2027</p>
        </div>
      </article>
    </section>
  )
}
