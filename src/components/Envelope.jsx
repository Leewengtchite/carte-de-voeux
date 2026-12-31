import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export default function Envelope({ onOpened }) {
  const [stage, setStage] = useState('idle')
  const busy = useRef(false)

  const open = async () => {
    if (busy.current || stage !== 'idle') return
    busy.current = true

    setStage('sealing')
    await wait(560)
    setStage('opening')
    await wait(980)
    setStage('rising')
    await wait(1100)
    setStage('leaving')
    await wait(820)
    onOpened()
  }

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        if (document.activeElement?.closest('.envelope-scene')) {
          event.preventDefault()
          open()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <section className="envelope-scene" aria-labelledby="intro-title">
      <motion.p
        className="intro-kicker"
        id="intro-title"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        Une petite surprise vous attend...
      </motion.p>

      <motion.button
        type="button"
        className={`envelope-hit ${stage === 'idle' ? 'is-idle' : ''}`}
        onClick={open}
        aria-label="Ouvrir votre carte"
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="envelope-sparkles" aria-hidden="true">
          <i /><i /><i /><i /><i /><i />
        </span>
        <div className={`envelope ${stage !== 'idle' ? `is-${stage}` : ''}`}>
          <div className="env-shadow" />
          <div className="env-back" />
          <div className="env-card">
            <em>2027</em>
          </div>
          <div className="env-front" />
          <div className="env-flap" />
          <span className="env-seal" aria-hidden="true">
            2027
          </span>
          <i className="seal-shard s1" />
          <i className="seal-shard s2" />
          <i className="seal-shard s3" />
          <i className="seal-shard s4" />
        </div>
      </motion.button>

      <motion.button
        type="button"
        className="intro-cta"
        onClick={open}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.55, duration: 0.8 }}
      >
        <span>Ouvrez votre carte</span>
      </motion.button>
    </section>
  )
}
