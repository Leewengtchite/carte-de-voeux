import { motion } from 'motion/react'

export default function PhotoSection() {
  return (
    <section className="scene" id="scene-photo" aria-labelledby="photo-title">
      <h2 id="photo-title" className="sr-only">
        Notre photographie
      </h2>
      <motion.figure
        className="photo-frame"
        initial={{ opacity: 0, y: 28, scale: 0.98 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.45 }}
        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.img
          src="./images/photo-principale.jpg"
          alt="Portrait de nous deux, souriants, dans un jardin"
          width="864"
          height="1152"
          initial={{ scale: 1.06 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
        />
        <span className="photo-ray is-on" aria-hidden="true" />
        <span className="photo-sparkles" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
        <figcaption className="photo-caption">Avec toute notre affection</figcaption>
      </motion.figure>
    </section>
  )
}
