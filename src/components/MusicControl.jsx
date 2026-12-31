export default function MusicControl({ enabled, onToggle }) {
  return (
    <button
      type="button"
      className="icon-btn"
      onClick={onToggle}
      aria-pressed={enabled}
      aria-label={enabled ? 'Couper la musique' : 'Activer la musique'}
      title={enabled ? 'Couper la musique' : 'Activer la musique'}
    >
      {enabled ? (
        <span className="eq" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M4 10v4h3l5 4V6L7 10H4z" stroke="currentColor" strokeWidth="1.6" />
          <path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )}
    </button>
  )
}
