import { type ReactNode, useId } from 'react'
import type { Candle } from '../lib/candles'
import { useSize, useTween } from '../lib/motion'
import { useFmt, useT } from '../lib/i18n'
import { BullHead, BearHead } from './Mascots'

export type Tone = 'up' | 'down' | 'gold' | 'muted' | 'warn' | 'cyan'
export type ChartZone = { lo: number; hi: number; label?: string; glow?: boolean; tone?: 'gold' | 'muted'; grow?: number; icon?: 'bull' | 'bear' }
export type ChartLevel = { price: number; label: string; tone?: Tone; dash?: boolean; op?: number }
export type ChartMark = { i: number; at: 'high' | 'low'; text: string; tone?: Tone; dashed?: boolean; op?: number }
export type ChartHL = { i: number; mode: 'body' | 'range' | 'candle'; tone?: Tone; text?: string }
export type ChartSpan = { from: number; to: number; text: string }
export type ChartIcon = { i: number; price: number; kind: 'bull' | 'bear'; text?: string; dx?: number; op?: number }

type Props = {
  candles: Candle[]
  show?: number
  slots?: number
  xFrom?: number
  xTo?: number
  y0: number
  y1: number
  zones?: ChartZone[]
  levels?: ChartLevel[]
  marks?: ChartMark[]
  hls?: ChartHL[]
  spans?: ChartSpan[]
  dim?: number[]
  badge?: boolean
  title?: ReactNode
  lastTag?: boolean
  tick?: number
  height?: number | string
  label: string
  className?: string
  children?: ReactNode
  future?: boolean
  tween?: boolean
  icons?: ChartIcon[]
  overlay?: (s: { X: (i: number) => number; Y: (v: number) => number; padL: number; padT: number; pw: number; ph: number; w: number; h: number }) => ReactNode
  fade?: number
}

const COL: Record<Tone, string> = {
  up: 'var(--up)', down: 'var(--down)', gold: 'var(--gold)', muted: 'var(--muted)', warn: 'var(--warn)', cyan: 'var(--cyan)',
}

function niceTick(span: number, px: number) {
  const target = span / Math.max(3, px / 46)
  const steps = [0.5, 1, 2, 2.5, 5, 10]
  return steps.find((s) => s >= target) ?? 10
}

