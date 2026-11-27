import { useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { Chart, type ChartHL, type ChartZone } from '../components/Chart'
import { Block, ChapterHead, Obs, Quiz, Scn, Seg } from '../components/ui'
import * as D from '../data/series'
import { BattleChart } from '../components/Battle'
import { build, into } from '../lib/scroll'

export function useZones() {
  const t = useT()
  const fmt = useFmt()
  return {
    sup: (glow = false, grow = 1): ChartZone => ({ ...D.SUP, glow, grow, icon: 'bull', label: t({ vi: `Hỗ trợ ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)} · phe bò đỡ giá`, en: `Support ${fmt(D.SUP.lo)}–${fmt(D.SUP.hi)} · bulls defend` }) }),
    res: (glow = false, grow = 1): ChartZone => ({ ...D.RES, glow, grow, icon: 'bear', label: t({ vi: `Kháng cự ${fmt(D.RES.lo)}–${fmt(D.RES.hi)} · phe gấu chặn giá`, en: `Resistance ${fmt(D.RES.lo)}–${fmt(D.RES.hi)} · bears defend` }) }),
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
      <h3>{t({ vi: 'Giá đi qua đi lại', en: 'Price going back and forth' })}</h3>
      <p>{t({ vi: 'Cuộn xuống để vẽ biểu đồ. Để ý: giá hay quay đầu ở gần hai khu vực giống nhau — một ở trên, một ở dưới.', en: 'Scroll to draw the chart. Notice: price keeps turning near the same two areas — one above, one below.' })}</p>
    </> },
    { cap: { vi: 'Hỗ trợ và kháng cự', en: 'Support and resistance' }, body: <>
      <h3>{t({ vi: 'Hỗ trợ và kháng cự', en: 'Support and resistance' })}</h3>
      <ul className="facts">
        <li><b className="up-t">{t({ vi: 'Hỗ trợ', en: 'Support' })}</b> — {t({ vi: 'vùng bên dưới, nơi phe bò nhiều lần ra tay mua, đỡ giá không cho rơi tiếp.', en: 'the zone below where bulls kept stepping in to buy, stopping price from falling further.' })}</li>
        <li><b className="down-t">{t({ vi: 'Kháng cự', en: 'Resistance' })}</b> — {t({ vi: 'vùng bên trên, nơi phe gấu nhiều lần ra tay bán, chặn giá không cho lên tiếp.', en: 'the zone above where bears kept stepping in to sell, stopping price from rising further.' })}</li>
      </ul>
      <p>{t({ vi: 'Giá không quay đầu đúng một con số, nên ta vẽ thành một dải có hai mép: hỗ trợ 98–100, kháng cự 110–112. Bấm “Tắt vùng” để so với biểu đồ gốc.', en: 'Price doesn’t turn at one exact number, so we draw a band with two edges: support 98–100, resistance 110–112. Press “Hide zones” to compare with the raw chart.' })}</p>
    </> },
    { cap: { vi: 'Chạm mép rồi bật', en: 'Touch and bounce' }, body: <>
      <h3>{t({ vi: 'Kiểu 1: chạm mép rồi bật lại', en: 'Case 1: touch the edge, bounce' })}</h3>
      <Obs>{t({ vi: 'Giá lên tới mép kháng cự (110) thì phe gấu chặn lại, giá quay xuống. Xuống tới mép hỗ trợ (100) thì phe bò đỡ, giá quay lên.', en: 'Price reached the edge of resistance (110), bears stopped it and it turned down. At the edge of support (100), bulls caught it and it turned up.' })}</Obs>
    </> },
    { cap: { vi: 'Chọc thủng bằng râu rồi quay về', en: 'Wick through, then back' }, body: <>
      <h3>{t({ vi: 'Kiểu 2: chọc thủng bằng râu, rồi quay về', en: 'Case 2: wick through, then back' })}</h3>
      <Obs>{t({ vi: 'Có lúc phe gấu kéo giá xuống dưới 98. Nhưng tới cuối giờ, phe bò kéo lên lại và nến đóng trên 100. Phía trên cũng vậy: râu chọc sâu vào kháng cự rồi nến đóng dưới 110.', en: 'At one point bears pulled price below 98. But by the end of the hour bulls pulled it back and the candle closed above 100. Same at the top: a wick poked deep into resistance, then the candle closed below 110.' })}</Obs>
      <p>{t({ vi: 'Râu đã đi qua vùng, nhưng giá đóng cửa không ở đó.', en: 'The wick went through, but the close did not stay there.' })}</p>
    </> },
    { cap: { vi: 'Thủng thật', en: 'A real break' }, body: <>
      <h3>{t({ vi: 'Kiểu 3: thủng thật', en: 'Case 3: a real break' })}</h3>
      <Obs>{t({ vi: 'Lần này nến đóng ở 97,4 — dưới vùng — và các cây sau tiếp tục giảm. Phe bò không đỡ nổi nữa.', en: 'This time a candle closed at 97.4 — below the zone — and the next candles kept falling. The bulls couldn’t hold it anymore.' })}</Obs>
      <p>{t({ vi: 'Cùng một vùng, ba kết cục khác nhau. Vùng giá cho biết chỗ cần chú ý, không cho biết trước kết quả.', en: 'Same zone, three different endings. A zone tells you where to pay attention, not how it will end.' })}</p>
    </> },
    { cap: { vi: 'Vượt kháng cự rồi quay lại thử', en: 'Break out, then retest' }, body: <>
      <h3>{t({ vi: 'Vượt kháng cự, rồi quay lại thử', en: 'Break above resistance, then come back to test it' })}</h3>
      <Obs>{t({ vi: 'Phe bò đẩy giá đóng trên 112 và đi lên. Sau đó giá quay về gần vùng 110–112.', en: 'Bulls pushed price to close above 112 and rally. Then price came back near 110–112.' })}</Obs>
      <Scn>{t({ vi: 'Có thể vùng cũ giờ thành chỗ phe bò đỡ giá (“kháng cự thành hỗ trợ”) — nhưng đó chỉ là một khả năng cần quan sát, không chắc chắn. Chọn hai kết quả để so sánh.', en: 'The old zone may now be where bulls defend (“resistance turns into support”) — but that’s only a possibility to watch, not a sure thing. Switch between the two outcomes.' })}</Scn>
      <div className="row">{outcomeSeg}</div>
    </> },
  ]
  const hlsBy: ChartHL[][] = [[], [], [
    { i: E.touchRes, mode: 'range', text: t({ vi: 'gấu chặn', en: 'bears block' }) }, { i: E.touchSup, mode: 'range', text: t({ vi: 'bò đỡ', en: 'bulls catch' }) },
  ], [
    { i: E.rejectRes, mode: 'range', text: t({ vi: 'râu chọc', en: 'wick' }) }, { i: E.wickSup, mode: 'range', text: t({ vi: 'râu chọc', en: 'wick' }) },
  ], [{ i: E.closeOut, mode: 'body', tone: 'warn', text: t({ vi: 'đóng dưới vùng', en: 'close below' }) }]]

  const stage = (s: number, pos: number) => {
    if (s === 5) {
      const fut = outcome === 'held' ? D.BRK_HELD : D.BRK_FAILED
      const cs = [...D.BRK_HISTORY, ...fut]
      const H = D.BRK_HISTORY.length
      const show = H + fut.length * build(pos, 5)
      return <div className="layer scene-in" key="brk"><Chart label={t({ vi: 'Vượt kháng cự và quay lại thử', en: 'Breakout and retest' })} candles={cs} show={show} slots={cs.length} tween={false} y0={100} y1={120}
        zones={zonesOn ? [Z.res(show > H)] : []}
        spans={show > H + 0.5 ? [{ from: H, to: cs.length - 1, text: outcome === 'held' ? t({ vi: 'giữ được', en: 'held' }) : t({ vi: 'thất bại', en: 'failed' }) }] : []}
        hls={[{ i: 5, mode: 'body', text: t({ vi: 'đóng trên 112', en: 'close > 112' }) }, { i: H, mode: 'range', tone: outcome === 'held' ? 'up' : 'warn' }]} /></div>
    }
    if (s >= 2) {
      const show = s === 2 ? 1 + 9 * build(pos, 2) : s === 3 ? 10 + 8 * build(pos, 3) : 18 + (R.length - 18) * build(pos, 4)
      const up = Math.floor(show + 0.001)
      const hls = hlsBy[s].filter((h) => h.i < up)
      const inZone = (z: { lo: number; hi: number }) => hls.some((h) => R[h.i].l <= z.hi && R[h.i].h >= z.lo)
      const zl = Z.sup(), rl = Z.res()
      return <div className="layer scene-in" key="sr-battle"><BattleChart cs={R} show={Math.max(1, show)} y0={92} y1={114} zones={{ sup: D.SUP, res: D.RES }} hideZones={!zonesOn}
        zoneLabels={{ sup: zl.label!, res: rl.label! }} glow={{ sup: inZone(D.SUP), res: inZone(D.RES) }} hls={hls} marks={[]} hud={false}
        label={t({ vi: 'Hỗ trợ và kháng cự', en: 'Support and resistance' })} /></div>
    }
    const show = s === 0 ? 2 + (R.length - 2) * build(pos, 0) : R.length
    const zg = into(pos, 1)
    return <Chart label={t({ vi: 'Hỗ trợ và kháng cự', en: 'Support and resistance' })} candles={R} show={show} slots={R.length} tween={false} y0={92} y1={114}
      zones={s >= 1 && zonesOn ? [Z.res(false, zg), Z.sup(false, zg)] : []} />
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
