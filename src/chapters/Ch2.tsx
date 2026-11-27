import { useState } from 'react'
import { useT, type TS } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { Chart, type ChartMark } from '../components/Chart'
import { Block, ChapterHead, Quiz, Seg } from '../components/ui'
import { pivots, type Candle } from '../lib/candles'
import * as D from '../data/series'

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
    { cap: { vi: 'Lùi ra khỏi một cây nến', en: 'Pulling back from one candle' }, body: <>
      <h3>{t({ vi: 'Từ một cây nến…', en: 'From one candle…' })}</h3>
      <p>{t({ vi: 'Một cây nến chỉ cho biết một khoảng thời gian. Cuộn tiếp để lùi ra và xem cả cụm nến.', en: 'One candle covers one period. Keep scrolling to pull back and see the whole group.' })}</p>
    </> },
    { cap: { vi: 'Các điểm xoay', en: 'Swing points' }, body: <>
      <h3>{t({ vi: '…đến những điểm giá quay đầu', en: '…to the places price turns' })}</h3>
      <p>{t({ vi: 'Nhìn những chấm vàng: đó là chỗ giá lên rồi quay xuống (đỉnh xoay) hoặc xuống rồi quay lên (đáy xoay). Chưa cần tên gọi, chỉ cần thấy hình.', en: 'Look at the gold dots: where price rose then turned down (swing high) or fell then turned up (swing low). No names yet — just see the shape.' })}</p>
    </> },
    { cap: { vi: 'Gắn nhãn HH, HL', en: 'Labelling HH, HL' }, body: <>
      <h3>{t({ vi: 'Xu hướng tăng: đỉnh cao dần, đáy cao dần', en: 'Uptrend: higher highs, higher lows' })}</h3>
      <p>{t({ vi: 'So mỗi đỉnh với đỉnh trước, mỗi đáy với đáy trước.', en: 'Compare each high with the previous high, each low with the previous low.' })}</p>
      <Legend />
    </> },
    { cap: { vi: 'Đỉnh tiềm năng', en: 'Potential high' }, body: <>
      <h3>{t({ vi: 'Giá vừa chững lại — đã là đỉnh chưa?', en: 'Price just paused — is that a high yet?' })}</h3>
      <p>{t({ vi: 'Lúc này mới chỉ là một đỉnh tiềm năng. Quy tắc trong bài: một cây được nhận diện là đỉnh xoay khi đỉnh của nó cao hơn đỉnh của 2 cây trước và 2 cây sau. Hai cây sau chưa xuất hiện, nên chưa gắn nhãn.', en: 'For now it is only a potential high. Lesson rule: a candle is a swing high when its high is above the highs of the 2 candles before and the 2 after. The 2 after haven’t printed yet, so no label.' })}</p>
    </> },
    { cap: { vi: 'Đỉnh đã được xác nhận', en: 'High confirmed' }, body: <>
      <h3>{t({ vi: 'Hai cây sau đã đóng — giờ mới gắn nhãn', en: 'Two more candles closed — now it gets a label' })}</h3>
      <p>{t({ vi: 'Cả hai cây sau đều có đỉnh thấp hơn, nên theo quy tắc của bài, đó là đỉnh xoay: HH. Nhãn luôn đến sau, không đến trước.', en: 'Both following candles have lower highs, so by our rule it is a swing high: HH. Labels always come after the fact, never before.' })}</p>
    </> },
    { cap: { vi: 'Tăng, giảm, đi ngang', en: 'Up, down, range' }, body: <>
      <h3>{t({ vi: 'Ba kiểu cấu trúc cơ bản', en: 'Three basic structures' })}</h3>
      <ul className="facts">
        <li><b className="up-t">{t({ vi: 'Tăng', en: 'Up' })}</b> — {t({ vi: 'các đỉnh cao dần, đáy cao dần: HH, HL.', en: 'rising highs and lows: HH, HL.' })}</li>
        <li><b className="down-t">{t({ vi: 'Giảm', en: 'Down' })}</b> — {t({ vi: 'các đỉnh thấp dần, đáy thấp dần: LH, LL.', en: 'falling highs and lows: LH, LL.' })}</li>
        <li><b className="gold-t">{t({ vi: 'Đi ngang', en: 'Range' })}</b> — {t({ vi: 'giá dao động trong một vùng, nhãn lẫn lộn, chưa tạo hướng rõ.', en: 'price swings inside a zone, labels are mixed, no clear direction.' })}</li>
      </ul>
      <div className="row">{trendSeg}</div>
    </> },
    { cap: { vi: 'Hai khung thời gian', en: 'Two timeframes' }, body: <>
      <h3>{t({ vi: 'H4 tăng, M15 đang giảm', en: 'H4 up, M15 falling' })}</h3>
      <p>{t({ vi: 'Hai biểu đồ được tạo từ cùng một chuỗi giá: mỗi nến H4 (4 giờ) gộp từ 16 nến M15 (15 phút). Trên H4 vẫn là xu hướng tăng; hai nến H4 cuối là một nhịp điều chỉnh. Phóng vào M15, nhịp điều chỉnh đó hiện ra là LH, LL.', en: 'Both charts come from the same price series: each H4 (4-hour) candle combines 16 M15 (15-minute) candles. H4 is still an uptrend; its last two candles are a pullback. Zoom into M15 and that pullback shows up as LH, LL.' })}</p>
      <p className="note">{t({ vi: 'Cách dùng: chọn một khung để đọc bối cảnh (ví dụ H4) và một khung để quan sát chi tiết (ví dụ M15), rồi giữ nguyên cách dùng đó trong suốt một phân tích.', en: 'How to use it: pick one timeframe for context (e.g. H4) and one for detail (e.g. M15), and keep that split for the whole analysis.' })}</p>
    </> },
  ]

  const stage = (s: number) => {
    if (s === 6) {
      const h4 = D.H4, m = D.M15.slice(-D.M15_VIEW)
      return (
        <div className="stack2">
          <Chart label="H4" candles={h4} {...dom(h4)} title={t({ vi: 'H4 — bối cảnh', en: 'H4 — context' })} marks={swings(h4)}
            spans={[{ from: h4.length - 2, to: h4.length - 1, text: 'M15 ↓' }]} />
          <Chart label="M15" candles={m} {...dom(m)} title={t({ vi: 'M15 — chi tiết (2 nến H4 cuối)', en: 'M15 — detail (last 2 H4 candles)' })} marks={swings(m)} />
        </div>
      )
    }
    if (s === 5) return <Chart label={t({ vi: 'Cấu trúc giá', en: 'Price structure' })} candles={trendData} {...dom(trendData)} marks={swings(trendData)}
      title={{ up: t({ vi: 'Xu hướng tăng', en: 'Uptrend' }), down: t({ vi: 'Xu hướng giảm', en: 'Downtrend' }), range: t({ vi: 'Đi ngang', en: 'Range' }) }[trend]} />
    const show = s === 3 ? D.UPTREND_UNCONFIRMED : U.length
    const marks: ChartMark[] = s === 0 ? [] : s === 1 ? swings(U, show, false) : swings(U, show)
    if (s === 3) marks.push({ i: show - 1, at: 'high', text: t({ vi: 'đỉnh tiềm năng?', en: 'potential high?' }), tone: 'muted', dashed: true })
    const zoom = s === 0
    return (
      <Chart label={t({ vi: 'Xu hướng tăng', en: 'Uptrend' })} candles={U} show={show} slots={U.length}
        xFrom={zoom ? 9.3 : undefined} xTo={zoom ? 10.7 : undefined}
        y0={zoom ? 104 : ud.y0} y1={zoom ? 109 : ud.y1} marks={marks} dim={zoom ? [10] : undefined}
        hls={s === 4 ? [{ i: 24, mode: 'range', text: '' }, { i: 25, mode: 'range', tone: 'muted' }, { i: 26, mode: 'range', tone: 'muted' }] : s === 3 ? [{ i: 24, mode: 'range', tone: 'muted' }] : []}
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
