import { useEffect, useRef, useState } from 'react'
import type { Candle } from '../lib/candles'
import { useInView, useReducedMotion } from '../lib/motion'
import { useT } from '../lib/i18n'

/** Progress 0..1 that plays over `ms`, can be paused, scrubbed and restarted. Auto-starts when in view (unless reduced motion). */
export function usePlayer(ms = 5000) {
  const reduce = useReducedMotion()
  const [p, setP] = useState(reduce ? 1 : 0)
  const [playing, setPlaying] = useState(false)
  const [ref, inView] = useInView<HTMLDivElement>('-15% 0px')
  const started = useRef(false)
  const pr = useRef(p)
  pr.current = p
  useEffect(() => {
    if (inView && !started.current && !reduce) { started.current = true; setP(0); setPlaying(true) }
  }, [inView, reduce])
  useEffect(() => {
    if (!playing) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const np = Math.min(1, pr.current + (now - last) / ms)
      last = now
      setP(np)
      if (np >= 1) { setPlaying(false); return }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, ms])
  return {
    ref, p, playing,
    toggle: () => { if (pr.current >= 1) setP(0); setPlaying((x) => !x) },
    restart: () => { setP(0); setPlaying(true) },
    scrub: (v: number) => { setPlaying(false); setP(v) },
  }
}

export function PlayerControls({ pl, label }: { pl: ReturnType<typeof usePlayer>; label: string }) {
  const t = useT()
  return (
    <div className="player">
      <button className="btn sm" onClick={pl.toggle} aria-label={pl.playing ? t({ vi: 'Tạm dừng', en: 'Pause' }) : t({ vi: 'Phát', en: 'Play' })}>
        {pl.playing ? '❚❚ ' + t({ vi: 'Dừng', en: 'Pause' }) : '▶ ' + t({ vi: 'Phát', en: 'Play' })}
      </button>
      <button className="btn sm ghost" onClick={pl.restart}>↺ {t({ vi: 'Từ đầu', en: 'Restart' })}</button>
      <input type="range" min={0} max={1000} value={Math.round(pl.p * 1000)} aria-label={label}
        onChange={(e) => pl.scrub(Number(e.target.value) / 1000)} />
    </div>
  )
}

/** Simple path through a candle's extremes: up candles go low first, down candles go high first. */
export function pathFor(c: Candle) {
  return c.c >= c.o ? [c.o, c.l, c.h, c.c] : [c.o, c.h, c.l, c.c]
}

/** Where price is along a polyline at progress p, plus the partial candle formed so far. */
export function formAt(path: number[], p: number) {
  const seg: number[] = []
  let total = 0
  for (let i = 1; i < path.length; i++) { const d = Math.abs(path[i] - path[i - 1]) || 0.01; seg.push(d); total += d }
  let need = p * total
  const pts = [path[0]]
  let k = 0
  for (; k < seg.length; k++) {
    if (need <= seg[k]) break
    need -= seg[k]
    pts.push(path[k + 1])
  }
  if (k < seg.length) pts.push(path[k] + (path[k + 1] - path[k]) * (need / seg[k]))
  const cur = pts[pts.length - 1]
  const candle: Candle = { o: path[0], c: cur, h: Math.max(...pts), l: Math.min(...pts) }
  return { candle, pts, cur, frac: k / seg.length }
}
