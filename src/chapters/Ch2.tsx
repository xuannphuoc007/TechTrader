import { useState } from 'react'
import { useT, type TS } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { Chart, type ChartMark } from '../components/Chart'
import { Block, ChapterHead, Quiz, Seg } from '../components/ui'
import { pivots, type Candle } from '../lib/candles'
import * as D from '../data/series'
import { BattleChart } from '../components/Battle'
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
        <li><b>{t({ vi: 'Đỉnh', en: 'High' })}</b> — {t({ vi: 'chỗ giá lên rồi quay xuống: gấu chặn được bò.', en: 'where price went up and turned down: bears stopped the bulls.' })}</li>
        <li><b>{t({ vi: 'Đáy', en: 'Low' })}</b> — {t({ vi: 'chỗ giá xuống rồi quay lên: bò đỡ được gấu.', en: 'where price went down and turned up: bulls stopped the bears.' })}</li>
      </ul>
      <p>{t({ vi: 'Mỗi đoạn lên hoặc xuống là một hiệp đấu giữa bò và gấu. Cuộn tiếp để xem từng hiệp.', en: 'Each move up or down is a round between bulls and bears. Keep scrolling to watch each round.' })}</p>
    </> },
    { cap: { vi: 'Hiệp 1: bò ra đòn', en: 'Round 1: bulls strike' }, body: <>
      <h3>{t({ vi: 'Hiệp 1: bò ra đòn trước', en: 'Round 1: bulls strike first' })}</h3>
      <p>{t({ vi: 'Bò mua vào, đẩy giá từ 100 lên khoảng 104. Tới đó, gấu bắt đầu bán ra chặn lại — đó là đỉnh đầu tiên.', en: 'Bulls buy and push price from 100 to about 104. There, bears start selling to stop them — that’s the first high.' })}</p>
      <p>{t({ vi: 'Gấu kéo giá về khoảng 102, rồi hết sức. Bò lại vào mua — đó là đáy đầu tiên.', en: 'Bears drag price back to about 102, then run out of steam. Bulls buy again — that’s the first low.' })}</p>
    </> },
    { cap: { vi: 'Hiệp 2: bò vượt đỉnh cũ', en: 'Round 2: bulls beat the old high' }, body: <>
      <h3>{t({ vi: 'Hiệp 2: bò vượt đỉnh cũ', en: 'Round 2: bulls beat the old high' })}</h3>
      <p>{t({ vi: 'Bò đẩy giá vượt qua đỉnh cũ 104, lên tới 107. Đỉnh mới cao hơn đỉnh cũ: HH — bò ghi điểm.', en: 'Bulls push price past the old 104 high, up to 107. The new high is above the old one: HH — a point for the bulls.' })}</p>
      <p>{t({ vi: 'Gấu phản công lần nữa, nhưng chỉ kéo được về khoảng 104,5 — vẫn cao hơn đáy cũ 102. Đáy mới cao hơn đáy cũ: HL — bò lại ghi điểm. Gấu đang yếu dần.', en: 'Bears hit back again, but only drag price to about 104.5 — still above the old 102 low. The new low is higher: HL — another point for the bulls. The bears are getting weaker.' })}</p>
    </> },
    { cap: { vi: 'Xu hướng tăng', en: 'Uptrend' }, body: <>
      <h3>{t({ vi: 'Xu hướng tăng = bò thắng liên tiếp', en: 'Uptrend = bulls keep winning' })}</h3>
      <p>{t({ vi: 'Cứ thế lặp lại: mỗi lần bò tấn công đều vượt đỉnh cũ, mỗi lần gấu phản công đều dừng lại trên đáy cũ. Bảng điểm nghiêng hẳn về bò. Đó chính là xu hướng tăng.', en: 'It repeats: every bull attack beats the old high, every bear counterattack stops above the old low. The scoreboard tilts to the bulls. That is an uptrend.' })}</p>
      <Legend />
      <p className="small muted">{t({ vi: 'Bảng điểm: bò được 1 điểm mỗi khi tạo HH hoặc HL; gấu được 1 điểm mỗi khi tạo LH hoặc LL.', en: 'Scoreboard: bulls score on every HH or HL; bears score on every LH or LL.' })}</p>
    </> },
    { cap: { vi: 'Đỉnh tiềm năng', en: 'Potential high' }, body: <>
      <h3>{t({ vi: 'Giá vừa chững lại — đã là đỉnh chưa?', en: 'Price just paused — is that a high yet?' })}</h3>
      <p>{t({ vi: 'Chưa chắc. Quy tắc trong bài: một cây chỉ được tính là đỉnh khi 2 cây trước nó và 2 cây sau nó đều thấp hơn. Hai cây sau chưa có, nên chưa gắn nhãn — có thể bò vẫn còn sức đẩy tiếp.', en: 'Not yet. Our rule: a candle only counts as a high when the 2 candles before and the 2 after are all lower. The 2 after haven’t printed yet, so no label — the bulls may still have more to give.' })}</p>
    </> },
    { cap: { vi: 'Đỉnh đã được xác nhận', en: 'High confirmed' }, body: <>
      <h3>{t({ vi: 'Đủ 2 cây sau — giờ mới gắn nhãn', en: 'Two more candles — now it gets a label' })}</h3>
      <p>{t({ vi: 'Hai cây mới đều thấp hơn: gấu đã chặn được. Giờ mới gọi đó là đỉnh: HH. Nhãn luôn đến sau, không bao giờ đến trước.', en: 'Both new candles are lower: the bears held. Only now do we call it a high: HH. Labels always come after, never before.' })}</p>
    </> },
    { cap: { vi: 'Xu hướng giảm', en: 'Downtrend' }, body: <>
      <h3>{t({ vi: 'Xu hướng giảm = gấu thắng liên tiếp', en: 'Downtrend = bears keep winning' })}</h3>
      <p>{t({ vi: 'Ngược lại hoàn toàn. Gấu bán mạnh, lần nào cũng phá được đáy cũ (LL). Bò cố mua kéo giá lên, nhưng lần nào cũng hụt, không vượt nổi đỉnh cũ (LH).', en: 'The exact opposite. Bears sell hard and break the old low every time (LL). Bulls try to lift price, but always fall short of the old high (LH).' })}</p>
      <p>{t({ vi: 'Nhìn bảng điểm: gấu dẫn xa. Trong xu hướng giảm, các nhịp hồi lên chỉ là bò “thở” một chút.', en: 'Look at the scoreboard: bears lead by far. In a downtrend, bounces are just the bulls catching their breath.' })}</p>
    </> },
    { cap: { vi: 'Đi ngang: ngang sức', en: 'Range: evenly matched' }, body: <>
      <h3>{t({ vi: 'Đi ngang: hai bên ngang sức', en: 'Range: evenly matched' })}</h3>
      <ul className="facts">
        <li>{t({ vi: 'Gấu đóng chốt ở trần 108–110: cứ giá lên tới đó là gấu bán ra.', en: 'Bears camp at the 108–110 ceiling: whenever price gets there, they sell.' })}</li>
        <li>{t({ vi: 'Bò đóng chốt ở sàn 98–100: cứ giá xuống tới đó là bò mua vào.', en: 'Bulls camp at the 98–100 floor: whenever price gets there, they buy.' })}</li>
      </ul>
      <p>{t({ vi: 'Giá bị đẩy qua lại giữa trần và sàn. Không bên nào thắng hẳn, nhãn đỉnh đáy lẫn lộn, bảng điểm ngang nhau.', en: 'Price gets bounced between ceiling and floor. Nobody wins outright, the labels are mixed, the score stays level.' })}</p>
    </> },
    { cap: { vi: 'Cú quét lên', en: 'The sweep up' }, body: <>
      <h3>{t({ vi: 'Cú quét lên: thủng trần rồi bị đánh bật', en: 'The sweep up: through the ceiling, then knocked back' })}</h3>
      <p>{t({ vi: 'Bò dồn sức đâm thủng trần, giá vọt lên 111,3. Nhiều người mới thấy vậy tưởng “phá đỉnh rồi” và mua đuổi theo.', en: 'Bulls charge through the ceiling and price spikes to 111.3. Many beginners think “breakout!” and chase it.' })}</p>
      <p>{t({ vi: 'Nhưng gấu bán mạnh ngay sau đó. Hết giờ, nến đóng lại ở 109,4 — vẫn trong vùng trần. Râu trên dài là dấu vết của cú quét. Ai mua đuổi bị kẹt ở chỗ cao.', en: 'But bears sell hard right after. When time runs out the candle closes at 109.4 — back inside the ceiling. The long upper wick is the footprint of the sweep. Whoever chased is stuck up high.' })}</p>
    </> },
    { cap: { vi: 'Cú quét xuống', en: 'The sweep down' }, body: <>
      <h3>{t({ vi: 'Cú quét xuống: thủng sàn rồi được kéo lên', en: 'The sweep down: through the floor, then pulled back' })}</h3>
      <p>{t({ vi: 'Lần này gấu đè giá thủng sàn, xuống tới 96,4. Người hoảng sợ bán tháo. Nhưng bò mua vào rất mạnh, kéo giá đóng cửa lại trên 100. Râu dưới dài là dấu vết.', en: 'This time bears push price through the floor, down to 96.4. Scared holders dump. But bulls buy hard and pull the close back above 100. The long lower wick is the footprint.' })}</p>
      <p className="note">{t({ vi: 'Trong vùng đi ngang, giá hay quét lên quét xuống như vậy. Đừng vội tin một cú thủng bằng râu — hãy chờ xem nến đóng cửa ở đâu.', en: 'In a range, price often sweeps up and down like this. Don’t trust a break made only by a wick — wait to see where the candle closes.' })}</p>
    </> },
    { cap: { vi: 'Đổi phe', en: 'Changing hands' }, body: <>
      <h3>{t({ vi: 'Đổi phe: bò hụt hơi', en: 'Changing hands: the bulls tire' })}</h3>
      <p>{t({ vi: 'Bò đang thắng (HH, HL). Rồi một lần tấn công không vượt nổi đỉnh cũ (LH) — dấu hiệu đầu tiên bò yếu đi.', en: 'The bulls are winning (HH, HL). Then one attack fails to beat the old high (LH) — the first sign they’re weakening.' })}</p>
      <p>{t({ vi: 'Gấu chớp thời cơ, phá thủng đáy gần nhất (LL). Từ đây gấu ghi điểm liên tục: xu hướng có thể đã chuyển sang giảm.', en: 'Bears seize the moment and break the latest low (LL). From here they keep scoring: the trend may have turned down.' })}</p>
    </> },
    { cap: { vi: 'Tóm lại: ba kiểu', en: 'Recap: three types' }, body: <>
      <h3>{t({ vi: 'Tóm lại: ba kiểu', en: 'Recap: three types' })}</h3>
      <ul className="facts">
        <li><b className="up-t">{t({ vi: 'Tăng', en: 'Up' })}</b> — {t({ vi: 'đỉnh và đáy cao dần (HH, HL). Bò thắng liên tiếp.', en: 'highs and lows rise (HH, HL). Bulls keep winning.' })}</li>
        <li><b className="down-t">{t({ vi: 'Giảm', en: 'Down' })}</b> — {t({ vi: 'đỉnh và đáy thấp dần (LH, LL). Gấu thắng liên tiếp.', en: 'highs and lows fall (LH, LL). Bears keep winning.' })}</li>
        <li><b className="gold-t">{t({ vi: 'Đi ngang', en: 'Range' })}</b> — {t({ vi: 'giá qua lại giữa trần và sàn, hay quét lên quét xuống. Hai bên ngang sức.', en: 'price bounces between ceiling and floor, often sweeping both ways. Evenly matched.' })}</li>
      </ul>
      <div className="row">{trendSeg}</div>
    </> },
    { cap: { vi: 'Nhìn xa và nhìn gần', en: 'Zoomed out and zoomed in' }, body: <>
      <h3>{t({ vi: 'Nhìn xa thì tăng, nhìn gần thì giảm?', en: 'Up from afar, down up close?' })}</h3>
      <p>{t({ vi: 'Cùng một giá. Xem bằng nến 4 giờ (H4) thì đang tăng. Phóng to xem bằng nến 15 phút (M15) thì thấy một đoạn đang giảm. Không mâu thuẫn: đó là một lúc gấu phản công nhỏ nằm trong xu hướng tăng lớn của bò.', en: 'Same price. On 4-hour candles (H4) it’s rising. Zoom in to 15-minute candles (M15) and you see a falling stretch. No contradiction: it’s a small bear counterattack inside the bulls’ bigger uptrend.' })}</p>
      <p className="note">{t({ vi: 'Mẹo: dùng một khung để nhìn bức tranh lớn (ví dụ H4), một khung để xem chi tiết (ví dụ M15), và giữ nguyên như vậy suốt một lần phân tích. Hai biểu đồ ở đây được tạo từ cùng một chuỗi giá: mỗi nến H4 gộp 16 nến M15.', en: 'Tip: use one timeframe for the big picture (e.g. H4) and one for detail (e.g. M15), and keep that for the whole analysis. Both charts here come from the same prices: each H4 candle combines 16 M15 candles.' })}</p>
    </> },
  ]

  const battle = (cs: typeof U, show: number, key: string, title: string, y0: number, y1: number, zones?: { sup?: { lo: number; hi: number }; res?: { lo: number; hi: number } }) => (
    <div className="layer scene-in" key={key}>
      <BattleChart cs={cs} show={Math.max(1, show)} y0={y0} y1={y1} zones={zones} marks={swings(cs, Math.floor(show + 0.001))} title={title}
        label={t({ vi: 'Trận chiến bò và gấu trên biểu đồ', en: 'Bulls vs bears on the chart' })} />
    </div>
  )

  const stage = (s: number, pos: number) => {
    if (s === 13) {
      const h4 = D.H4, m = D.M15.slice(-D.M15_VIEW)
      const k = build(pos, 13)
      return (
        <div className="stack2 scene-in" key="mtf">
          <Chart label="H4" candles={h4} {...dom(h4)} title={t({ vi: 'H4 — bức tranh lớn', en: 'H4 — big picture' })} marks={swings(h4)}
            spans={[{ from: h4.length - 2, to: h4.length - 1, text: 'M15 ↓' }]} />
          <Chart label="M15" candles={m} show={4 + (m.length - 4) * Math.min(1, k * 1.3)} slots={m.length} tween={false} {...dom(m)}
            title={t({ vi: 'M15 — chi tiết (2 nến H4 cuối)', en: 'M15 — detail (last 2 H4 candles)' })} marks={swings(m)} />
        </div>
      )
    }
    if (s === 12) return <div className="layer scene-in" key={'tr' + trend}><Chart label={t({ vi: 'Cấu trúc giá', en: 'Price structure' })} candles={trendData} {...dom(trendData)} marks={swings(trendData)}
      title={{ up: t({ vi: 'Xu hướng tăng — bò thắng liên tiếp', en: 'Uptrend — bulls keep winning' }), down: t({ vi: 'Xu hướng giảm — gấu thắng liên tiếp', en: 'Downtrend — bears keep winning' }), range: t({ vi: 'Đi ngang — hai bên ngang sức', en: 'Range — evenly matched' }) }[trend]} /></div>
    if (s === 11) { const T = D.TRANSITION; return battle(T, 1 + (T.length - 1) * build(pos, 11), 'trans', t({ vi: 'Đổi phe: bò hụt hơi, gấu nắm quyền', en: 'Changing hands: bulls tire, bears take over' }), dom(T).y0, dom(T).y1) }
    if (s >= 8 && s <= 10) {
      const R = D.RANGE_SWEEP
      const show = s === 8 ? 1 + 9 * build(pos, 8) : s === 9 ? 10 + 5 * build(pos, 9) : 15 + (R.length - 15) * build(pos, 10)
      return battle(R, show, 'range', t({ vi: 'Đi ngang: gấu canh trần, bò canh sàn', en: 'Range: bears guard the ceiling, bulls the floor' }), 94, 114, { sup: D.RS_SUP, res: D.RS_RES })
    }
    if (s === 7) { const Dn = D.DOWNTREND; return battle(Dn, 1 + (Dn.length - 1) * build(pos, 7), 'down', t({ vi: 'Xu hướng giảm', en: 'Downtrend' }), dom(Dn).y0, dom(Dn).y1) }
    if (s >= 2 && s <= 4) {
      const show = s === 2 ? 1 + 6 * build(pos, 2) : s === 3 ? 7 + 7 * build(pos, 3) : 14 + (D.UPTREND_UNCONFIRMED - 14) * build(pos, 4)
      return battle(U, show, 'up', t({ vi: 'Xu hướng tăng', en: 'Uptrend' }), ud.y0, ud.y1)
    }
    const U0 = D.UPTREND_UNCONFIRMED
    const grow = into(pos, 6)
    const show = U0 + 2 * grow
    const z = into(pos, 1)
    const all = swings(U, Math.floor(show + 0.001))
    const dots = swings(U, U0, false)
    const b1 = build(pos, 1)
    let marks: ChartMark[] = []
    if (s === 1) marks = dots.map((m, k) => ({ ...m, op: stagger(b1, k, dots.length, 0, 0.85) }))
    else if (s >= 5) marks = all.map((m) => ({ ...m }))
    if (s === 5 || (s === 6 && grow < 1)) marks.push({ i: U0 - 1, at: 'high', text: t({ vi: 'đỉnh tiềm năng?', en: 'potential high?' }), tone: 'muted', dashed: true, op: 1 - grow })
    return (
      <div className="layer scene-in" key="u-plain">
        <Chart label={t({ vi: 'Xu hướng tăng', en: 'Uptrend' })} candles={U} show={s >= 5 ? show : U0} slots={U.length} tween={false}
          xFrom={lerp(9.3, -0.6, z)} xTo={lerp(10.7, U.length - 0.4, z)}
          y0={lerp(104, ud.y0, z)} y1={lerp(109, ud.y1, z)} marks={marks}
          hls={s >= 5 ? [{ i: U0 - 1, mode: 'range', tone: grow >= 1 ? 'gold' : 'muted' }] : []}
          title={s >= 5 ? t({ vi: 'Quy tắc: 2 nến mỗi bên', en: 'Rule: 2 candles each side' }) : undefined} />
      </div>
    )
  }
  return (
    <section id="ch2" data-chapter="ch2" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 2', en: 'Chapter 2' })} title={{ vi: 'Từ một cây nến đến cấu trúc giá', en: 'From one candle to price structure' }}
        lead={{ vi: 'Cấu trúc giá là kết quả của nhiều hiệp đấu giữa bò và gấu: ai thắng nhiều hiệp hơn thì giá đi theo hướng của người đó.', en: 'Price structure is the result of many rounds between bulls and bears: whoever wins more rounds, price follows their way.' }} />
      <Scrolly label={t({ vi: 'Biểu đồ cấu trúc', en: 'Structure chart' })} steps={steps} stage={stage} tools={(s) => (s === 12 ? trendSeg : null)} />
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
