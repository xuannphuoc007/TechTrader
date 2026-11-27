// Bull (buyers) and bear (sellers) characters, from the artwork supplied for the lesson.
import bullUrl from '../assets/bull.png'
import bearUrl from '../assets/bear.png'
import bullHeadUrl from '../assets/bull-head.png'
import bearHeadUrl from '../assets/bear-head.png'

const HEAD = 38 // base head size in px at s = 1
const BODY = 104 // base body height in px at s = 1
const RATIO = { bull: 230 / 301, bear: 228 / 318, bullHead: 114 / 124, bearHead: 106 / 123 }

export function BullHead({ x = 0, y = 0, s = 1, glow = false }: { x?: number; y?: number; s?: number; glow?: boolean }) {
  const h = HEAD * s, w = h * RATIO.bullHead
  return <image href={bullHeadUrl} x={x - w / 2} y={y - h / 2} width={w} height={h} className={glow ? 'mascot glow-up' : 'mascot'} />
}

export function BearHead({ x = 0, y = 0, s = 1, glow = false }: { x?: number; y?: number; s?: number; glow?: boolean }) {
  const h = HEAD * s, w = h * RATIO.bearHead
  return <image href={bearHeadUrl} x={x - w / 2} y={y - h / 2} width={w} height={h} className={glow ? 'mascot glow-down' : 'mascot'} />
}

export type Pose = 'idle' | 'push' | 'win' | 'tired'

/**
 * A full-body fighter. Bull pushes upward, bear presses downward.
 * Poses are simple transforms of the same artwork: lean in, jump, or slump.
 */
export function Fighter({ kind, x, y, s = 1, pose = 'idle', op = 1 }: { kind: 'bull' | 'bear'; x: number; y: number; s?: number; pose?: Pose; op?: number }) {
  const h = BODY * s
  const w = h * (kind === 'bull' ? RATIO.bull : RATIO.bear)
  const dir = kind === 'bull' ? -1 : 1 // bull pushes up (negative y), bear pushes down
  const t = {
    idle: { dy: 0, rot: 0, sc: 1 },
    push: { dy: dir * 10 * s, rot: kind === 'bull' ? -7 : 7, sc: 1.1 },
    win: { dy: -16 * s, rot: kind === 'bull' ? -4 : 4, sc: 1.16 },
    tired: { dy: -dir * 6 * s, rot: kind === 'bull' ? 9 : -9, sc: 0.86 },
  }[pose]
  const cls = `fighter ${pose === 'tired' ? 'tired' : ''} ${pose === 'push' || pose === 'win' ? (kind === 'bull' ? 'glow-up' : 'glow-down') : ''}`
  return (
    <g style={{ transform: `translate(${x}px,${y + t.dy}px) rotate(${t.rot}deg) scale(${t.sc})` }} opacity={op} className={cls}>
      <ellipse cy={h / 2 - 2} rx={w * 0.38} ry={5} className="fighter-shadow" />
      <image href={kind === 'bull' ? bullUrl : bearUrl} x={-w / 2} y={-h / 2} width={w} height={h} />
    </g>
  )
}

/** Backwards-compatible wrappers used by earlier scenes. */
export function Bull({ x, y, s = 1, glow = false, op = 1 }: { x: number; y: number; s?: number; glow?: boolean; op?: number }) {
  return <Fighter kind="bull" x={x} y={y} s={s} pose={glow ? 'push' : op < 1 ? 'tired' : 'idle'} />
}
export function Bear({ x, y, s = 1, glow = false, op = 1 }: { x: number; y: number; s?: number; glow?: boolean; op?: number }) {
  return <Fighter kind="bear" x={x} y={y} s={s} pose={glow ? 'push' : op < 1 ? 'tired' : 'idle'} />
}

/** Speech bubble with a small tail pointing at (x, y). */
export function Bubble({ x, y, text, tone, side = 'right', maxW = 260 }: { x: number; y: number; text: string; tone: 'bull' | 'bear'; side?: 'left' | 'right'; maxW?: number }) {
  const chars = Math.max(8, Math.floor((maxW - 24) / 8.2))
  const words = text.split(' ')
  const lines: string[] = []
  let cur = ''
  for (const wd of words) {
    if ((cur + ' ' + wd).trim().length > chars) { lines.push(cur.trim()); cur = wd } else cur += ' ' + wd
  }
  if (cur.trim()) lines.push(cur.trim())
  const bw = Math.min(maxW + 10, Math.max(...lines.map((l) => l.length)) * 8.2 + 24)
  const bh = lines.length * 18 + 14
  const bx = Math.max(4, side === 'right' ? x + 14 : x - 14 - bw)
  const by = y - bh / 2
  const col = tone === 'bull' ? 'var(--up)' : 'var(--down)'
  const tailOk = side === 'right' || bx + bw <= x - 4
  const tail = !tailOk ? '' : side === 'right' ? `M${x},${y} L${bx + 2},${y - 6} L${bx + 2},${y + 6} Z` : `M${x},${y} L${bx + bw - 2},${y - 6} L${bx + bw - 2},${y + 6} Z`
  return (
    <g className="bubble">
      {tail && <path d={tail} fill="#141920" stroke={col} strokeWidth={1.5} />}
      <rect x={bx} y={by} width={bw} height={bh} rx={10} fill="#141920" stroke={col} strokeWidth={1.5} />
      {lines.map((l, i) => <text key={i} x={bx + 12} y={by + 21 + i * 18} className="bubble-text" style={{ fill: col }}>{l}</text>)}
    </g>
  )
}
