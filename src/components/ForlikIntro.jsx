import { useEffect, useRef, useState } from 'react'
import { FORLIK_APP_URL } from '../config/forlik'
import './ForlikIntro.css'

// Intro plein écran : Archi Tools déménage dans l'application FORLIK.
// Configuration (URL + activation) : src/config/forlik.js

const STORAGE_KEY = 'forlik-intro-dismissed'
const FINAL_SCREEN_AT_MS = 10600 // moment où l'écran final (bouton) est en place
const LOGO = 'ARCHITOOLS'
const MOVING = 'On déménage.'

function readDismissed() {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

function saveDismissed() {
  try {
    window.sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // stockage indisponible (navigation privée, etc.) : on ignore
  }
}

function prefersReducedMotion() {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

export default function ForlikIntro() {
  const [open, setOpen] = useState(() => !readDismissed())
  const [reduced] = useState(prefersReducedMotion)
  const dialogRef = useRef(null)
  const buttonRef = useRef(null)

  // Bloque le scroll du site tant que l'intro est ouverte
  useEffect(() => {
    if (!open) return
    const html = document.documentElement
    const prev = { html: html.style.overflow, body: document.body.style.overflow }
    html.style.overflow = 'hidden'
    document.body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prev.html
      document.body.style.overflow = prev.body
    }
  }, [open])

  // Focus : sur le dialogue pendant l'animation, puis sur le bouton à l'écran final
  useEffect(() => {
    if (!open) return
    const focusButton = () => buttonRef.current?.focus({ preventScroll: true })
    if (reduced) {
      focusButton()
      return
    }
    dialogRef.current?.focus({ preventScroll: true })
    const t = setTimeout(focusButton, FINAL_SCREEN_AT_MS)
    return () => clearTimeout(t)
  }, [open, reduced])

  if (!open) return null

  const close = () => {
    saveDismissed()
    setOpen(false)
  }

  // Échap ferme, Tab reste dans le dialogue
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
      return
    }
    if (e.key !== 'Tab') return
    const focusables = dialogRef.current?.querySelectorAll('a[href], button')
    if (!focusables?.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      ref={dialogRef}
      className={`fi${reduced ? ' fi--static' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="fi-title"
      aria-describedby="fi-desc"
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      {/* Fond : grille de plan + formes architecturales en filigrane */}
      <div className="fi-bg" aria-hidden="true">
        <div className="fi-grid" />
        <div className="fi-glow" />
        <svg className="fi-shape fi-shape--1" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" /></svg>
        <svg className="fi-shape fi-shape--2" viewBox="0 0 64 60"><polygon points="32,4 60,56 4,56" /></svg>
        <svg className="fi-shape fi-shape--3" viewBox="0 0 52 52"><rect x="4" y="4" width="44" height="44" /></svg>
        <svg className="fi-shape fi-shape--4" viewBox="0 0 120 120">
          <line x1="0" y1="60" x2="120" y2="60" /><line x1="60" y1="0" x2="60" y2="120" />
          <circle cx="60" cy="60" r="22" />
        </svg>
      </div>

      <div className="fi-stage">
        {/* 1. ARCHITOOLS tracé comme un plan */}
        <div className="fi-logo">
          <svg viewBox="0 0 1000 150" role="img" aria-label="Archi Tools">
            <line className="fi-guide fi-guide--top" x1="10" y1="22" x2="990" y2="22" />
            <line className="fi-guide fi-guide--base" x1="10" y1="122" x2="990" y2="122" />
            {LOGO.split('').map((ch, i) => (
              <text
                key={i}
                className="fi-letter"
                x={50 + i * 100}
                y="118"
                textAnchor="middle"
                style={{ '--i': i }}
              >
                {ch}
              </text>
            ))}
          </svg>
        </div>

        {/* 2. On déménage. */}
        <h2 id="fi-title" className="fi-moving" aria-label={MOVING}>
          <span className="fi-moving-inner" aria-hidden="true">
            {MOVING.split('').map((ch, i) => (
              <span key={i} className="fi-char" style={{ '--i': i }}>
                <span>{ch === ' ' ? ' ' : ch}</span>
              </span>
            ))}
          </span>
        </h2>

        {/* 3. Archi Tools arrive dans l'application FORLIK */}
        <p className="fi-arrive">
          <span className="fi-arrive-lead">Archi Tools arrive dans l&apos;application</span>{' '}
          <strong className="fi-forlik">FORLIK</strong>
        </p>

        {/* 4. Sous-titre */}
        <p className="fi-sub">La nouvelle application de livraison</p>

        {/* 5. Écran final */}
        <div className="fi-final">
          <p id="fi-desc" className="fi-warning">Le site ne sera bientôt plus fonctionnel</p>
          <a
            ref={buttonRef}
            className="fi-cta"
            href={FORLIK_APP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Télécharger l&apos;application
          </a>
          <p className="fi-stores">Gratuite sur iPhone et Android</p>
          <button type="button" className="fi-skip" onClick={close}>
            Voir le site quand même
          </button>
        </div>
      </div>
    </div>
  )
}
