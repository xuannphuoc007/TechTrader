import { useT, type TS } from '../lib/i18n'
import { pivots, type Candle } from '../lib/candles'
import { Chart, type ChartHL, type ChartMark, type ChartZone } from './Chart'
import { Fighter, Bubble, BullHead, BearHead } from './Mascots'

type Z = { lo: number; hi: number }
type Msg = { who: 'bull' | 'bear'; s: TS }

/** Who is winning on the current candle, and what they'd say — derived from price, swings and zones. */
export function narrate(cs: Candle[], idx: number, upto: number, zones?: { sup?: Z; res?: Z }): Msg {
  const c = cs[idx]
  const pv = pivots(cs, 2, upto).filter((p) => p.i < idx)
  const lastH = [...pv].reverse().find((p) => p.type === 'H')
  const lastL = [...pv].reverse().find((p) => p.type === 'L')
  const rising = c.c >= c.o
  const { sup, res } = zones ?? {}
  if (sup && c.c < sup.lo) return { who: 'bear', s: { vi: `Gấu phá thủng sàn: nến đóng dưới ${sup.lo}!`, en: `Bears break the floor: close below ${sup.lo}!` } }
  if (res && c.c > res.hi) return { who: 'bull', s: { vi: `Bò phá thủng trần: nến đóng trên ${res.hi}!`, en: `Bulls break the ceiling: close above ${res.hi}!` } }
  if (res && c.h > res.hi && c.c < res.hi) return { who: 'bear', s: { vi: `Bò vừa quét lên trên trần ${res.hi}… nhưng gấu đánh bật lại, nến đóng về trong vùng!`, en: `Bulls swept above the ${res.hi} ceiling… but bears knocked them back inside!` } }
  if (sup && c.l < sup.lo && c.c > sup.lo) return { who: 'bull', s: { vi: `Gấu quét xuống dưới sàn ${sup.lo}… nhưng bò kéo lên lại!`, en: `Bears swept below the ${sup.lo} floor… but bulls pulled it back!` } }
  if (res && c.h >= res.lo && !rising) return { who: 'bear', s: { vi: 'Gấu giữ trần — chặn bò lại!', en: 'Bears hold the ceiling!' } }
  if (sup && c.l <= sup.hi && rising) return { who: 'bull', s: { vi: 'Bò giữ sàn — đỡ giá lên!', en: 'Bulls hold the floor!' } }
  if (rising) {
    if (lastH && c.h > lastH.price) return { who: 'bull', s: { vi: 'Bò vượt đỉnh cũ!', en: 'Bulls break the old high!' } }
    if (lastH) return { who: 'bull', s: { vi: 'Bò hồi lên… nhưng chưa vượt đỉnh cũ', en: 'Bulls bounce… but not above the old high' } }
    return { who: 'bull', s: { vi: 'Bò tấn công!', en: 'Bulls attack!' } }
  }
  if (lastL && c.l < lastL.price) return { who: 'bear', s: { vi: 'Gấu phá đáy cũ!', en: 'Bears break the old low!' } }
  if (lastL) return { who: 'bear', s: { vi: 'Gấu phản công… nhưng chưa phá đáy cũ', en: 'Bears hit back… but not below the old low' } }
  return { who: 'bear', s: { vi: 'Gấu phản công!', en: 'Bears hit back!' } }
}

export function score(cs: Candle[], upto: number) {
  let bull = 0, bear = 0
  for (const p of pivots(cs, 2, upto)) {
    if (p.label === 'HH' || p.label === 'HL') bull++
    if (p.label === 'LH' || p.label === 'LL') bear++
  }
  return { bull, bear }
}

/**
 * A chart where the bull and the bear follow the price as it is drawn by scrolling.
 * The side moving price wins the moment (leans in, glows, speaks); the other slumps.
 */
