import { useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { Chart } from '../components/Chart'
import { Block, ChapterHead, Obs, Seg } from '../components/ui'
import { PinPair } from './Hero'
import * as D from '../data/series'
import { pivots } from '../lib/candles'
import { build, clamp, into, lerp, stagger } from '../lib/scroll'

function DefStage({ step, pos }: { step: number; pos: number }) {
  const t = useT()
  const fmt = useFmt()
  const cs = D.PIN_SUP
  const pv = pivots(cs, 2)
  const n = cs.length
  const z1 = into(pos, 1)
  const sz = { ...D.SUP, grow: z1, icon: 'bull' as const, label: t({ vi: `Hỗ trợ ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)}: nơi phe bò từng đỡ giá`, en: `Support ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)}: where bulls defended before` }) }
  // step 2 replays the chart from the start: the zone is there before price arrives
  let show = n
  if (pos >= 1.7) show = pos < 2 ? lerp(n, 2, into(pos, 2)) : pos < 3 ? 2 + 5 * build(pos, 2) : 7 + (n - 7) * build(pos, 3)
  const lv = into(pos, 3)
  const b1 = build(pos, 1)
  return (
    <Chart label={t({ vi: 'Những gì Price Action quan sát', en: 'What price action looks at' })} candles={cs} show={Math.min(n, Math.max(1, show))} {...D.PIN_DOMAIN} tween={false}
      zones={[sz]}
      spans={step === 1 && b1 > 0.2 ? [{ from: 0, to: 4, text: t({ vi: 'một nhịp giảm', en: 'a down leg' }) }] : []}
      marks={step === 1 ? pv.map((p, k) => ({ i: p.i, at: p.type === 'H' ? 'high' as const : 'low' as const, text: p.type === 'H' ? t({ vi: 'đỉnh', en: 'high' }) : t({ vi: 'đáy', en: 'low' }), tone: 'muted' as const, op: stagger(b1, k, pv.length, 0.3, 0.8) })) : []}
      hls={step === 1 ? [{ i: n - 1, mode: 'range', text: t({ vi: 'phản ứng tại vùng', en: 'reaction at the zone' }) }] : []}
      icons={step === 1 ? [{ i: n - 1, price: D.PIN.l, kind: 'bear', dx: -32, op: clamp(b1 * 3), text: t({ vi: 'gấu kéo xuống', en: 'bears pull down' }) }, { i: n - 1, price: D.PIN.h + 1.8, kind: 'bull', dx: -32, op: clamp(b1 * 3 - 1), text: t({ vi: 'bò kéo lên lại', en: 'bulls pull back up' }) }] : []}
      levels={step === 3 ? [
        { price: 102.4, label: t({ vi: 'Điều kiện: đóng trên', en: 'Condition: close above' }), tone: 'cyan', op: lv },
        { price: 96.6, label: t({ vi: 'Báo sai: đóng dưới', en: 'Wrong if: close below' }), tone: 'warn', op: clamp(lv * 2 - 0.5) },
      ] : []}
      title={step === 1 ? t({ vi: 'Nến · nhịp · đỉnh đáy · phản ứng tại vùng', en: 'Candles · legs · swings · reactions' }) : step === 2 ? t({ vi: 'Vùng đã có sẵn trước khi giá chạm tới', en: 'The zone is there before price arrives' }) : step === 3 ? t({ vi: 'Viết sẵn điều kiện và chỗ báo sai', en: 'Condition and “wrong if” written in advance' }) : undefined} />
  )
}

export function Why() {
  const t = useT()
  const steps = [
    {
      cap: { vi: 'Hai cây nến giống hệt nhau', en: 'Two identical candles' },
      body: (
        <>
          <h3>{t({ vi: 'Hai cây nến giống hệt nhau', en: 'Two identical candles' })}</h3>
          <p>{t({ vi: 'Hai cây có cùng 4 con số giá. Cả hai đều có râu dưới dài: phe gấu từng kéo giá xuống sâu, rồi phe bò kéo giá lên lại.', en: 'Both have the same four prices. Both have a long lower wick: the bears pulled price down hard, then the bulls pulled it back up.' })}</p>
          <ul className="facts">
            <li><b>①</b> {t({ vi: 'Nằm lơ lửng ở giữa, không gần vùng nào.', en: 'Floats in the middle, near no zone.' })}</li>
            <li><b>②</b> {t({ vi: 'Giá vừa rơi xuống dưới vùng hỗ trợ 98, rồi được kéo lên đóng cửa ở 101 — trên vùng.', en: 'Price just fell below support at 98, then got pulled back up to close at 101 — above the zone.' })}</li>
          </ul>
          <p className="ask">{t({ vi: '“Hình dáng giống nhau, vậy sao ý nghĩa lại khác nhau?”', en: '“Same shape — so why do they mean different things?”' })}</p>
        </>
      ),
    },
    {
      cap: { vi: 'Câu trả lời: vị trí', en: 'The answer: location' },
      body: (
        <>
          <h3>{t({ vi: 'Câu trả lời nằm ở vị trí', en: 'The answer is location' })}</h3>
          <p>{t({ vi: 'Cây ② nằm ngay vùng hỗ trợ — chỗ trước đây phe bò từng ra tay đỡ giá. Phe gấu kéo thủng xuống dưới vùng, nhưng phe bò kéo lên lại được. Cây ① thì nằm giữa chừng, chẳng có gì đáng chú ý.', en: 'Candle ② sits right at support — a place where bulls stepped in before. The bears pushed below it, but the bulls pulled price back. Candle ① sits halfway, with nothing notable around it.' })}</p>
          <p><b className="gold-t">Price Action</b> {t({ vi: '(hành động giá) là cách đọc biểu đồ bằng chính giá: nhìn cây nến, nhìn giá đi lên đi xuống, nhìn các đỉnh đáy, và xem giá phản ứng ra sao ở những vùng quan trọng.', en: 'means reading a chart from price itself: the candles, how price moves up and down, the highs and lows, and how price reacts at important zones.' })}</p>
        </>
      ),
    },
    {
      cap: { vi: 'Lợi ích 1–3', en: 'Benefits 1–3' },
      body: (
        <>
          <h3>{t({ vi: 'Học cái này được gì?', en: 'What do you get from it?' })}</h3>
          <ol className="benefits">
            <li>{t({ vi: 'Bắt đầu được ngay với biểu đồ giá, mỗi lần chỉ nhìn một thứ.', en: 'You can start right away with the price chart, looking at one thing at a time.' })}</li>
            <li>{t({ vi: 'Biết trước chỗ nào cần chú ý, trước khi giá chạm tới.', en: 'You know where to pay attention before price gets there.' })}</li>
            <li>{t({ vi: 'Viết ra được: điều gì phải xảy ra thì mình mới tính tới chuyện vào lệnh.', en: 'You can write down what has to happen before you even consider a trade.' })}</li>
          </ol>
        </>
      ),
    },
    {
      cap: { vi: 'Lợi ích 4–6', en: 'Benefits 4–6' },
      body: (
        <>
          <ol className="benefits" start={4}>
            <li>{t({ vi: 'Biết trước chỗ “báo sai” — nếu giá tới đó thì ý tưởng của mình sai — nên biết trước mình có thể mất bao nhiêu.', en: 'You know the “wrong if” point in advance — if price gets there your idea is wrong — so you know what you could lose.' })}</li>
            <li>{t({ vi: 'Chụp lại biểu đồ, ghi nhật ký, rồi xem lại: mình làm vì sao, có làm đúng kế hoạch không.', en: 'Screenshot the chart, keep a journal, then review: why you acted and whether you stuck to the plan.' })}</li>
            <li>{t({ vi: 'Là nền tảng để sau này học thêm chỉ báo hay cách khác.', en: 'It’s a foundation for learning indicators or other methods later.' })}</li>
          </ol>
        </>
      ),
    },
  ]
  return (
    <section id="why" data-chapter="why" className="chapter">
      <ChapterHead n={t({ vi: 'Mở bài', en: 'Opening' })} title={{ vi: 'Vì sao học Price Action?', en: 'Why learn price action?' }}
        lead={{ vi: 'Bắt đầu bằng một câu hỏi về hai cây nến.', en: 'We start with a question about two candles.' }} />
      <Scrolly label={t({ vi: 'Biểu đồ mở bài', en: 'Opening chart' })} steps={steps}
        stage={(s, pos) => {
          const k = into(pos, 1)
          return <>
            {k < 1 && <div className="layer" style={{ opacity: 1 - k, transform: `scale(${1 - k * 0.05})` }}><PinPair compact /></div>}
            {k > 0 && <div className="layer" style={{ opacity: k }}><DefStage step={Math.max(1, s)} pos={pos} /></div>}
          </>
        }} />
      <Compare />
      <Limits />
    </section>
  )
}

function Compare() {
  const t = useT()
  const fmt = useFmt()
  const [who, setWho] = useState<'A' | 'B'>('A')
  const [shown, setShown] = useState(0)
  const cs = [...D.AB_HISTORY, ...D.AB_FUTURE]
  const H = D.AB_HISTORY.length
  const show = H + shown
  const broke = cs.slice(H, show).findIndex((c) => c.c < D.AB_REF_LOW)
  const brokeAt = broke >= 0 ? H + broke : -1
  const isB = who === 'B'
  return (
    <Block className="compare">
      <h3>{t({ vi: 'Hai người, cùng một biểu đồ BTC giả lập', en: 'Two people, the same simulated BTC chart' })}</h3>
      <div className="split">
        <div className="split-chart">
          <Chart label={t({ vi: 'Biểu đồ so sánh người A và người B', en: 'Person A vs Person B chart' })} candles={cs} show={show} y0={92} y1={116} height={400} lastTag
            zones={isB ? [{ ...D.RES, label: t({ vi: 'Kháng cự 110–112', en: 'Resistance 110–112' }) }, { ...D.SUP, label: t({ vi: 'Hỗ trợ 98–100', en: 'Support 98–100' }) }] : []}
            levels={isB ? [{ price: D.AB_REF_LOW, label: t({ vi: 'Mốc: đáy 97,2', en: 'Reference low 97.2' }), tone: 'warn' }] : []}
            hls={[{ i: H - 1, mode: 'body', text: isB ? t({ vi: 'đóng lại trong vùng', en: 'closed inside range' }) : t({ vi: 'nến xanh dài', en: 'long green candle' }) },
              ...(isB && brokeAt >= 0 ? [{ i: brokeAt, mode: 'candle' as const, tone: 'warn' as const, text: t({ vi: 'đóng dưới 97,2', en: 'close < 97.2' }) }] : [])]}
            future />
          <div className="row">
            <button className="btn" onClick={() => setShown((s) => Math.min(D.AB_FUTURE.length, s + 1))} disabled={shown >= D.AB_FUTURE.length}>{t({ vi: 'Hiện nến tiếp theo', en: 'Show next candle' })}</button>
            <button className="btn ghost" onClick={() => setShown(D.AB_FUTURE.length)} disabled={shown >= D.AB_FUTURE.length}>{t({ vi: 'Hiện hết', en: 'Show all' })}</button>
            <button className="btn ghost" onClick={() => setShown(0)} disabled={shown === 0}>↺ {t({ vi: 'Làm lại', en: 'Reset' })}</button>
          </div>
        </div>
        <div className="split-text">
          <Seg label={t({ vi: 'Chọn người', en: 'Choose person' })} value={who} onChange={setWho}
            opts={[{ v: 'A', l: { vi: 'Người A', en: 'Person A' } }, { v: 'B', l: { vi: 'Người B', en: 'Person B' } }]} />
          <blockquote>{isB
            ? t({ vi: '“Giá đang ở gần đáy vùng đi ngang. Nến vừa đóng lại bên trong vùng. Tôi sẽ xem giá có giữ được vùng này hay không. Nếu quay xuống và phá đáy dùng làm mốc cho ý tưởng, tôi dừng xét kịch bản hồi.”', en: '“Price is near the bottom of the range. The candle just closed back inside it. I’ll watch whether price holds this zone. If it turns down and breaks the low I’m using as a reference, I stop considering the bounce idea.”' })
            : t({ vi: '“Nến xanh dài, chắc còn lên.”', en: '“Long green candle, it’ll probably keep going up.”' })}</blockquote>
          <ul className="checks">
            <li className={isB ? 'yes' : 'no'}>{isB ? '✓' : '✗'} {t({ vi: 'Nêu vùng giá', en: 'Names a price zone' })}</li>
            <li className={isB ? 'yes' : 'no'}>{isB ? '✓' : '✗'} {t({ vi: 'Nêu điều kiện cần quan sát', en: 'States a condition to watch' })}</li>
            <li className={isB ? 'yes' : 'no'}>{isB ? '✓' : '✗'} {t({ vi: 'Nêu trường hợp ý tưởng sai', en: 'Says when the idea is wrong' })}</li>
          </ul>
          <div aria-live="polite">
            {brokeAt >= 0 ? (isB ? (
              <>
                <Obs>{t({ vi: `Nến đóng ở ${fmt(cs[brokeAt].c)}, dưới mốc 97,2.`, en: `A candle closed at ${fmt(cs[brokeAt].c)}, below the 97.2 reference.` })}</Obs>
                <p>{t({ vi: 'Kịch bản hồi của người B đã thất bại. Nhưng người B biết chính xác lúc nào dừng ý tưởng, và có tiêu chí để nhìn lại quyết định.', en: 'Person B’s bounce idea failed. But B knew exactly when to drop it, and has criteria to review the decision.' })}</p>
              </>
            ) : (
              <p>{t({ vi: 'Giá đã giảm. Người A không có vùng, điều kiện hay mốc nào — nên không biết lúc nào ý tưởng đã sai, cũng không có gì để rút kinh nghiệm.', en: 'Price fell. Person A had no zone, condition or reference — so no way to know when the idea was wrong, and nothing to learn from.' })}</p>
            )) : (
              <p className="muted">{t({ vi: 'Đổi giữa A và B, rồi bấm “Hiện nến tiếp theo” để xem diễn biến.', en: 'Switch between A and B, then press “Show next candle”.' })}</p>
            )}
          </div>
        </div>
      </div>
    </Block>
  )
}

function Limits() {
  const t = useT()
  const [drawer, setDrawer] = useState<'1' | '2'>('1')
  return (
    <Block className="limits">
      <h3>{t({ vi: 'Giới hạn — nói trước cho rõ', en: 'Limits — stated up front' })}</h3>
      <div className="grid3">
        <figure>
          <Chart label={t({ vi: 'Giá xuyên qua hỗ trợ', en: 'Price cuts through support' })} candles={D.SR_RANGE.slice(13)} y0={92} y1={108} height={220}
            zones={[{ ...D.SUP }]} hls={[{ i: D.SR_EVENTS.closeOut - 13, mode: 'candle', tone: 'warn' }]} />
          <figcaption>{t({ vi: 'Giá vẫn có thể xuyên qua vùng hỗ trợ và đi tiếp.', en: 'Price can still cut through a support zone and keep going.' })}</figcaption>
        </figure>
        <figure>
          <Chart label={t({ vi: 'Pin bar đẹp vẫn thất bại', en: 'A clean pin bar still fails' })} candles={[...D.PIN_SUP, ...D.PIN_FAIL]} y0={92} y1={112} height={220}
            zones={[{ ...D.SUP }]} hls={[{ i: D.PIN_SUP.length - 1, mode: 'range' }]} />
          <figcaption>{t({ vi: 'Một pin bar đẹp tại hỗ trợ vẫn có thể thất bại vài cây sau.', en: 'A clean pin bar at support can still fail a few candles later.' })}</figcaption>
        </figure>
        <figure>
          <Chart label={t({ vi: 'Hai cách vẽ vùng', en: 'Two ways to draw a zone' })} candles={D.RANGE} y0={98} y1={112} height={220}
            zones={drawer === '1' ? [{ lo: 100, hi: 101.5 }, { lo: 109, hi: 110.3 }] : [{ lo: 100.4, hi: 100.8 }, { lo: 108.6, hi: 109.4 }, { lo: 104.2, hi: 105 }]} />
          <figcaption>
            <Seg label={t({ vi: 'Người vẽ', en: 'Who draws' })} value={drawer} onChange={setDrawer}
              opts={[{ v: '1', l: { vi: 'Người vẽ 1', en: 'Trader 1' } }, { v: '2', l: { vi: 'Người vẽ 2', en: 'Trader 2' } }]} />
            {t({ vi: 'Chọn đỉnh đáy và vẽ vùng có phần chủ quan: hai người có thể vẽ khác nhau trên cùng biểu đồ.', en: 'Picking swings and drawing zones is partly subjective: two people can draw the same chart differently.' })}
          </figcaption>
        </figure>
      </div>
      <p className="note">{t({
        vi: 'Muốn biết một cách giao dịch có hiệu quả hay không, cần kiểm tra một bộ quy tắc cụ thể trên nhiều mẫu, nhiều điều kiện thị trường, có tính phí và trượt giá. Bài học này không đưa ra tỷ lệ thắng, số liệu backtest hay lời hứa lợi nhuận.',
        en: 'To know whether a way of trading works, you test a specific rule set across many samples and market conditions, including fees and slippage. This lesson gives no win rates, backtest figures or profit promises.',
      })}</p>
    </Block>
  )
}
