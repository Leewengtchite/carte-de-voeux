import { useState } from 'react'

export default function VideoExport({ musicOn, getAudio, onToast }) {
  const [status, setStatus] = useState('idle')
  const [progress, setProgress] = useState(0)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const generate = async () => {
    setError('')
    setStatus('working')
    setProgress(0)
    try {
      const [{ generateGreetingVideo }, { downloadBlob }] = await Promise.all([
        import('../lib/exportVideo'),
        import('../lib/download'),
      ])
      const output = await generateGreetingVideo({
        musicOn,
        audio: getAudio?.(),
        onProgress: (value) => setProgress(value),
      })
      setResult(output)
      downloadBlob(output.blob, `carte-voeux-2027.${output.extension}`)
      setStatus('ready')
      onToast?.('Vidéo prête')
    } catch (err) {
      setStatus('idle')
      setError(err?.message || "Impossible de générer la vidéo.")
    }
  }

  const downloadAgain = async () => {
    if (!result) return
    const { downloadBlob } = await import('../lib/download')
    downloadBlob(result.blob, `carte-voeux-2027.${result.extension}`)
  }

  return (
    <div className="export-panel">
      {status !== 'ready' ? (
        <button
          type="button"
          className="gold-btn"
          onClick={generate}
          disabled={status === 'working'}
        >
          {status === 'working' ? 'Préparation de la vidéo…' : 'Télécharger notre carte en vidéo'}
        </button>
      ) : (
        <button type="button" className="gold-btn" onClick={downloadAgain}>
          Télécharger à nouveau la vidéo
        </button>
      )}

      {status === 'working' ? (
        <div className="export-progress" aria-live="polite">
          <span style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
      ) : null}

      {status === 'working' ? (
        <p className="finale-note">Génération en cours, merci de patienter</p>
      ) : null}

      {error ? <p className="finale-note">{error}</p> : null}
    </div>
  )
}