export function BattleChart({ cs, show, y0, y1, zones, marks, title, label, fade = 1, hud = true, hls, zoneLabels, hideZones, glow }: {
  cs: Candle[]; show: number; y0: number; y1: number; zones?: { sup?: Z; res?: Z }
  marks: ChartMark[]; title?: string; label: string; fade?: number; hud?: boolean
  hls?: ChartHL[]; zoneLabels?: { sup: string; res: string }; hideZones?: boolean; glow?: { sup?: boolean; res?: boolean }
}) {
  const t = useT()
  const cz: ChartZone[] = []
  if (zones?.res && !hideZones) cz.push({ ...zones.res, icon: 'bear', glow: glow?.res, label: zoneLabels?.res ?? t({ vi: `Trần ${zones.res.lo}–${zones.res.hi} · gấu canh`, en: `Ceiling ${zones.res.lo}–${zones.res.hi} · bears guard` }) })
  if (zones?.sup && !hideZones) cz.push({ ...zones.sup, icon: 'bull', glow: glow?.sup, label: zoneLabels?.sup ?? t({ vi: `Sàn ${zones.sup.lo}–${zones.sup.hi} · bò canh`, en: `Floor ${zones.sup.lo}–${zones.sup.hi} · bulls guard` }) })
  const upto = Math.floor(show + 0.001)
  const idx = Math.max(0, Math.min(cs.length - 1, Math.ceil(show - 0.001) - 1))
  const f = show - Math.floor(show)
  const cur = cs[idx]
  const price = f > 0.001 && idx === Math.floor(show) ? cur.o + (cur.c - cur.o) * f : cur.c
  const msg = narrate(cs, idx, upto, zones)
  const sc0 = score(cs, upto)
  return (
    <Chart label={label} candles={cs} show={show} slots={cs.length + 4} tween={false} y0={y0} y1={y1} zones={cz} marks={marks} title={title} fade={fade} hls={hls}
      overlay={({ X, Y, padL, padT, pw, ph, w }) => {
        const sc = w < 520 ? 0.72 : 1.18
        const fx = Math.min(X(idx) + 62 * sc, padL + pw - 44 * sc)
        const clampY = (y: number) => Math.max(padT + 50 * sc, Math.min(padT + ph - 50 * sc, y))
        const bullY = clampY(Y(price) + 72 * sc)
        const bearY = clampY(Y(price) - 76 * sc)
        const win = msg.who
        const wy = win === 'bull' ? bullY : bearY
        const lead = controlLabel(sc0)
        return (
          <g opacity={fade}>
            <line x1={X(idx)} x2={fx} y1={Y(price)} y2={Y(price)} className="price-line" />
            <Fighter kind="bear" x={fx + 6 * sc} y={bearY} s={sc} pose={win === 'bear' ? 'push' : 'tired'} />
            <Fighter kind="bull" x={fx - 6 * sc} y={bullY} s={sc} pose={win === 'bull' ? 'push' : 'tired'} />
            <Bubble x={fx - 34 * sc} y={wy - 20 * sc} text={t(msg.s)} tone={win} side="left" maxW={w < 520 ? 170 : 250} />
            {hud && (
              <g transform={`translate(${padL + 6},${w < 560 ? padT + ph - 50 : padT + 2})`}>
                <rect width={w < 520 ? 150 : 196} height={46} rx={10} className="hud" />
                <BullHead x={18} y={16} s={0.55} />
                <text x={32} y={21} className="hud-text" style={{ fill: 'var(--up)' }}>{sc0.bull}</text>
                <text x={50} y={21} className="hud-text">–</text>
                <text x={62} y={21} className="hud-text" style={{ fill: 'var(--down)' }}>{sc0.bear}</text>
                <BearHead x={86} y={16} s={0.55} />
                <text x={10} y={39} className="hud-text small-hud">{t(lead)}</text>
              </g>
            )}
          </g>
        )
      }} />
  )
}

function controlLabel(s: { bull: number; bear: number }): TS {
  if (s.bull === 0 && s.bear === 0) return { vi: 'Chưa có hiệp nào', en: 'No rounds yet' }
  if (s.bull >= s.bear + 2) return { vi: 'Bò đang kiểm soát', en: 'Bulls in control' }
  if (s.bear >= s.bull + 2) return { vi: 'Gấu đang kiểm soát', en: 'Bears in control' }
  return { vi: 'Hai bên ngang sức', en: 'Evenly matched' }
}
