import { useState } from 'react'

function copyWithFallback(text) {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.left = '-9999px'
  document.body.appendChild(area)
  area.select()
  const ok = document.execCommand('copy')
  area.remove()
  return ok
}

export default function ShareButton({ onToast }) {
  const [busy, setBusy] = useState(false)

  const share = async () => {
    if (busy) return
    setBusy(true)
    const url = window.location.href
    const payload = {
      title: 'Bonne année 2027 ! ❤️',
      text: 'Une carte de vœux à ouvrir — nous vous souhaitons une merveilleuse année 2027.',
      url,
    }

    try {
      if (navigator.share) {
        await navigator.share(payload)
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url)
        onToast?.('Lien copié')
      } else if (copyWithFallback(url)) {
        onToast?.('Lien copié')
      } else {
        window.prompt('Copiez ce lien :', url)
      }
    } catch (error) {
      if (error?.name !== 'AbortError') {
        try {
          if (navigator.clipboard?.writeText) {
            await navigator.clipboard.writeText(url)
          } else if (!copyWithFallback(url)) {
            throw new Error('copy-failed')
          }
          onToast?.('Lien copié')
        } catch {
          if (copyWithFallback(url)) {
            onToast?.('Lien copié')
          } else {
            window.prompt('Copiez ce lien :', url)
            onToast?.('Copiez le lien pour partager')
          }
        }
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <button type="button" className="gold-btn" onClick={share}>
      Partager cette carte
    </button>
  )
}
