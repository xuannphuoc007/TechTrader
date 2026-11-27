import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useMedia } from '../lib/motion'
import { useT, type TS } from '../lib/i18n'

export type Step = { body: ReactNode; cap: TS }

export const triggerLine = () => window.innerHeight * (window.innerWidth < 900 ? 0.8 : 0.6)
/** Where a step's top is placed when navigating to it (above the trigger line, so it is active). */
export const stepAlign = () => (window.innerWidth < 900 ? window.innerHeight * 0.5 + 70 : 110)

/** Pinned stage + scrolling steps. The active step is derived from scroll position, so scrolling back restores state. */
export function Scrolly({ steps, stage, tools, label }: {
  steps: Step[]
  stage: (step: number) => ReactNode
  tools?: (step: number) => ReactNode
  label: string
}) {
  const t = useT()
  const [active, setActive] = useState(0)
  const [fs, setFs] = useState(false)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const stageRef = useRef<HTMLDivElement>(null)
  const fsRef = useRef(false)
  const mobile = useMedia('(max-width: 899px)')

  useEffect(() => {
    let raf = 0
    const calc = () => {
      raf = 0
      if (fsRef.current) return
      const line = triggerLine()
      let a = 0
      refs.current.forEach((el, i) => { if (el && el.getBoundingClientRect().top < line) a = i })
      setActive(a)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(calc) }
    calc()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [mobile])

  const scrollToStep = useCallback((i: number) => {
    const el = refs.current[i]
    if (!el) return
    const y = el.getBoundingClientRect().top + scrollY - stepAlign()
    scrollTo({ top: y, behavior: 'auto' })
  }, [])

  const go = useCallback((i: number) => {
    const n = Math.max(0, Math.min(steps.length - 1, i))
    setActive(n)
    if (!fsRef.current) scrollToStep(n)
  }, [steps.length, scrollToStep])

  const exitFs = useCallback(() => {
    fsRef.current = false
    setFs(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    requestAnimationFrame(() => scrollToStep(activeRef.current))
  }, [scrollToStep])
  const activeRef = useRef(active)
  activeRef.current = active

  const enterFs = async () => {
    fsRef.current = true
    setFs(true)
    try { await stageRef.current?.requestFullscreen?.() } catch { /* pseudo fullscreen via CSS */ }
  }

  useEffect(() => {
    const f = () => { if (!document.fullscreenElement && fsRef.current) exitFs() }
    document.addEventListener('fullscreenchange', f)
    return () => document.removeEventListener('fullscreenchange', f)
  }, [exitFs])

  useEffect(() => {
    if (!fs) return
    const k = (e: KeyboardEvent) => {
      if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); go(activeRef.current + 1) }
      else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); go(activeRef.current - 1) }
      else if (e.key === 'Escape') exitFs()
    }
    addEventListener('keydown', k)
    return () => removeEventListener('keydown', k)
  }, [fs, go, exitFs])

  return (
    <div className="scrolly">
      <div className="stage-col">
        <div ref={stageRef} className={`stage ${fs ? 'is-fs' : ''}`} role="region" aria-label={label}>
          <div className="stage-tools">
            {tools?.(active)}
            <button className="btn ghost sm" onClick={fs ? exitFs : enterFs} aria-pressed={fs}>
              {fs ? t({ vi: '✕ Thoát toàn màn hình', en: '✕ Exit full screen' }) : t({ vi: '⛶ Toàn màn hình', en: '⛶ Full screen' })}
            </button>
          </div>
          <div className="stage-body">{stage(active)}</div>
          {fs && (
            <div className="fs-bar" aria-live="polite">
              <button className="btn sm" onClick={() => go(active - 1)} disabled={active === 0}>← {t({ vi: 'Trước', en: 'Prev' })}</button>
              <div className="fs-cap"><b>{active + 1}/{steps.length}</b> {t(steps[active].cap)}</div>
              <button className="btn sm" onClick={() => go(active + 1)} disabled={active === steps.length - 1}>{t({ vi: 'Tiếp', en: 'Next' })} →</button>
            </div>
          )}
          <div className="dots" aria-hidden>{steps.map((_, i) => <i key={i} className={i === active ? 'on' : ''} />)}</div>
        </div>
      </div>
      <div className="steps">
        {steps.map((s, i) => (
          <div key={i} ref={(el) => { refs.current[i] = el }} className={`step ${i === active ? 'on' : ''}`} data-anchor="step">
            <div className="card">{s.body}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
