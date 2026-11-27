// Helpers for scroll-scrubbed scenes. `pos` = step index + progress through that step (continuous).
// Transition into step i happens over the last W of step i−1; the in-step build happens over the rest.
export const W = 0.3
export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x))
export const smooth = (t: number) => t * t * (3 - 2 * t)
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/** 0 → 1 as we enter step i (finishes exactly when the step's card becomes active). */
export const into = (pos: number, i: number) => smooth(clamp((pos - (i - W)) / W))
/** 0 → 1 while scrolling through step i (before the transition to the next step starts). */
export const build = (pos: number, i: number) => clamp((pos - i) / (1 - W))
/** Interpolate a numeric record across steps: states[i] is reached when entering step i. */
export function blend<K extends string>(pos: number, states: Record<K, number>[]): Record<K, number> {
  const out = { ...states[0] }
  for (let i = 1; i < states.length; i++) {
    const t = into(pos, i)
    if (t <= 0) break
    for (const k in out) out[k] += (states[i][k] - states[i - 1][k]) * t
  }
  return out
}
/** Staggered appearance of n items across [a, b] of progress p; returns opacity for item k. */
export const stagger = (p: number, k: number, n: number, a = 0, b = 1) => {
  const span = (b - a) / Math.max(1, n)
  return smooth(clamp((p - a - k * span) / (span * 1.6)))
}
