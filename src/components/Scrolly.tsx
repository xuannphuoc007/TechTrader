import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { useMedia, useReducedMotion } from '../lib/motion'
import { useT, type TS } from '../lib/i18n'
import { W } from '../lib/scroll'

export type Step = { body: ReactNode; cap: TS }

const isMobile = () => window.innerWidth < 900
/** Mobile: the pinned stage covers the top; this is its bottom edge. */
const stageBottom = () => 56 + window.innerHeight * 0.56
/** A step's card becomes active when the step's top passes this line. */
export const triggerLine = () => {
  if (!isMobile()) return window.innerHeight * 0.6
  const sb = stageBottom()
  return sb + (window.innerHeight - sb) * 0.55
}
/** Where a step's top is placed when navigating to it: active, build complete, card visible. */
export const stepTop = (el: HTMLElement) => {
  const t = triggerLine() - (1 - W) * el.offsetHeight + 4
  if (!isMobile()) return t
  const pad = parseFloat(getComputedStyle(el).paddingTop) || 0
  return Math.max(t, stageBottom() + 8 - pad)
}

/**
 * Pinned stage + scrolling steps. The stage receives a continuous position
 * (`pos` = step + progress), smoothed for inertia, so every visual is a pure
 * function of scroll and reverses exactly when scrolling back up.
 */
export function Scrolly({ steps, stage, tools, label }: {
  steps: Step[]
  stage: (step: number, pos: number) => ReactNode
  tools?: (step: number) => ReactNode
  label: string
}) {
  const t = useT()
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)
  const [pos, setPos] = useState(0)
  const [fs, setFs] = useState(false)
  const refs = useRef<(HTMLDivElement | null)[]>([])
  const stageRef = useRef<HTMLDivElement>(null)
  const fsRef = useRef(false)
  const posRef = useRef({ cur: 0, target: 0 })
  const mobile = useMedia('(max-width: 899px)')
  const n = steps.length

  useEffect(() => {
    let raf = 0
    let visible = true
    const measure = () => {
      if (fsRef.current) return
      const line = triggerLine()
      const tops = refs.current.map((el) => (el ? el.getBoundingClientRect().top : 1e9))
      let i = -1
      tops.forEach((top, k) => { if (top < line) i = k })
      let target = 0
      if (i >= 0) {
        const h = refs.current[i]!.offsetHeight
        target = i + Math.min(0.9999, (line - tops[i]) / h)
      }
      posRef.current.target = Math.min(n - 1 + 0.9999, target)
      setActive(Math.max(0, i))
      const box = stageRef.current?.getBoundingClientRect()
      visible = !box || (box.bottom > -200 && box.top < innerHeight + 200)
    }
    const tick = () => {
      raf = 0
      const p = posRef.current
      const d = p.target - p.cur
      p.cur = reduce || Math.abs(d) < 0.0015 ? p.target : p.cur + d * 0.16
      if (visible) setPos(p.cur)
      if (p.cur !== p.target) raf = requestAnimationFrame(tick)
    }
    const on = () => { measure(); if (!raf) raf = requestAnimationFrame(tick) }
    on()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [mobile, n, reduce])

  const scrollToStep = useCallback((i: number) => {
    const el = refs.current[i]
    if (!el) return
    scrollTo({ top: el.getBoundingClientRect().top + scrollY - stepTop(el), behavior: 'auto' })
  }, [])

  const activeRef = useRef(active)
  activeRef.current = active
  const go = useCallback((i: number) => {
    const k = Math.max(0, Math.min(n - 1, i))
    setActive(k)
    if (fsRef.current) { const p = k + 1 - W - 0.001; posRef.current = { cur: p, target: p }; setPos(p) }
    else scrollToStep(k)
  }, [n, scrollToStep])

  const exitFs = useCallback(() => {
    fsRef.current = false
    setFs(false)
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    requestAnimationFrame(() => scrollToStep(activeRef.current))
  }, [scrollToStep])

  const enterFs = async () => {
    fsRef.current = true
    setFs(true)
    go(activeRef.current)
    try { await stageRef.current?.requestFullscreen?.() } catch { /* CSS pseudo fullscreen */ }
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
            <button className="btn ghost sm fs-btn" onClick={fs ? exitFs : enterFs} aria-pressed={fs} aria-label={fs ? t({ vi: 'Thoát toàn màn hình', en: 'Exit full screen' }) : t({ vi: 'Toàn màn hình', en: 'Full screen' })}>
              {fs ? <>✕<span className="lbl"> {t({ vi: 'Thoát toàn màn hình', en: 'Exit full screen' })}</span></> : <>⛶<span className="lbl"> {t({ vi: 'Toàn màn hình', en: 'Full screen' })}</span></>}
            </button>
          </div>
          <div className="stage-body">{stage(active, Math.max(0, pos))}</div>
          {fs && (
            <div className="fs-bar" aria-live="polite">
              <button className="btn sm" onClick={() => go(active - 1)} disabled={active === 0}>← {t({ vi: 'Trước', en: 'Prev' })}</button>
              <div className="fs-cap"><b>{active + 1}/{n}</b> {t(steps[active].cap)}</div>
              <button className="btn sm" onClick={() => go(active + 1)} disabled={active === n - 1}>{t({ vi: 'Tiếp', en: 'Next' })} →</button>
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
