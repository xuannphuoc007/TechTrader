import { useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { Chart, type ChartHL, type ChartZone } from '../components/Chart'
import { Block, ChapterHead, Obs, Quiz, Scn, Seg } from '../components/ui'
import * as D from '../data/series'

export function useZones() {
  const t = useT()
  const fmt = useFmt()
  return {
    sup: (glow = false): ChartZone => ({ ...D.SUP, glow, label: t({ vi: `Hỗ trợ ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)}`, en: `Support ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)}` }) }),
    res: (glow = false): ChartZone => ({ ...D.RES, glow, label: t({ vi: `Kháng cự ${fmt(D.RES.lo)}–${fmt(D.RES.hi)}`, en: `Resistance ${fmt(D.RES.lo)}–${fmt(D.RES.hi)}` }) }),
  }
}

export function Ch3() {
  const t = useT()
  const Z = useZones()
  const [zonesOn, setZonesOn] = useState(true)
  const [outcome, setOutcome] = useState<'held' | 'failed'>('held')
  const E = D.SR_EVENTS
  const R = D.SR_RANGE
  const outcomeSeg = (
    <Seg label={t({ vi: 'Kết quả', en: 'Outcome' })} value={outcome} onChange={setOutcome}
      opts={[{ v: 'held', l: { vi: 'Vùng cũ giữ được', en: 'Old zone holds' } }, { v: 'failed', l: { vi: 'Vùng cũ thất bại', en: 'Old zone fails' } }]} />
  )
  const steps = [
    { cap: { vi: 'Biểu đồ gốc', en: 'The raw chart' }, body: <>
      <h3>{t({ vi: 'Giá đi lên đi xuống trong một khoảng', en: 'Price moving up and down within a band' })}</h3>
      <p>{t({ vi: 'Trước khi vẽ gì, hãy nhìn: giá nhiều lần quay đầu ở gần cùng hai khu vực.', en: 'Before drawing anything, look: price keeps turning near the same two areas.' })}</p>
    </> },
    { cap: { vi: 'Vùng, không phải đường', en: 'Zones, not lines' }, body: <>
      <h3>{t({ vi: 'Hỗ trợ và kháng cự là vùng giá', en: 'Support and resistance are zones' })}</h3>
      <p>{t({ vi: 'Hỗ trợ (support) là vùng bên dưới, nơi giá từng dừng giảm. Kháng cự (resistance) là vùng bên trên, nơi giá từng dừng tăng.', en: 'Support is a zone below, where price has stopped falling before. Resistance is a zone above, where price has stopped rising.' })}</p>
      <p>{t({ vi: 'Giá không quay đầu đúng một con số, nên ta vẽ một dải có hai mép cụ thể: hỗ trợ 98–100, kháng cự 110–112. Bật/tắt vùng để đối chiếu với biểu đồ gốc.', en: 'Price doesn’t turn at one exact number, so we draw a band with two edges: support 98–100, resistance 110–112. Toggle the zones to compare with the raw chart.' })}</p>
    </> },
    { cap: { vi: 'Chạm mép rồi bật', en: 'Touch the edge, bounce' }, body: <>
      <h3>{t({ vi: 'Lần 1: chạm mép vùng rồi bật', en: 'Case 1: touches the edge and bounces' })}</h3>
      <Obs>{t({ vi: 'Giá chạm mép dưới kháng cự (110) rồi quay xuống; sau đó chạm mép trên hỗ trợ (100) rồi quay lên.', en: 'Price touched the lower edge of resistance (110) and turned down; then the upper edge of support (100) and turned up.' })}</Obs>
    </> },
    { cap: { vi: 'Xuyên bằng râu, đóng trở lại', en: 'Wick through, close back' }, body: <>
      <h3>{t({ vi: 'Lần 2: xuyên bằng râu rồi đóng cửa trở lại', en: 'Case 2: wicks through and closes back' })}</h3>
      <Obs>{t({ vi: 'Một cây chọc râu vào sâu trong kháng cự rồi đóng dưới 110. Một cây khác chọc râu xuống dưới 98 rồi đóng lại trên 100.', en: 'One candle wicked deep into resistance and closed below 110. Another wicked below 98 and closed back above 100.' })}</Obs>
      <p>{t({ vi: 'Giá đã giao dịch ngoài vùng, nhưng không đóng cửa ở đó.', en: 'Price traded outside the zone but did not close there.' })}</p>
    </> },
    { cap: { vi: 'Đóng ngoài vùng, đi tiếp', en: 'Close outside, continue' }, body: <>
      <h3>{t({ vi: 'Lần 3: đóng cửa bên ngoài và đi tiếp', en: 'Case 3: closes outside and keeps going' })}</h3>
      <Obs>{t({ vi: 'Một cây đóng cửa ở 97,4 — dưới mép 98 — và các cây sau tiếp tục giảm.', en: 'A candle closed at 97.4 — below the 98 edge — and the next candles kept falling.' })}</Obs>
      <p>{t({ vi: 'Cùng một vùng, ba kiểu phản ứng khác nhau. Vùng giá cho biết chỗ cần chú ý, không cho biết trước giá sẽ làm gì.', en: 'Same zone, three different reactions. A zone tells you where to pay attention, not what price will do.' })}</p>
    </> },
    { cap: { vi: 'Phá kháng cự, quay lại kiểm tra', en: 'Breakout and retest' }, body: <>
      <h3>{t({ vi: 'Phá kháng cự rồi quay lại kiểm tra', en: 'Break resistance, then come back to test it' })}</h3>
      <Obs>{t({ vi: 'Giá đóng trên 112 và đi lên, sau đó quay về gần vùng 110–112.', en: 'Price closed above 112 and rallied, then came back near 110–112.' })}</Obs>
      <Scn>{t({ vi: '“Kháng cự trở thành hỗ trợ” là một khả năng cần quan sát khi giá quay lại — không phải điều chắc chắn. Chọn hai kết quả để so sánh.', en: '“Resistance becomes support” is a possibility to watch when price returns — not a certainty. Switch between the two outcomes.' })}</Scn>
      <div className="row">{outcomeSeg}</div>
    </> },
  ]
  const shows = [R.length, R.length, 10, 18, R.length]
  const hlsBy: ChartHL[][] = [[], [], [
    { i: E.touchRes, mode: 'range', text: t({ vi: 'chạm mép', en: 'touch' }) }, { i: E.touchSup, mode: 'range', text: t({ vi: 'chạm mép', en: 'touch' }) },
  ], [
    { i: E.rejectRes, mode: 'range', text: t({ vi: 'râu xuyên', en: 'wick' }) }, { i: E.wickSup, mode: 'range', text: t({ vi: 'râu xuyên', en: 'wick' }) },
  ], [{ i: E.closeOut, mode: 'body', tone: 'warn', text: t({ vi: 'đóng ngoài', en: 'close out' }) }]]

  const stage = (s: number) => {
    if (s === 5) {
      const cs = [...D.BRK_HISTORY, ...(outcome === 'held' ? D.BRK_HELD : D.BRK_FAILED)]
      const H = D.BRK_HISTORY.length
      return <Chart label={t({ vi: 'Phá kháng cự và kiểm tra lại', en: 'Breakout and retest' })} candles={cs} y0={100} y1={120}
        zones={zonesOn ? [Z.res(true)] : []}
        spans={[{ from: H, to: cs.length - 1, text: outcome === 'held' ? t({ vi: 'giữ được', en: 'held' }) : t({ vi: 'thất bại', en: 'failed' }) }]}
        hls={[{ i: 5, mode: 'body', text: t({ vi: 'đóng trên 112', en: 'close > 112' }) }, { i: H, mode: 'range', tone: outcome === 'held' ? 'up' : 'warn' }]} />
    }
    const hls = hlsBy[s]
    const inZone = (z: { lo: number; hi: number }) => hls.some((h) => R[h.i].l <= z.hi && R[h.i].h >= z.lo)
    return <Chart label={t({ vi: 'Hỗ trợ và kháng cự', en: 'Support and resistance' })} candles={R} show={shows[s]} y0={92} y1={114}
      zones={s >= 1 && zonesOn ? [Z.res(inZone(D.RES)), Z.sup(inZone(D.SUP))] : []} hls={hls} />
  }
  return (
    <section id="ch3" data-chapter="ch3" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 3', en: 'Chapter 3' })} title={{ vi: 'Hỗ trợ và kháng cự là vùng giá', en: 'Support and resistance are zones' }} />
      <Scrolly label={t({ vi: 'Biểu đồ vùng giá', en: 'Zones chart' })} steps={steps} stage={stage}
        tools={(s) => <>
          {s === 5 && outcomeSeg}
          {s >= 1 && <button className="btn ghost sm" aria-pressed={zonesOn} onClick={() => setZonesOn((v) => !v)}>{zonesOn ? t({ vi: 'Tắt vùng', en: 'Hide zones' }) : t({ vi: 'Bật vùng', en: 'Show zones' })}</button>}
        </>} />
      <Block className="split">
        <div className="split-chart">
          <Chart label={t({ vi: 'Cây nến chọc râu qua 112', en: 'Candle wicking through 112' })} candles={D.WICK_Q} y0={102} y1={115} height={300} zones={[Z.res()]} lastTag
            hls={[{ i: 3, mode: 'range' }]} />
        </div>
        <div className="split-text">
          <Quiz q={{ vi: 'Giá vừa chọc râu qua 112 rồi đóng lại ở 111. Dữ kiện nào đã có?', en: 'Price just wicked through 112 and closed at 111. Which fact do we have?' }} opts={[
            { text: { vi: 'Giá đã giao dịch trên 112, nhưng nến đóng ở 111 — bên trong vùng kháng cự.', en: 'Price traded above 112, but the candle closed at 111 — inside the resistance zone.' }, ok: true,
              fb: { vi: 'Râu cho biết giá đã giao dịch tới 112,8. Giá đóng 111 cho biết nến kết thúc trong vùng 110–112. Chưa có nến nào đóng và giữ được trên vùng.', en: 'The wick shows price traded up to 112.8. The 111 close shows the candle ended inside 110–112. No candle has closed and held above the zone.' } },
            { text: { vi: 'Giá đã phá kháng cự và giữ được trên vùng.', en: 'Price broke resistance and is holding above it.' },
              fb: { vi: 'Giao dịch trên 112 khác với đóng cửa và duy trì trên 112. Nến này đóng ở 111, trong vùng.', en: 'Trading above 112 is not the same as closing and holding above 112. This candle closed at 111, inside the zone.' } },
            { text: { vi: 'Kháng cự đã trở thành hỗ trợ.', en: 'Resistance has turned into support.' },
              fb: { vi: 'Để xét khả năng đó, giá cần đóng trên vùng rồi quay lại kiểm tra. Chưa có điều nào xảy ra.', en: 'To consider that, price would need to close above the zone and come back to test it. Neither has happened.' } },
            { text: { vi: 'Giá chắc chắn sẽ giảm vì bị từ chối.', en: 'Price will definitely fall because it was rejected.' },
              fb: { vi: '“Chắc chắn sẽ giảm” là suy đoán về tương lai, không phải dữ kiện.', en: '“Will definitely fall” is a guess about the future, not a fact.' } },
          ]} />
        </div>
      </Block>
    </section>
  )
}
