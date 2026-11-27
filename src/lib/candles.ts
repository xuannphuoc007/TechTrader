export type Candle = { o: number; h: number; l: number; c: number }

export const C = (o: number, h: number, l: number, c: number): Candle => ({ o, h, l, c })

const r2 = (x: number) => Math.round(x * 100) / 100

/** Build candles where each open = previous close. spec: [close, upperWick, lowerWick] */
export function walk(start: number, spec: [number, number, number][]): Candle[] {
  let prev = start
  return spec.map(([c, uw, lw]) => {
    const o = prev
    prev = c
    return { o: r2(o), c: r2(c), h: r2(Math.max(o, c) + uw), l: r2(Math.min(o, c) - lw) }
  })
}

function rng(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Deterministic zigzag generator: each leg moves from the previous close to `to` over n candles. */
export function zigzag(start: number, legs: { to: number; n: number }[], opt: { seed?: number; wick?: number; noise?: number } = {}): Candle[] {
  const { seed = 7, wick = 0.5, noise = 0.22 } = opt
  const r = rng(seed)
  const out: Candle[] = []
  let prev = start
  legs.forEach((leg, li) => {
    const from = prev
    const dir = Math.sign(leg.to - from)
    const step = Math.abs(leg.to - from) / leg.n
    for (let j = 1; j <= leg.n; j++) {
      const base = from + ((leg.to - from) * j) / leg.n
      const c = j === leg.n ? leg.to : base + (r() - 0.5) * 2 * noise * step
      const o = prev
      let uw = (0.15 + r() * 0.5) * wick
      let lw = (0.15 + r() * 0.5) * wick
      if (j === leg.n && li < legs.length - 1) {
        if (dir > 0) uw = Math.max(uw, 0.75 * wick + 0.05)
        else lw = Math.max(lw, 0.75 * wick + 0.05)
      }
      if (j === 1 && li > 0) {
        if (dir < 0) uw = 0.02
        else lw = 0.02
      }
      out.push({ o: r2(o), c: r2(c), h: r2(Math.max(o, c) + uw), l: r2(Math.min(o, c) - lw) })
      prev = c
    }
  })
  return out
}

export function aggregate(cs: Candle[], n: number): Candle[] {
  const out: Candle[] = []
  for (let i = 0; i + n <= cs.length; i += n) {
    const g = cs.slice(i, i + n)
    out.push({ o: g[0].o, c: g[g.length - 1].c, h: Math.max(...g.map((x) => x.h)), l: Math.min(...g.map((x) => x.l)) })
  }
  return out
}

export const isValid = (c: Candle) => c.l <= Math.min(c.o, c.c) && c.h >= Math.max(c.o, c.c) && c.h >= c.l

export type Pivot = { i: number; type: 'H' | 'L'; price: number; label: 'HH' | 'LH' | 'HL' | 'LL' | 'H0' | 'L0' }

/**
 * Lesson rule: a swing high is a candle whose high is strictly above the highs of
 * `k` candles on each side (swing low mirrors this). It only counts once the
 * k candles after it exist within the first `upto` candles.
 */
export function pivots(cs: Candle[], k = 2, upto = cs.length): Pivot[] {
  const out: Pivot[] = []
  let lastH: number | null = null
  let lastL: number | null = null
  for (let i = k; i < upto - k; i++) {
    let isH = true
    let isL = true
    for (let j = i - k; j <= i + k; j++) {
      if (j === i) continue
      if (cs[j].h >= cs[i].h) isH = false
      if (cs[j].l <= cs[i].l) isL = false
    }
    if (isH) {
      out.push({ i, type: 'H', price: cs[i].h, label: lastH === null ? 'H0' : cs[i].h > lastH ? 'HH' : 'LH' })
      lastH = cs[i].h
    }
    if (isL) {
      out.push({ i, type: 'L', price: cs[i].l, label: lastL === null ? 'L0' : cs[i].l > lastL ? 'HL' : 'LL' })
      lastL = cs[i].l
    }
  }
  return out
}

/* ---- Pattern conventions used in this lesson ---- */
const range = (c: Candle) => c.h - c.l
const body = (c: Candle) => Math.abs(c.c - c.o)

/** Pin bar (lesson convention): body ≤ 1/3 of range, body sits in the outer third, main wick ≥ 2× body. */
export function pinBar(c: Candle): 'bull' | 'bear' | null {
  const R = range(c)
  if (R <= 0 || body(c) > R / 3) return null
  const lo = Math.min(c.o, c.c)
  const hi = Math.max(c.o, c.c)
  if (lo >= c.l + (2 * R) / 3 && lo - c.l >= 2 * body(c)) return 'bull'
  if (hi <= c.h - (2 * R) / 3 && c.h - hi >= 2 * body(c)) return 'bear'
  return null
}

/** Engulfing (lesson convention): opposite directions, body 2 covers body 1. */
export function engulfing(a: Candle, b: Candle): 'bull' | 'bear' | null {
  if (a.c < a.o && b.c > b.o && b.o <= a.c && b.c >= a.o) return 'bull'
  if (a.c > a.o && b.c < b.o && b.o >= a.c && b.c <= a.o) return 'bear'
  return null
}

/** Doji (lesson convention): |open − close| ≤ 10% of range. */
export const doji = (c: Candle) => range(c) > 0 && body(c) <= 0.1 * range(c)

/** Inside bar: high below the previous high and low above the previous low. */
export const insideBar = (a: Candle, b: Candle) => b.h < a.h && b.l > a.l
