import { useState } from 'react'
import { useT, type TS } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { Chart, type ChartMark } from '../components/Chart'
import { Block, ChapterHead, Quiz, Seg } from '../components/ui'
import { pivots, type Candle } from '../lib/candles'
import * as D from '../data/series'
import { build, into, lerp, stagger } from '../lib/scroll'

export function dom(cs: Candle[], pad = 0.12) {
  const lo = Math.min(...cs.map((c) => c.l)), hi = Math.max(...cs.map((c) => c.h))
  const p = (hi - lo) * pad
  return { y0: Math.floor(lo - p), y1: Math.ceil(hi + p) }
}

const LBL: Record<string, TS> = {
  HH: { vi: 'HH', en: 'HH' }, HL: { vi: 'HL', en: 'HL' }, LH: { vi: 'LH', en: 'LH' }, LL: { vi: 'LL', en: 'LL' },
  H0: { vi: 'Đỉnh', en: 'High' }, L0: { vi: 'Đáy', en: 'Low' },
}
export function useSwingMarks() {
  const t = useT()
  return (cs: Candle[], upto = cs.length, withText = true): ChartMark[] =>
    pivots(cs, 2, upto).map((p) => ({
      i: p.i, at: p.type === 'H' ? 'high' : 'low',
      text: withText ? t(LBL[p.label]) : '',
      tone: p.label === 'HH' || p.label === 'HL' ? 'up' : p.label === 'LH' || p.label === 'LL' ? 'down' : 'gold',
    }))
}

function Legend() {
  const t = useT()
  return (
    <ul className="facts small">
      <li><b className="up-t">HH</b> Higher High — {t({ vi: 'đỉnh cao hơn đỉnh trước', en: 'a high above the previous high' })}</li>
      <li><b className="up-t">HL</b> Higher Low — {t({ vi: 'đáy cao hơn đáy trước', en: 'a low above the previous low' })}</li>
      <li><b className="down-t">LH</b> Lower High — {t({ vi: 'đỉnh thấp hơn đỉnh trước', en: 'a high below the previous high' })}</li>
      <li><b className="down-t">LL</b> Lower Low — {t({ vi: 'đáy thấp hơn đáy trước', en: 'a low below the previous low' })}</li>
    </ul>
  )
}

