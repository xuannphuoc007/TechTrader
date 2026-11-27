import { useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { OhlcStage, type OhlcFocus } from '../components/OhlcStage'
import { Block, ChapterHead, Quiz, Seg } from '../components/ui'
import { CandleLegend } from '../components/Chart'
import { usePlayer, PlayerControls, formAt } from '../components/Player'
import { useSize } from '../lib/motion'
import * as D from '../data/series'

const FOCUS: { f: OhlcFocus; camY: number; zoom: number }[] = [
  { f: 'none', camY: 0, zoom: 1 },
  { f: 'O', camY: -1, zoom: 1.25 },
  { f: 'H', camY: 2.6, zoom: 1.35 },
  { f: 'L', camY: -2.6, zoom: 1.35 },
  { f: 'C', camY: 1, zoom: 1.25 },
  { f: 'parts', camY: 0, zoom: 1 },
  { f: 'color', camY: 0, zoom: 1 },
]

export function Ch1() {
  const t = useT()
  const fmt = useFmt()
  const [kind, setKind] = useState<'bull' | 'bear'>('bull')
  const c = kind === 'bull' ? D.OHLC_BULL : D.OHLC_BEAR
  const toggle = (
    <Seg label={t({ vi: 'Loại nến', en: 'Candle type' })} value={kind} onChange={setKind}
      opts={[{ v: 'bull', l: { vi: '▲ Nến tăng', en: '▲ Up candle' } }, { v: 'bear', l: { vi: '▼ Nến giảm', en: '▼ Down candle' } }]} />
  )
  const steps = [
    { cap: { vi: 'Một cây nến', en: 'One candle' }, body: <>
      <h3>{t({ vi: 'Một cây nến kể được những gì?', en: 'What can one candle tell you?' })}</h3>
      <p>{t({ vi: 'Mỗi cây nến tóm tắt giá trong một khoảng thời gian — ở đây là 1 giờ. Nó ghi lại đúng bốn con số, viết tắt là OHLC.', en: 'Each candle summarises price over one period — here, 1 hour. It records exactly four numbers, abbreviated OHLC.' })}</p>
      <CandleLegend />
    </> },
    { cap: { vi: 'O — giá mở cửa', en: 'O — open' }, body: <>
      <h3>O — {t({ vi: 'Mở cửa (Open)', en: 'Open' })}: {fmt(c.o)}</h3>
      <p>{t({ vi: 'Giá giao dịch đầu tiên khi khoảng thời gian bắt đầu.', en: 'The first traded price when the period starts.' })}</p>
    </> },
    { cap: { vi: 'H — giá cao nhất', en: 'H — high' }, body: <>
      <h3>H — {t({ vi: 'Cao nhất (High)', en: 'High' })}: {fmt(c.h)}</h3>
      <p>{t({ vi: 'Mức giá cao nhất đã giao dịch trong khoảng thời gian đó — đầu trên của râu nến.', en: 'The highest price traded during the period — the top of the wick.' })}</p>
    </> },
    { cap: { vi: 'L — giá thấp nhất', en: 'L — low' }, body: <>
      <h3>L — {t({ vi: 'Thấp nhất (Low)', en: 'Low' })}: {fmt(c.l)}</h3>
      <p>{t({ vi: 'Mức giá thấp nhất đã giao dịch — đầu dưới của râu nến.', en: 'The lowest price traded — the bottom of the wick.' })}</p>
    </> },
    { cap: { vi: 'C — giá đóng cửa', en: 'C — close' }, body: <>
      <h3>C — {t({ vi: 'Đóng cửa (Close)', en: 'Close' })}: {fmt(c.c)}</h3>
      <p>{t({ vi: 'Giá giao dịch cuối cùng khi khoảng thời gian kết thúc. Trước khi nến đóng, con số này còn thay đổi.', en: 'The last traded price when the period ends. Until the candle closes, this number keeps changing.' })}</p>
    </> },
    { cap: { vi: 'Thân và râu', en: 'Body and wicks' }, body: <>
      <h3>{t({ vi: 'Thân và râu', en: 'Body and wicks' })}</h3>
      <ul className="facts">
        <li>{t({ vi: `Thân nến chạy từ ${fmt(Math.min(c.o, c.c))} đến ${fmt(Math.max(c.o, c.c))} — giữa giá mở và giá đóng.`, en: `The body runs from ${fmt(Math.min(c.o, c.c))} to ${fmt(Math.max(c.o, c.c))} — between open and close.` })}</li>
        <li>{t({ vi: `Râu trên chạy từ ${fmt(Math.max(c.o, c.c))} đến ${fmt(c.h)}.`, en: `The upper wick runs from ${fmt(Math.max(c.o, c.c))} to ${fmt(c.h)}.` })}</li>
        <li>{t({ vi: `Râu dưới chạy từ ${fmt(c.l)} đến ${fmt(Math.min(c.o, c.c))}.`, en: `The lower wick runs from ${fmt(c.l)} to ${fmt(Math.min(c.o, c.c))}.` })}</li>
      </ul>
    </> },
    { cap: { vi: 'Màu nến và râu nến', en: 'Colour and wicks' }, body: <>
      <h3>{t({ vi: 'Màu nến nói gì, râu nến nói gì', en: 'What colour says, what wicks say' })}</h3>
      <p>{kind === 'bull'
        ? t({ vi: 'Đây là nến tăng vì giá đóng cửa (105) cao hơn giá mở cửa (100).', en: 'This is an up candle because the close (105) is above the open (100).' })
        : t({ vi: 'Đây là nến giảm vì giá đóng cửa (100) thấp hơn giá mở cửa (105).', en: 'This is a down candle because the close (100) is below the open (105).' })}</p>
      <p>{t({ vi: 'Màu nến chỉ cho biết quan hệ giữa giá mở và giá đóng. Râu nến cho biết giá đã đi xa đến đâu so với thân trong khoảng thời gian đó. Nến đỏ cũng có thể có râu dưới dài.', en: 'Colour only tells you how close relates to open. Wicks tell you how far price travelled beyond the body during the period. A red candle can have a long lower wick too.' })}</p>
      <div className="row">{toggle}</div>
    </> },
  ]
  return (
    <section id="ch1" data-chapter="ch1" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 1', en: 'Chapter 1' })} title={{ vi: 'Một cây nến kể được những gì?', en: 'What can one candle tell you?' }}
        lead={{ vi: 'Ví dụ: O = 100, H = 108, L = 96, C = 105.', en: 'Example: O = 100, H = 108, L = 96, C = 105.' }} />
      <Scrolly label={t({ vi: 'Cây nến OHLC', en: 'OHLC candle' })} steps={steps} tools={() => toggle}
        stage={(s) => <OhlcStage candle={c} focus={FOCUS[s].f} view={{ camY: FOCUS[s].camY, zoom: FOCUS[s].zoom }} />} />
      <TwoPaths />
      <Block>
        <Quiz q={{ vi: 'Với O = 100, L = 96 và C = 105, đáy của cây nến nằm ở đâu?', en: 'With O = 100, L = 96 and C = 105, where is the bottom of the candle?' }}
          opts={[
            { text: { vi: '96', en: '96' }, ok: true, fb: { vi: 'Đáy của cây nến là giá thấp nhất L = 96 — đầu dưới của râu dưới.', en: 'The bottom of the candle is the low, L = 96 — the end of the lower wick.' } },
            { text: { vi: '100', en: '100' }, fb: { vi: '100 là giá mở cửa — đáy của thân nến, chưa phải đáy của cả cây nến. Râu dưới còn kéo xuống 96.', en: '100 is the open — the bottom of the body, not of the whole candle. The lower wick reaches 96.' } },
            { text: { vi: '105', en: '105' }, fb: { vi: '105 là giá đóng cửa, nằm ở đầu trên của thân nến tăng.', en: '105 is the close, at the top of this up candle’s body.' } },
            { text: { vi: 'Chưa biết vì thiếu giá H', en: 'Unknown without H' }, fb: { vi: 'Giá cao nhất không ảnh hưởng tới đáy. L = 96 đã cho biết đáy.', en: 'The high does not affect the bottom. L = 96 already tells you.' } },
          ]} />
      </Block>
    </section>
  )
}

function PathPanel({ path, p, title }: { path: number[]; p: number; title: string }) {
  const t = useT()
  const fmt = useFmt()
  const [ref, { w }] = useSize<HTMLDivElement>()
  const h = 260
  const y0 = 94, y1 = 110
  const Y = (v: number) => 24 + (1 - (v - y0) / (y1 - y0)) * (h - 44)
  const lineW = Math.max(60, w * 0.6)
  const cum = [0]
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.abs(path[i] - path[i - 1]))
  const total = cum[cum.length - 1]
  const f = formAt(path, p)
  const X = (d: number) => 16 + (d / total) * (lineW - 30)
  const traveled = p * total
  const pts: string[] = []
  for (let i = 0; i < path.length; i++) {
    if (cum[i] <= traveled) pts.push(`${X(cum[i])},${Y(path[i])}`)
    else { const prevD = cum[i - 1]; const r = (traveled - prevD) / (cum[i] - prevD); pts.push(`${X(traveled)},${Y(path[i - 1] + (path[i] - path[i - 1]) * r)}`); break }
  }
  const c = f.candle
  const cx = lineW + (w - lineW - 56) / 2
  const up = c.c >= c.o
  const done = p >= 1
  const hiFirst = path.indexOf(Math.max(...path)) < path.indexOf(Math.min(...path))
  return (
    <figure className="path-panel">
      <figcaption><b>{title}</b> — {hiFirst ? t({ vi: 'lên đỉnh trước, rồi xuống đáy', en: 'high first, then the low' }) : t({ vi: 'xuống đáy trước, rồi lên đỉnh', en: 'low first, then the high' })}</figcaption>
      <div ref={ref} className="path-svg">
        {w > 0 && (
          <svg width={w} height={h} role="img" aria-label={title}>
            {[96, 100, 105, 108].map((v) => (
              <g key={v}><line x1={10} x2={w - 50} y1={Y(v)} y2={Y(v)} className="grid" /><text x={w - 44} y={Y(v) + 4} className="axis">{fmt(v)}</text></g>
            ))}
            <polyline points={pts.join(' ')} className="trace" />
            <circle cx={pts.length ? Number(pts[pts.length - 1].split(',')[0]) : 0} cy={Y(f.cur)} r={5} className="trace-dot" />
            <g className={`candle ${up ? 'up' : 'down'}`}>
              <line x1={cx} x2={cx} y1={Y(c.h)} y2={Y(c.l)} className="wick" />
              <rect x={cx - 15} width={30} y={Y(Math.max(c.o, c.c))} height={Math.max(2, Y(Math.min(c.o, c.c)) - Y(Math.max(c.o, c.c)))} className="body" rx={2} />
            </g>
            <text x={10} y={h - 4} className="badge left">{done ? t({ vi: 'Kết quả: O 100 · H 108 · L 96 · C 105', en: 'Result: O 100 · H 108 · L 96 · C 105' }) : t({ vi: 'Một diễn biến giả lập có thể xảy ra', en: 'One possible simulated path' })}</text>
          </svg>
        )}
      </div>
    </figure>
  )
}

function TwoPaths() {
  const t = useT()
  const pl = usePlayer(7000)
  return (
    <Block className="two-paths">
      <div ref={pl.ref}>
        <h3>{t({ vi: 'Hai đường đi khác nhau, cùng một cây nến', en: 'Two different paths, one identical candle' })}</h3>
        <div className="grid2">
          <PathPanel path={D.PATH_HIGH_FIRST} p={pl.p} title={t({ vi: 'Đường 1', en: 'Path 1' })} />
          <PathPanel path={D.PATH_LOW_FIRST} p={pl.p} title={t({ vi: 'Đường 2', en: 'Path 2' })} />
        </div>
        <PlayerControls pl={pl} label={t({ vi: 'Tua diễn biến', en: 'Scrub the path' })} />
        <p className="note">{t({
          vi: 'Khi nến đã đóng, hai đường đi này cho ra đúng cùng một bộ OHLC. Vì vậy chỉ nhìn một cây nến hoàn chỉnh, bạn không suy ra được giá chạm đỉnh trước hay chạm đáy trước.',
          en: 'Once the candle closes, both paths produce exactly the same OHLC. So from a finished candle alone you cannot tell whether price hit the high or the low first.',
        })}</p>
      </div>
    </Block>
  )
}
