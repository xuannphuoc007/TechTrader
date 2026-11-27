import { useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { Chart } from '../components/Chart'
import { Block, ChapterHead, Obs, Seg } from '../components/ui'
import { PinPair } from './Hero'
import * as D from '../data/series'
import { pivots } from '../lib/candles'

function DefStage({ step }: { step: number }) {
  const t = useT()
  const fmt = useFmt()
  const cs = D.PIN_SUP
  const pv = pivots(cs, 2)
  const sz = { ...D.SUP, label: t({ vi: `Vùng cần chú ý ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)}`, en: `Zone to watch ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)}` }) }
  if (step === 1) {
    return (
      <Chart label={t({ vi: 'Những gì Price Action quan sát', en: 'What price action looks at' })} candles={cs} {...D.PIN_DOMAIN}
        zones={[sz]}
        spans={[{ from: 0, to: 4, text: t({ vi: 'nhịp giảm', en: 'down leg' }) }]}
        marks={[...pv.map((p) => ({ i: p.i, at: p.type === 'H' ? 'high' as const : 'low' as const, text: p.type === 'H' ? t({ vi: 'đỉnh', en: 'high' }) : t({ vi: 'đáy', en: 'low' }), tone: 'muted' as const }))]}
        hls={[{ i: cs.length - 1, mode: 'range', text: t({ vi: 'phản ứng tại vùng', en: 'reaction at the zone' }) }]}
        title={t({ vi: 'Nến · nhịp · đỉnh đáy · phản ứng tại vùng', en: 'Candles · legs · swings · reactions' })} />
    )
  }
  return (
    <Chart label={t({ vi: 'Vùng, điều kiện và điểm vô hiệu viết trước', en: 'Zone, condition and invalidation written in advance' })} candles={cs} show={step === 2 ? 7 : cs.length} {...D.PIN_DOMAIN}
      zones={[sz]}
      levels={step === 3 ? [
        { price: 102.4, label: t({ vi: 'Điều kiện: đóng trên', en: 'Condition: close above' }), tone: 'cyan' },
        { price: 96.6, label: t({ vi: 'Vô hiệu: đóng dưới', en: 'Invalid: close below' }), tone: 'warn' },
      ] : []}
      future={step === 2}
      title={step === 2 ? t({ vi: 'Vùng được vẽ trước khi giá chạm tới', en: 'Zone drawn before price arrives' }) : t({ vi: 'Điều kiện và điểm vô hiệu viết sẵn', en: 'Condition and invalidation written down' })} />
  )
}

export function Why() {
  const t = useT()
  const steps = [
    {
      cap: { vi: 'Cùng hình dáng, hai bối cảnh', en: 'Same shape, two contexts' },
      body: (
        <>
          <h3>{t({ vi: 'Hai cây nến giống hệt nhau', en: 'Two identical candles' })}</h3>
          <p>{t({ vi: 'Cả hai đều là cây nến râu dưới dài, cùng giá mở, cao, thấp, đóng.', en: 'Both are long lower-wick candles with the same open, high, low and close.' })}</p>
          <ul className="facts">
            <li><b>①</b> {t({ vi: 'Nằm giữa vùng đi ngang, cách xa cả hỗ trợ và kháng cự.', en: 'Sits in the middle of a range, far from both support and resistance.' })}</li>
            <li><b>②</b> {t({ vi: 'Giá vừa xuống dưới hỗ trợ 98, rồi đóng cửa trở lại ở 101 — phía trên vùng.', en: 'Price just traded below support at 98, then closed back at 101 — above the zone.' })}</li>
          </ul>
          <p className="ask">{t({ vi: '“Nếu hình dáng giống nhau, vì sao hai cây này lại kể hai câu chuyện khác nhau?”', en: '“If the shape is the same, why do these two candles tell different stories?”' })}</p>
        </>
      ),
    },
    {
      cap: { vi: 'Price Action là gì', en: 'What price action is' },
      body: (
        <>
          <h3>{t({ vi: 'Price Action là gì?', en: 'What is price action?' })}</h3>
          <p>{t({
            vi: 'Price Action (hành động giá) là cách quan sát hành vi của giá qua nến, nhịp di chuyển, các đỉnh đáy và cách giá phản ứng tại những vùng quan trọng.',
            en: 'Price action is the practice of watching how price behaves through candles, legs of movement, swing highs and lows, and how price reacts at important zones.',
          })}</p>
          <p>{t({ vi: 'Câu trả lời cho câu hỏi trước: cây ② nằm ở vùng giá quan trọng và cho thấy giá đã phản ứng tại đó. Cây ① thì không.', en: 'The answer to the previous question: candle ② sits at an important zone and shows a reaction there. Candle ① does not.' })}</p>
        </>
      ),
    },
    {
      cap: { vi: 'Lợi ích 1–3', en: 'Benefits 1–3' },
      body: (
        <>
          <h3>{t({ vi: 'Price Action giúp ích ở đâu', en: 'Where price action helps' })}</h3>
          <ol className="benefits">
            <li>{t({ vi: 'Bắt đầu từ chính biểu đồ giá, mỗi lần quan sát một yếu tố.', en: 'You start with the price chart itself and look at one thing at a time.' })}</li>
            <li>{t({ vi: 'Vùng giá và đỉnh đáy cho biết chỗ cần chú ý trước khi giá chạm tới.', en: 'Zones and swings mark where to pay attention before price gets there.' })}</li>
            <li>{t({ vi: 'Bạn viết rõ được điều kiện nào phải xảy ra thì ý tưởng mới đáng xem xét.', en: 'You can write down which conditions must happen before an idea is worth considering.' })}</li>
          </ol>
        </>
      ),
    },
    {
      cap: { vi: 'Lợi ích 4–6', en: 'Benefits 4–6' },
      body: (
        <>
          <ol className="benefits" start={4}>
            <li>{t({ vi: 'Điểm vô hiệu xác định trước giúp đánh giá rủi ro trước khi vào lệnh.', en: 'An invalidation point set in advance lets you judge risk before entering.' })}</li>
            <li>{t({ vi: 'Chụp biểu đồ và ghi nhật ký giúp bạn xem lại vì sao mình hành động và có làm đúng kế hoạch không.', en: 'Screenshots and a journal let you check why you acted and whether you followed the plan.' })}</li>
            <li>{t({ vi: 'Kỹ năng đọc giá là nền để kết hợp với chỉ báo hoặc phương pháp khác.', en: 'Reading price is a foundation you can combine with indicators or other methods.' })}</li>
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
        stage={(s) => (s === 0 ? <PinPair compact /> : <DefStage step={s} />)} />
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