export function Ch2() {
  const t = useT()
  const swings = useSwingMarks()
  const [trend, setTrend] = useState<'up' | 'down' | 'range'>('up')
  const U = D.UPTREND
  const trendData = { up: D.UPTREND, down: D.DOWNTREND, range: D.RANGE }[trend]
  const trendSeg = (
    <Seg label={t({ vi: 'Loại cấu trúc', en: 'Structure type' })} value={trend} onChange={setTrend}
      opts={[{ v: 'up', l: { vi: 'Tăng', en: 'Up' } }, { v: 'down', l: { vi: 'Giảm', en: 'Down' } }, { v: 'range', l: { vi: 'Đi ngang', en: 'Range' } }]} />
  )
  const ud = dom(U)
  const steps = [
    { cap: { vi: 'Lùi ra xa', en: 'Pulling back' }, body: <>
      <h3>{t({ vi: 'Lùi ra xa một chút', en: 'Step back a little' })}</h3>
      <p>{t({ vi: 'Một cây nến chỉ kể chuyện của 1 giờ. Muốn biết phe nào đang mạnh hơn, phải lùi ra nhìn nhiều cây nến liền nhau. Cuộn tiếp.', en: 'One candle only tells the story of one hour. To see which side is stronger, step back and look at many candles in a row. Keep scrolling.' })}</p>
    </> },
    { cap: { vi: 'Những chỗ giá quay đầu', en: 'Where price turns' }, body: <>
      <h3>{t({ vi: 'Giá không đi thẳng', en: 'Price doesn’t move in a straight line' })}</h3>
      <p>{t({ vi: 'Giá đi lên một đoạn, quay xuống, rồi lại đi lên. Nhìn các chấm:', en: 'Price climbs a bit, turns down, then climbs again. Look at the dots:' })}</p>
      <ul className="facts">
        <li><b>{t({ vi: 'Đỉnh', en: 'High' })}</b> — {t({ vi: 'chỗ giá lên rồi quay xuống (phe gấu chặn lại).', en: 'where price went up and turned down (bears stopped it).' })}</li>
        <li><b>{t({ vi: 'Đáy', en: 'Low' })}</b> — {t({ vi: 'chỗ giá xuống rồi quay lên (phe bò đỡ lại).', en: 'where price went down and turned up (bulls caught it).' })}</li>
      </ul>
    </> },
    { cap: { vi: 'Đỉnh sau cao hơn đỉnh trước', en: 'Each high above the last' }, body: <>
      <h3>{t({ vi: 'Đỉnh sau cao hơn, đáy sau cũng cao hơn', en: 'Higher highs, higher lows' })}</h3>
      <p>{t({ vi: 'So mỗi đỉnh với đỉnh trước nó, mỗi đáy với đáy trước nó. Ở đây cả hai đều cao dần lên: phe bò đang mạnh hơn. Đó là xu hướng tăng.', en: 'Compare each high with the one before, each low with the one before. Here both keep rising: the bulls are stronger. That’s an uptrend.' })}</p>
      <Legend />
    </> },
    { cap: { vi: 'Đỉnh tiềm năng', en: 'Potential high' }, body: <>
      <h3>{t({ vi: 'Giá vừa chững lại — đã là đỉnh chưa?', en: 'Price just paused — is that a high yet?' })}</h3>
      <p>{t({ vi: 'Chưa chắc. Quy tắc trong bài: một cây chỉ được tính là đỉnh khi 2 cây trước nó và 2 cây sau nó đều thấp hơn. Hai cây sau chưa có, nên chưa gắn nhãn.', en: 'Not yet. Our rule: a candle only counts as a high when the 2 candles before it and the 2 after it are all lower. The 2 after haven’t printed yet, so no label.' })}</p>
    </> },
    { cap: { vi: 'Đỉnh đã được xác nhận', en: 'High confirmed' }, body: <>
      <h3>{t({ vi: 'Đủ 2 cây sau — giờ mới gắn nhãn', en: 'Two more candles — now it gets a label' })}</h3>
      <p>{t({ vi: 'Hai cây mới đều thấp hơn, nên giờ mới gọi đó là đỉnh: HH (cao hơn đỉnh trước). Nhãn luôn đến sau, không bao giờ đến trước.', en: 'Both new candles are lower, so now we call it a high: HH (above the last high). Labels always come after, never before.' })}</p>
    </> },
    { cap: { vi: 'Tăng, giảm, đi ngang', en: 'Up, down, range' }, body: <>
      <h3>{t({ vi: 'Ba kiểu chính', en: 'Three main types' })}</h3>
      <ul className="facts">
        <li><b className="up-t">{t({ vi: 'Tăng', en: 'Up' })}</b> — {t({ vi: 'đỉnh và đáy cao dần (HH, HL). Phe bò chiếm ưu thế.', en: 'highs and lows rise (HH, HL). Bulls have the edge.' })}</li>
        <li><b className="down-t">{t({ vi: 'Giảm', en: 'Down' })}</b> — {t({ vi: 'đỉnh và đáy thấp dần (LH, LL). Phe gấu chiếm ưu thế.', en: 'highs and lows fall (LH, LL). Bears have the edge.' })}</li>
        <li><b className="gold-t">{t({ vi: 'Đi ngang', en: 'Range' })}</b> — {t({ vi: 'giá qua lại trong một khoảng, nhãn lẫn lộn. Hai phe đang ngang ngửa.', en: 'price goes back and forth in a band, labels are mixed. The two sides are even.' })}</li>
      </ul>
      <div className="row">{trendSeg}</div>
    </> },
    { cap: { vi: 'Nhìn xa và nhìn gần', en: 'Zoomed out and zoomed in' }, body: <>
      <h3>{t({ vi: 'Nhìn xa thì tăng, nhìn gần thì giảm?', en: 'Up from afar, down up close?' })}</h3>
      <p>{t({ vi: 'Cùng một giá. Xem bằng nến 4 giờ (H4) thì đang tăng. Phóng to xem bằng nến 15 phút (M15) thì thấy một đoạn đang giảm. Không mâu thuẫn: đó là một đoạn nghỉ nhỏ nằm trong xu hướng tăng lớn.', en: 'Same price. On 4-hour candles (H4) it’s rising. Zoom in to 15-minute candles (M15) and you see a falling stretch. No contradiction: it’s a small pause inside a bigger uptrend.' })}</p>
      <p className="note">{t({ vi: 'Mẹo: dùng một khung để nhìn bức tranh lớn (ví dụ H4), một khung để xem chi tiết (ví dụ M15), và giữ nguyên như vậy suốt một lần phân tích. Hai biểu đồ ở đây được tạo từ cùng một chuỗi giá: mỗi nến H4 gộp 16 nến M15.', en: 'Tip: use one timeframe for the big picture (e.g. H4) and one for detail (e.g. M15), and keep that for the whole analysis. Both charts here come from the same prices: each H4 candle combines 16 M15 candles.' })}</p>
    </> },
  ]

  const stage = (s: number, pos: number) => {
    if (s === 6) {
      const h4 = D.H4, m = D.M15.slice(-D.M15_VIEW)
      const k = build(pos, 6)
      return (
        <div className="stack2 scene-in" key="mtf">
          <Chart label="H4" candles={h4} {...dom(h4)} title={t({ vi: 'H4 — bức tranh lớn', en: 'H4 — big picture' })} marks={swings(h4)}
            spans={[{ from: h4.length - 2, to: h4.length - 1, text: 'M15 ↓' }]} />
          <Chart label="M15" candles={m} show={4 + (m.length - 4) * Math.min(1, k * 1.3)} slots={m.length} tween={false} {...dom(m)}
            title={t({ vi: 'M15 — chi tiết (2 nến H4 cuối)', en: 'M15 — detail (last 2 H4 candles)' })} marks={swings(m)} />
        </div>
      )
    }
    if (s === 5) return <div className="layer scene-in" key={'tr' + trend}><Chart label={t({ vi: 'Cấu trúc giá', en: 'Price structure' })} candles={trendData} {...dom(trendData)} marks={swings(trendData)}
      title={{ up: t({ vi: 'Xu hướng tăng — phe bò mạnh hơn', en: 'Uptrend — bulls stronger' }), down: t({ vi: 'Xu hướng giảm — phe gấu mạnh hơn', en: 'Downtrend — bears stronger' }), range: t({ vi: 'Đi ngang — hai phe ngang ngửa', en: 'Range — sides are even' }) }[trend]} /></div>
    const U0 = D.UPTREND_UNCONFIRMED
    const grow = into(pos, 4)
    const show = U0 + 2 * grow
    const z = into(pos, 1)
    const all = swings(U, Math.floor(show + 0.001))
    const dots = swings(U, U0, false)
    const b1 = build(pos, 1), b2 = build(pos, 2)
    let marks: ChartMark[] = []
    if (s === 1) marks = dots.map((m, k) => ({ ...m, op: stagger(b1, k, dots.length, 0, 0.85) }))
    else if (s === 2) marks = all.map((m, k) => ({ ...m, op: stagger(b2, k, all.length, 0, 0.85) }))
    else if (s >= 3) marks = all.map((m) => ({ ...m }))
    if (s === 3 || (s === 4 && grow < 1)) marks.push({ i: U0 - 1, at: 'high', text: t({ vi: 'đỉnh tiềm năng?', en: 'potential high?' }), tone: 'muted', dashed: true, op: 1 - grow })
    return (
      <Chart label={t({ vi: 'Xu hướng tăng', en: 'Uptrend' })} candles={U} show={s >= 3 ? show : U0} slots={U.length} tween={false}
        xFrom={lerp(9.3, -0.6, z)} xTo={lerp(10.7, U.length - 0.4, z)}
        y0={lerp(104, ud.y0, z)} y1={lerp(109, ud.y1, z)} marks={marks}
        hls={s >= 3 ? [{ i: U0 - 1, mode: 'range', tone: grow >= 1 ? 'gold' : 'muted' }] : []}
        title={s >= 2 ? t({ vi: 'Xu hướng tăng · quy tắc: 2 nến mỗi bên', en: 'Uptrend · rule: 2 candles each side' }) : undefined} />
    )
  }
  return (
    <section id="ch2" data-chapter="ch2" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 2', en: 'Chapter 2' })} title={{ vi: 'Từ một cây nến đến cấu trúc giá', en: 'From one candle to price structure' }} />
      <Scrolly label={t({ vi: 'Biểu đồ cấu trúc', en: 'Structure chart' })} steps={steps} stage={stage} tools={(s) => (s === 5 ? trendSeg : null)} />
      <Exercises />
    </section>
  )
}

