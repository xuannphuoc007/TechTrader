import { useEffect, useRef, useState } from 'react'
import type { Candle } from '../lib/candles'
import { useReducedMotion, useSize, useTween } from '../lib/motion'
import { useSettings } from '../lib/settings'
import { useFmt, useT } from '../lib/i18n'
import { createCandleScene, mapping, type CandleScene, type Part } from '../three/candleScene'

export type OhlcFocus = 'none' | 'O' | 'H' | 'L' | 'C' | 'parts' | 'color'
const ORDER: OhlcFocus[] = ['O', 'H', 'L', 'C']

/** Close-up of one candle. 3D (orthographic, rotated only around the vertical axis so heights stay exact) or 2D fallback. */
export function OhlcStage({ candle, focus, view }: { candle: Candle; focus: OhlcFocus; view: { camY: number; zoom: number } }) {
  const t = useT()
  const fmt = useFmt()
  const { use3d, markSlow } = useSettings()
  const reduce = useReducedMotion()
  const [ref, { w, h }] = useSize<HTMLDivElement>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<CandleScene | null>(null)
  const [ready, setReady] = useState(false)
  const v = useTween(view, 700)
  const sway = focus === 'none' && !reduce
  const live = useRef({ v, w, h, sway })
  live.current = { v, w, h, sway }

  useEffect(() => {
    if (!use3d || !canvas.current) return
    let dead = false
    createCandleScene(canvas.current).then((s) => {
      if (dead) { s.dispose(); return }
      scene.current = s
      setReady(true)
    }).catch(() => markSlow())
    return () => { dead = true; scene.current?.dispose(); scene.current = null; setReady(false) }
  }, [use3d, markSlow])

  const hl: Part[] | null = focus === 'O' || focus === 'C' ? ['body'] : focus === 'H' ? ['upper'] : focus === 'L' ? ['lower'] : focus === 'parts' ? ['body', 'upper', 'lower'] : null
  useEffect(() => {
    const s = scene.current
    if (!s) return
    s.setCandle(candle)
    s.setHighlight(hl)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, candle, focus])

  // Render loop: continuous only while swaying, otherwise on change.
  useEffect(() => {
    const s = scene.current
    if (!s) return
    let raf = 0
    let frames = 0
    let t0 = performance.now()
    const loop = (now: number) => {
      const L = live.current
      const rot = 0.55 + (L.sway ? Math.sin(now / 1400) * 0.32 : 0)
      s.render({ ...L.v, rot }, L.w, L.h)
      frames++
      if (frames === 45) { if ((now - t0) / 45 > 55) markSlow(); t0 = now }
      if (L.sway) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [ready, sway, v, w, h, candle, focus, markSlow])

  const m = mapping(v, w, h)
  const up = candle.c >= candle.o
  const col = up ? 'var(--up)' : 'var(--down)'
  const cx = m.x(0)
  const bw = 2.2 * m.s
  const labelX = Math.min(w - 56 - 160, cx + bw * 0.9 + 26)
  const pw = Math.max(150, Math.min(196, w - 56 - labelX))
  const cur = ORDER.indexOf(focus as never)
  const shown = (k: OhlcFocus) => focus === 'color' || (cur >= 0 && ORDER.indexOf(k) <= cur)
  const name: Record<string, { vi: string; en: string }> = {
    O: { vi: 'Mở cửa', en: 'Open' }, H: { vi: 'Cao nhất', en: 'High' }, L: { vi: 'Thấp nhất', en: 'Low' }, C: { vi: 'Đóng cửa', en: 'Close' },
  }
  const val: Record<string, number> = { O: candle.o, H: candle.h, L: candle.l, C: candle.c }
  const ticks: number[] = []
  for (let p = 90; p <= 114; p++) ticks.push(p)
  const top = Math.max(candle.o, candle.c), bot = Math.min(candle.o, candle.c)

  return (
    <div ref={ref} className="ohlc">
      {use3d && <canvas ref={canvas} className="ohlc-canvas" aria-hidden />}
      {w > 0 && (
        <svg width={w} height={h} className="ohlc-svg" role="img"
          aria-label={t({ vi: `Cây nến: mở ${candle.o}, cao ${candle.h}, thấp ${candle.l}, đóng ${candle.c}`, en: `Candle: open ${candle.o}, high ${candle.h}, low ${candle.l}, close ${candle.c}` })}>
          {ticks.map((p) => {
            const y = m.y(p)
            if (y < 30 || y > h - 10) return null
            const major = p % 2 === 0
            return (
              <g key={p}>
                <line x1={12} x2={w - 56} y1={y} y2={y} className={major ? 'grid' : 'grid minor'} />
                {major && <text x={w - 48} y={y + 4} className="axis">{fmt(p)}</text>}
              </g>
            )
          })}
          {!use3d && (
            <g aria-hidden>
              <line x1={cx} x2={cx} y1={m.y(candle.h)} y2={m.y(top)} stroke={col} strokeWidth={Math.max(3, 0.22 * m.s)} opacity={hl && !hl.includes('upper') ? 0.25 : 1} />
              <line x1={cx} x2={cx} y1={m.y(bot)} y2={m.y(candle.l)} stroke={col} strokeWidth={Math.max(3, 0.22 * m.s)} opacity={hl && !hl.includes('lower') ? 0.25 : 1} />
              <rect x={cx - bw / 2} width={bw} y={m.y(top)} height={m.y(bot) - m.y(top)} rx={4}
                fill={up ? 'rgba(46,211,183,.22)' : 'var(--down)'} stroke={col} strokeWidth={3} opacity={hl && !hl.includes('body') ? 0.25 : 1} />
            </g>
          )}
          {use3d && !ready && <text x={cx} y={h / 2} textAnchor="middle" className="axis">…</text>}
          {(['O', 'H', 'L', 'C'] as const).map((k) => {
            if (!shown(k)) return null
            const y = m.y(val[k])
            const active = focus === k || focus === 'parts' || focus === 'color'
            return (
              <g key={k} className={`ohlc-label ${focus === k ? 'on' : ''}`} opacity={active || focus === k ? 1 : 0.5}>
                <line x1={cx - bw / 2 - 18} x2={labelX - 6} y1={y} y2={y} className="ohlc-lead" />
                <rect x={labelX} y={y - 17} width={pw} height={34} rx={8} className="ohlc-pill" />
                <text x={labelX + 14} y={y + 6} className="ohlc-k">{k}</text>
                <text x={labelX + 40} y={y + 6} className="ohlc-name">{t(name[k])}</text>
                <text x={labelX + pw - 14} y={y + 6} textAnchor="end" className="ohlc-v">{fmt(val[k])}</text>
              </g>
            )
          })}
          {focus === 'parts' && (
            <g className="brackets">
              {[
                { a: top, b: candle.h, txt: t({ vi: `Râu trên ${fmt(top)}→${fmt(candle.h)}`, en: `Upper wick ${fmt(top)}→${fmt(candle.h)}` }) },
                { a: bot, b: top, txt: t({ vi: `Thân ${fmt(bot)}→${fmt(top)}`, en: `Body ${fmt(bot)}→${fmt(top)}` }) },
                { a: candle.l, b: bot, txt: t({ vi: `Râu dưới ${fmt(candle.l)}→${fmt(bot)}`, en: `Lower wick ${fmt(candle.l)}→${fmt(bot)}` }) },
              ].map((b, i) => {
                const x = cx + bw / 2 + 22
                const y1 = m.y(b.b) + 3, y2 = m.y(b.a) - 3
                return (
                  <g key={i}>
                    <path d={`M${x - 8},${y1} H${x} V${y2} H${x - 8}`} className="bracket" />
                    <text x={x + 12} y={(y1 + y2) / 2 + 5} className="bracket-text">{b.txt}</text>
                  </g>
                )
              })}
            </g>
          )}
          {focus === 'color' && (
            <g>
              <rect x={14} y={14} width={Math.min(w - 80, 330)} height={40} rx={10} className="rule-pill" style={{ stroke: col }} />
              <text x={30} y={40} className="rule-text" style={{ fill: col }}>
                {up ? t({ vi: `▲ Nến tăng: C ${fmt(candle.c)} > O ${fmt(candle.o)}`, en: `▲ Up candle: C ${fmt(candle.c)} > O ${fmt(candle.o)}` })
                  : t({ vi: `▼ Nến giảm: C ${fmt(candle.c)} < O ${fmt(candle.o)}`, en: `▼ Down candle: C ${fmt(candle.c)} < O ${fmt(candle.o)}` })}
              </text>
            </g>
          )}
          <text x={14} y={h - 14} className="badge left">{t({ vi: 'Khung 1 giờ · ví dụ minh hoạ', en: '1-hour candle · illustration' })}{use3d ? '' : ' · 2D'}</text>
        </svg>
      )}
    </div>
  )
}