export function Chart(p: Props) {
  const t = useT()
  const fmt = useFmt()
  const [ref, { w, h }] = useSize<HTMLDivElement>()
  const n = p.slots ?? p.candles.length
  const show = p.show ?? p.candles.length
  const target = { x0: p.xFrom ?? -0.6, x1: p.xTo ?? n - 0.4, y0: p.y0, y1: p.y1 }
  const tw = useTween(target)
  const d = p.tween === false ? target : tw
  const narrow = w > 0 && w < 520
  const padL = narrow ? 6 : 10, padR = narrow ? 46 : 62, padT = narrow ? 28 : 34, padB = narrow ? 18 : 14
  const pw = Math.max(10, w - padL - padR)
  const ph = Math.max(10, h - padT - padB)
  const X = (i: number) => padL + ((i - d.x0) / (d.x1 - d.x0)) * pw
  const Y = (v: number) => padT + (1 - (v - d.y0) / (d.y1 - d.y0)) * ph
  const slotW = pw / (d.x1 - d.x0)
  const cw = Math.max(3, Math.min(34, slotW * 0.62))
  const step = p.tick ?? niceTick(d.y1 - d.y0, ph)
  const ticks: number[] = []
  for (let v = Math.ceil(d.y0 / step) * step; v <= d.y1 + 1e-9; v += step) ticks.push(Math.round(v * 100) / 100)
  const dimSet = p.dim ? new Set(p.dim) : null
  const last = show >= 1 ? p.candles[Math.floor(show) - 1] : null
  const clipId = 'clip' + useId().replace(/:/g, '')

  return (
    <div ref={ref} className={`chart ${p.className ?? ''}`} style={{ height: p.height ?? '100%' }}>
      {w > 0 && (
        <svg width={w} height={h} role="img" aria-label={p.label}>
          <defs>
            <clipPath id={clipId}><rect x={padL} y={padT - 6} width={pw} height={ph + 12} /></clipPath>
          </defs>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={padL} x2={padL + pw} y1={Y(v)} y2={Y(v)} className="grid" />
              <text x={padL + pw + (narrow ? 5 : 8)} y={Y(v) + 4} className="axis">{fmt(v, 1)}</text>
            </g>
          ))}
          <g clipPath={`url(#${clipId})`}>
            {p.zones?.map((z, k) => (
              <g key={k} className={`zone ${z.glow ? 'glow' : ''} ${z.tone === 'muted' ? 'muted' : ''}`} opacity={Math.min(1, (z.grow ?? 1) * 3)}>
                <rect x={padL} width={pw * (z.grow ?? 1)} y={Y(z.hi)} height={Math.max(1, Y(z.lo) - Y(z.hi))} className="zone-fill" />
                <line x1={padL} x2={padL + pw * (z.grow ?? 1)} y1={Y(z.hi)} y2={Y(z.hi)} className="zone-edge" />
                <line x1={padL} x2={padL + pw * (z.grow ?? 1)} y1={Y(z.lo)} y2={Y(z.lo)} className="zone-edge" />
                {z.icon === 'bull' && <BullHead x={padL + 22} y={(Y(z.hi) + Y(z.lo)) / 2} s={0.62} />}
                {z.icon === 'bear' && <BearHead x={padL + 22} y={(Y(z.hi) + Y(z.lo)) / 2} s={0.62} />}
                {z.label && <text x={padL + (z.icon ? 42 : 8)} y={Y(z.hi) - 6} className="zone-label">{z.label}</text>}
              </g>
            ))}
            {p.spans?.map((s, k) => (
              <g key={k}>
                <rect x={X(s.from - 0.5)} width={X(s.to + 0.5) - X(s.from - 0.5)} y={padT - 4} height={ph + 8} className="span" />
                <text x={X(s.from - 0.5) + 6} y={padT + 12} className="span-label">{s.text}</text>
              </g>
            ))}
            {p.hls?.map((hl, k) => {
              const c = p.candles[hl.i]
              if (!c || hl.i >= show - 0.02) return null
              const top = hl.mode === 'body' ? Math.max(c.o, c.c) : c.h
              const bot = hl.mode === 'body' ? Math.min(c.o, c.c) : c.l
              const padX = hl.mode === 'range' ? cw * 0.75 : cw * 0.32
              const yTop = Y(top) - 4, yBot = Y(bot) + 4
              return (
                <g key={k} className="hl">
                  <rect x={X(hl.i) - cw / 2 - padX} width={cw + padX * 2} y={yTop} height={Math.max(8, yBot - yTop)} rx={5}
                    style={{ stroke: COL[hl.tone ?? 'gold'] }} className={`hl-box ${hl.mode}`} />
                  {hl.text && <text x={X(hl.i)} y={yBot + 17} textAnchor="middle" className="hl-text" style={{ fill: COL[hl.tone ?? 'gold'] }}>{hl.text}</text>}
                </g>
              )
            })}
            {p.candles.map((c0, i) => {
              const f = Math.max(0, Math.min(1, show - i))
              if (f <= 0) return null
              // a partially revealed candle "grows" out of its open price
              const cc = c0.o + (c0.c - c0.o) * f
              const c = f >= 1 ? c0 : { o: c0.o, c: cc, h: Math.max(c0.o, cc) + (c0.h - Math.max(c0.o, c0.c)) * f, l: Math.min(c0.o, cc) - (Math.min(c0.o, c0.c) - c0.l) * f }
              const up = c0.c >= c0.o
              const x = X(i)
              const top = Math.max(c.o, c.c), bot = Math.min(c.o, c.c)
              const yb = Y(top)
              const bh = Math.max(1.5, Y(bot) - yb)
              const op = Math.min(1, f * 2.5) * (dimSet && !dimSet.has(i) ? 0.28 : 1) * (p.fade ?? 1)
              return (
                <g key={i} className={`candle ${up ? 'up' : 'down'}`} style={{ opacity: op }} aria-hidden>
                  {c.h > top && <line x1={x} x2={x} y1={Y(c.h)} y2={yb} className="wick" />}
                  {c.l < bot && <line x1={x} x2={x} y1={yb + bh} y2={Y(c.l)} className="wick" />}
                  <rect x={x - cw / 2} y={yb} width={cw} height={bh} rx={Math.min(2, cw / 6)} className="body" />
                </g>
              )
            })}
            {p.marks?.map((m, k) => {
              const c = p.candles[m.i]
              if (!c || m.i >= show - 0.02 || m.op === 0) return null
              const v = m.at === 'high' ? c.h : c.l
              const y = Y(v) + (m.at === 'high' ? -14 : 14)
              const col = COL[m.tone ?? 'gold']
              const tw = m.text.length * 7.6 + 14
              return (
                <g key={k} className="mark" opacity={m.op ?? 1}>
                  <circle cx={X(m.i)} cy={Y(v)} r={m.text ? 3.4 : 5} style={{ fill: col }} />
                  {m.text && <><rect x={X(m.i) - tw / 2} y={y - 10} width={tw} height={20} rx={10}
                    className={`mark-pill ${m.dashed ? 'dashed' : ''}`} style={{ stroke: col }} />
                  <text x={X(m.i)} y={y + 4.5} textAnchor="middle" className="mark-text" style={{ fill: col }}>{m.text}</text></>}
                </g>
              )
            })}
          </g>
          {p.icons?.map((ic, k) => {
            if (ic.i >= show - 0.02 || ic.op === 0) return null
            const x = X(ic.i) + (ic.dx ?? 34), y = Y(ic.price)
            const tw2 = (ic.text?.length ?? 0) * 7.2 + 12
            const left = x + 18 + tw2 > padL + pw
            const px = left ? x - 18 - tw2 : x + 18
            return (
              <g key={'ic' + k} opacity={ic.op ?? 1}>
                {ic.kind === 'bull' ? <BullHead x={x} y={y} s={0.8} /> : <BearHead x={x} y={y} s={0.8} />}
                {ic.text && <>
                  <rect x={px} y={y - 10} width={tw2} height={20} rx={10} className="mark-pill" style={{ stroke: ic.kind === 'bull' ? 'var(--up)' : 'var(--down)' }} />
                  <text x={px + 6} y={y + 4.5} className="mark-text" style={{ fill: ic.kind === 'bull' ? 'var(--up)' : 'var(--down)' }}>{ic.text}</text>
                </>}
              </g>
            )
          })}
          {p.levels?.map((l, k) => {
            const col = COL[l.tone ?? 'gold']
            const y = Y(l.price)
            const tw = l.label.length * 7.2 + 14
            return (
              <g key={k} className="level" opacity={l.op ?? 1}>
                <line x1={padL} x2={padL + pw * Math.min(1, (l.op ?? 1) * 1.5)} y1={y} y2={y} style={{ stroke: col }} strokeDasharray={l.dash === false ? undefined : '6 5'} />
                <rect x={padL + pw - tw - 6} y={y - 21} width={tw} height={18} rx={4} className="level-pill" style={{ stroke: col }} />
                <text x={padL + pw - tw / 2 - 6} y={y - 8} textAnchor="middle" className="level-text" style={{ fill: col }}>{l.label}</text>
                <rect x={padL + pw + 2} y={y - 9} width={padR - 4} height={18} rx={3} style={{ fill: col }} />
                <text x={padL + pw + 8} y={y + 4} className="axis tag">{fmt(l.price, 2)}</text>
              </g>
            )
          })}
          {p.zones?.map((z, k) => (
            <g key={'zt' + k} className="zone-tags">
              {[z.hi, z.lo].map((v) => (
                <g key={v}>
                  <rect x={padL + pw + 2} y={Y(v) - 9} width={padR - 4} height={18} rx={3} className="zone-tag" />
                  <text x={padL + pw + 8} y={Y(v) + 4} className="axis zone-tag-text">{fmt(v, 1)}</text>
                </g>
              ))}
            </g>
          ))}
          {p.lastTag && last && (
            <g>
              <rect x={padL + pw + 2} y={Y(last.c) - 9} width={padR - 4} height={18} rx={3} style={{ fill: last.c >= last.o ? 'var(--up)' : 'var(--down)' }} />
              <text x={padL + pw + 8} y={Y(last.c) + 4} className="axis tag">{fmt(last.c, 2)}</text>
            </g>
          )}
          {p.overlay?.({ X, Y, padL, padT, pw, ph, w, h })}
          {p.title && <text x={padL + 2} y={20} className="chart-title">{p.title}</text>}
          {p.badge !== false && (
            <text x={padL + pw} y={narrow || (p.title && w < 560) ? h - 3 : 20} textAnchor="end" className="badge">{t({ vi: 'Dữ liệu giả lập', en: 'Simulated data' })}</text>
          )}
          {p.future && show < n && Number.isInteger(show) && (
            <g>
              <rect x={X(show - 0.5)} y={padT - 4} width={Math.max(0, padL + pw - X(show - 0.5))} height={ph + 8} className="future" />
              <text x={(X(show - 0.5) + padL + pw) / 2} y={padT + ph / 2} textAnchor="middle" className="future-text">
                {t({ vi: 'Tương lai — chưa hiện', en: 'Future — hidden' })}
              </text>
            </g>
          )}
        </svg>
      )}
      {p.children}
    </div>
  )
}

/** Small legend making bull/bear readable without relying on colour. */
export function CandleLegend() {
  const t = useT()
  return (
    <div className="legend" aria-hidden>
      <span><i className="sw up" /> {t({ vi: 'Nến tăng ▲ (phe bò thắng phiên): thân xanh', en: 'Up candle ▲ (bulls won the session): teal body' })}</span>
      <span><i className="sw down" /> {t({ vi: 'Nến giảm ▼ (phe gấu thắng phiên): thân đỏ', en: 'Down candle ▼ (bears won the session): coral body' })}</span>
    </div>
  )
}