function Exercises() {
  const t = useT()
  const opts = (ans: 'up' | 'down' | 'range' | 'na', why: { [k: string]: { vi: string; en: string } }) => [
    { text: { vi: 'Tăng (HH, HL)', en: 'Up (HH, HL)' }, ok: ans === 'up', fb: why.up },
    { text: { vi: 'Giảm (LH, LL)', en: 'Down (LH, LL)' }, ok: ans === 'down', fb: why.down },
    { text: { vi: 'Đi ngang', en: 'Range' }, ok: ans === 'range', fb: why.range },
    { text: { vi: 'Chưa đủ dữ kiện', en: 'Not enough data' }, ok: ans === 'na', fb: why.na },
  ]
  const [r1, setR1] = useState(false)
  const [r2, setR2] = useState(false)
  const swings = useSwingMarks()
  return (
    <Block className="exercise">
      <h3>{t({ vi: 'Bài tập: nhãn đã bị ẩn', en: 'Exercise: labels hidden' })}</h3>
      <p>{t({ vi: 'Theo quy tắc của bài (2 nến mỗi bên), cấu trúc đang thấy là gì?', en: 'Using our rule (2 candles each side), what structure do you see?' })}</p>
      <div className="grid2">
        <div>
          <Chart label={t({ vi: 'Bài tập 1', en: 'Exercise 1' })} candles={D.EX_DOWN} {...dom(D.EX_DOWN)} height={260} title={t({ vi: 'Bài 1', en: 'Exercise 1' })} marks={r1 ? swings(D.EX_DOWN) : []} />
          <Quiz compact q={{ vi: 'Bài 1 là cấu trúc nào?', en: 'Which structure is exercise 1?' }} onAnswer={() => setR1(true)} opts={opts('down', {
            up: { vi: 'Các đỉnh và đáy đều thấp dần — xem nhãn vừa hiện.', en: 'Highs and lows both step lower — see the labels.' },
            down: { vi: 'Có đỉnh thấp hơn (LH) và các đáy thấp dần (LL).', en: 'A lower high (LH) and lower lows (LL).' },
            range: { vi: 'Giá không quay lại các mức cũ; đỉnh và đáy đều thấp dần.', en: 'Price doesn’t return to old levels; highs and lows step lower.' },
            na: { vi: 'Đã có đủ hai đỉnh và ba đáy được xác nhận, đủ để đọc cấu trúc giảm.', en: 'There are two confirmed highs and three lows — enough to read a downtrend.' },
          })} />
        </div>
        <div>
          <Chart label={t({ vi: 'Bài tập 2', en: 'Exercise 2' })} candles={D.EX_SHORT} {...dom(D.EX_SHORT)} height={260} title={t({ vi: 'Bài 2', en: 'Exercise 2' })} marks={r2 ? swings(D.EX_SHORT) : []} />
          <Quiz compact q={{ vi: 'Bài 2 là cấu trúc nào?', en: 'Which structure is exercise 2?' }} onAnswer={() => setR2(true)} opts={opts('na', {
            up: { vi: 'Mới có một đáy và một đỉnh được xác nhận — chưa có gì để so sánh “cao hơn”.', en: 'Only one confirmed low and one high — nothing to compare “higher” against.' },
            down: { vi: 'Một nhịp giảm chưa phải là xu hướng giảm theo quy tắc: cần ít nhất hai đỉnh và hai đáy.', en: 'One down leg isn’t a downtrend by our rule: you need at least two highs and two lows.' },
            range: { vi: 'Cũng chưa đủ để gọi là đi ngang — mới chỉ có một đỉnh và một đáy.', en: 'Not enough to call it a range either — just one high and one low.' },
            na: { vi: 'Đúng: chỉ có một đỉnh và một đáy đã xác nhận. Cần thêm diễn biến.', en: 'Right: one confirmed high and one low. More price action is needed.' },
          })} />
        </div>
      </div>
    </Block>
  )
}
