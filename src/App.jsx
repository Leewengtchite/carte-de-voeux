import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Envelope from './components/Envelope'
import GoldParticles from './components/GoldParticles'
import AmbientLights from './components/AmbientLights'
import MusicControl from './components/MusicControl'

const GreetingCard = lazy(() => import('./components/GreetingCard'))

export default function App() {
  const audioRef = useRef(null)
  const [opened, setOpened] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [veil, setVeil] = useState(false)
  const [toast, setToast] = useState('')
  const [session, setSession] = useState(0)

  useEffect(() => {
    import('./components/GreetingCard')
  }, [])

  const showToast = useCallback((message) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2200)
  }, [])

  const ensureAudio = () => {
    if (!audioRef.current) {
      const audio = new Audio('./audio/ambiance.mp3')
      audio.loop = true
      audio.volume = 0.32
      audio.preload = 'auto'
      audioRef.current = audio
    }
    return audioRef.current
  }

  const playMusic = async () => {
    const audio = ensureAudio()
    try {
      await audio.play()
      setMusicOn(true)
    } catch {
      setMusicOn(false)
    }
  }

  const toggleMusic = async () => {
    const audio = ensureAudio()
    if (musicOn) {
      audio.pause()
      setMusicOn(false)
      return
    }
    await playMusic()
  }

  const handleOpened = () => {
    setVeil(true)
    window.setTimeout(() => {
      setOpened(true)
      window.scrollTo({ top: 0, behavior: 'auto' })
    }, 280)
    window.setTimeout(() => setVeil(false), 1100)
  }

  const restart = () => {
    setOpened(false)
    setSession((value) => value + 1)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  return (
    <div className="app-shell">
      <div className="warm-light" />
      <AmbientLights />
      <div className="paper-grain" />
      <GoldParticles density={opened ? 64 : 82} />

      <div className="ui-chrome">
        <MusicControl enabled={musicOn} onToggle={toggleMusic} />
      </div>

      <AnimatePresence mode="wait">
        {!opened ? (
          <motion.div
            key={`envelope-${session}`}
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <Envelope onOpened={handleOpened} />
          </motion.div>
        ) : (
          <motion.div
            key={`card-${session}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7 }}
          >
            <Suspense fallback={null}>
              <GreetingCard
                onRestart={restart}
                onToast={showToast}
                musicOn={musicOn}
                getAudio={() => audioRef.current}
              />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>

      <div className={`light-veil ${veil ? 'is-on' : ''}`} />
      {toast ? <div className="toast" role="status">{toast}</div> : null}
    </div>
  )
}
