import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

const mq = typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
let userReduce: boolean | null = null
const subs = new Set<() => void>()
export function setUserReduce(v: boolean | null) { userReduce = v; subs.forEach((f) => f()) }
export function getUserReduce() { return userReduce }
const reduced = () => (userReduce ?? !!mq?.matches)
export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => { subs.add(cb); mq?.addEventListener('change', cb); return () => { subs.delete(cb); mq?.removeEventListener('change', cb) } },
    reduced,
    () => false,
  )
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/** Tween a record of numbers toward `target`. Interrupting mid-way continues from the current value. */
export function useTween<K extends string>(target: Record<K, number>, ms = 650): Record<K, number> {
  const reduce = useReducedMotion()
  const [v, setV] = useState(target)
  const cur = useRef(target)
  const key = JSON.stringify(target)
  useEffect(() => {
    if (reduce) { cur.current = target; setV(target); return }
    const from = { ...cur.current }
    const t0 = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms)
      const e = ease(p)
      const nv = {} as Record<K, number>
      for (const k in target) nv[k] = from[k] + (target[k] - from[k]) * e
      cur.current = nv
      setV(nv)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reduce])
  return v
}

export function useMedia(q: string) {
  const [m, setM] = useState(() => window.matchMedia(q).matches)
  useEffect(() => {
    const l = window.matchMedia(q)
    const f = () => setM(l.matches)
    l.addEventListener('change', f)
    return () => l.removeEventListener('change', f)
  }, [q])
  return m
}

export function useSize<E extends HTMLElement>() {
  const ref = useRef<E>(null)
  const [s, setS] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setS({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, s] as const
}

export function useInView<E extends Element>(margin = '0px') {
  const ref = useRef<E>(null)
  const [v, setV] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setV(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [margin])
  return [ref, v] as const
}
