import { useEffect, useLayoutEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getTutorialForPath, type SectionTutorialConfig } from '../lib/tutorials'

const OPEN_EVENT = 'qrpassline:open-tutorial'

export function openSectionTutorial() {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT))
}

export function TutorialButton({ light = false }: { light?: boolean }) {
  const location = useLocation()
  const config = getTutorialForPath(location.pathname)
  if (!config) return null

  return (
    <button
      type="button"
      onClick={openSectionTutorial}
      title="Ver tutorial de esta sección"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 5,
        padding: '5px 11px',
        borderRadius: 999,
        border: light ? '1.5px solid #0284c7' : '1.5px solid rgba(34, 211, 238, 0.7)',
        background: light ? '#e0f2fe' : 'rgba(6, 182, 212, 0.18)',
        color: light ? '#0369a1' : '#a5f3fc',
        fontSize: 12,
        fontWeight: 800,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      <span style={{ fontSize: 13, lineHeight: 1 }}>?</span>
      <span>Tutorial</span>
    </button>
  )
}

export function SectionTutorial() {
  const location = useLocation()
  const { currentUser } = useApp()
  const config: SectionTutorialConfig | null = getTutorialForPath(location.pathname)

  const [isOpen, setIsOpen] = useState(false)
  const [stepIndex, setStepIndex] = useState(0)
  const [highlightRect, setHighlightRect] = useState<{ top: number; left: number; width: number; height: number } | null>(null)

  // Abrir manualmente desde el botón "? Tutorial"
  useEffect(() => {
    const handler = () => {
      if (!config) return
      setStepIndex(0)
      setIsOpen(true)
    }
    window.addEventListener(OPEN_EVENT, handler)
    return () => window.removeEventListener(OPEN_EVENT, handler)
  }, [config])

  // Auto-abrir la primera vez que el usuario entra a esta sección
  useEffect(() => {
    if (!config || !currentUser?.id) {
      setIsOpen(false)
      return
    }
    const storageKey = `qr-pass-line.tutorial-seen.${currentUser.id}.${config.key}`
    try {
      const seen = localStorage.getItem(storageKey)
      if (!seen) {
        const timer = setTimeout(() => {
          setStepIndex(0)
          setIsOpen(true)
        }, 450)
        return () => clearTimeout(timer)
      }
    } catch { }
    setIsOpen(false)
  }, [config?.key, currentUser?.id])

  // Calcular rectángulo del elemento destacado (spotlight)
  useLayoutEffect(() => {
    if (!isOpen || !config) {
      setHighlightRect(null)
      return
    }
    const step = config.steps[stepIndex]
    if (!step?.selector) {
      setHighlightRect(null)
      return
    }

    const updateRect = () => {
      const el = document.querySelector(step.selector!) as HTMLElement | null
      if (!el) {
        setHighlightRect(null)
        return
      }
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) {
        setHighlightRect(null)
        return
      }
      setHighlightRect({
        top: Math.max(8, r.top - 6),
        left: Math.max(8, r.left - 6),
        width: Math.min(window.innerWidth - 16, r.width + 12),
        height: r.height + 12,
      })
    }

    const el = document.querySelector(step.selector) as HTMLElement | null
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    const t = setTimeout(updateRect, 220)
    window.addEventListener('resize', updateRect)
    window.addEventListener('scroll', updateRect, true)
    return () => {
      clearTimeout(t)
      window.removeEventListener('resize', updateRect)
      window.removeEventListener('scroll', updateRect, true)
    }
  }, [isOpen, config, stepIndex])

  if (!isOpen || !config) return null

  const totalSteps = config.steps.length
  const currentStep = config.steps[Math.min(stepIndex, totalSteps - 1)]

  function markSeenAndClose() {
    if (currentUser?.id && config) {
      try {
        localStorage.setItem(`qr-pass-line.tutorial-seen.${currentUser.id}.${config.key}`, '1')
      } catch { }
    }
    setIsOpen(false)
  }

  function handleNext() {
    if (stepIndex < totalSteps - 1) {
      setStepIndex(stepIndex + 1)
    } else {
      markSeenAndClose()
    }
  }

  function handlePrev() {
    if (stepIndex > 0) {
      setStepIndex(stepIndex - 1)
    }
  }

  // Posición inteligente de la tarjeta para no tapar el elemento destacado
  let cardTop: string | number = '50%'
  let cardTransform = 'translate(-50%, -50%)'
  if (highlightRect) {
    const spaceBelow = window.innerHeight - (highlightRect.top + highlightRect.height)
    const spaceAbove = highlightRect.top
    if (spaceBelow >= 230) {
      cardTop = Math.min(window.innerHeight - 250, highlightRect.top + highlightRect.height + 16)
      cardTransform = 'translateX(-50%)'
    } else if (spaceAbove >= 230) {
      cardTop = Math.max(16, highlightRect.top - 235)
      cardTransform = 'translateX(-50%)'
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Tutorial: ${config.sectionTitle}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: highlightRect ? 'transparent' : 'rgba(15, 23, 42, 0.72)',
        backdropFilter: highlightRect ? 'none' : 'blur(2px)',
      }}
      onClick={markSeenAndClose}
    >
      {/* Spotlight real sobre el elemento */}
      {highlightRect && (
        <div
          style={{
            position: 'fixed',
            top: highlightRect.top,
            left: highlightRect.left,
            width: highlightRect.width,
            height: highlightRect.height,
            borderRadius: 18,
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.75)',
            border: '3px solid #22d3ee',
            pointerEvents: 'none',
            transition: 'all 0.25s ease',
          }}
        />
      )}

      {/* Tarjeta flotante del tutorial */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'fixed',
          left: '50%',
          top: cardTop,
          transform: cardTransform,
          width: 'min(380px, calc(100vw - 28px))',
          background: '#ffffff',
          borderRadius: 22,
          border: '2px solid #22d3ee',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.38)',
          padding: '18px 20px',
          color: '#0f172a',
          transition: 'top 0.25s ease',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <span
            style={{
              background: '#e0f2fe',
              color: '#0369a1',
              fontSize: 11,
              fontWeight: 900,
              padding: '4px 10px',
              borderRadius: 999,
              letterSpacing: '0.04em',
            }}
          >
            {config.sectionTitle.toUpperCase()} · PASO {stepIndex + 1} DE {totalSteps}
          </span>
          <button
            type="button"
            onClick={markSeenAndClose}
            style={{
              border: 0,
              background: 'transparent',
              color: '#64748b',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              padding: '4px 6px',
            }}
          >
            Saltar ✕
          </button>
        </div>

        <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 900, color: '#0f172a', lineHeight: 1.25 }}>
          {currentStep.title}
        </h3>
        <p style={{ margin: '0 0 16px', fontSize: 14, color: '#475569', lineHeight: 1.48 }}>
          {currentStep.description}
        </p>

        {/* Puntos indicadores */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 14 }}>
          {config.steps.map((_, idx) => (
            <span
              key={idx}
              style={{
                width: idx === stepIndex ? 10 : 7,
                height: idx === stepIndex ? 10 : 7,
                borderRadius: '50%',
                background: idx === stepIndex ? '#06b6d4' : '#cbd5e1',
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {stepIndex > 0 && (
            <button
              type="button"
              onClick={handlePrev}
              style={{
                flex: 1,
                height: 42,
                borderRadius: 12,
                border: '1px solid #cbd5e1',
                background: '#f8fafc',
                color: '#334155',
                fontSize: 13,
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              ← Anterior
            </button>
          )}
          <button
            type="button"
            onClick={handleNext}
            style={{
              flex: 1.4,
              height: 42,
              borderRadius: 12,
              border: 0,
              background: '#0b192c',
              color: '#ffffff',
              fontSize: 13.5,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {stepIndex < totalSteps - 1 ? 'Siguiente →' : '¡Entendido! ✓'}
          </button>
        </div>
      </div>
    </div>
  )
}
