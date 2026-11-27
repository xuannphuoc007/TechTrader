import { useState, type ReactNode } from 'react'
import { useFmt, useT, type T, type TS } from '../lib/i18n'
import { Chart, type ChartHL, type ChartZone } from '../components/Chart'
import { Block, ChapterHead, Obs, Quiz, Scn, Seg, type QOpt } from '../components/ui'
import { usePlayer, PlayerControls, formAt, pathFor } from '../components/Player'
import { useZones } from './Ch3'
import type { Candle } from '../lib/candles'
import * as D from '../data/series'

function Illustration({ cs, y0, y1, zones, hl, label }: { cs: Candle[]; y0: number; y1: number; zones?: ChartZone[]; hl: (done: boolean) => ChartHL[]; label: string }) {
  const t = useT()
  const pl = usePlayer(4200)
  const last = cs[cs.length - 1]
  const f = formAt(pathFor(last), pl.p)
  const done = pl.p >= 1
  return (
    <div ref={pl.ref} className="illus">
      <Chart label={label} candles={[...cs.slice(0, -1), f.candle]} y0={y0} y1={y1} zones={zones} hls={hl(done)} height={300} lastTag
        title={done ? t({ vi: 'Nến đã đóng', en: 'Candle closed' }) : t({ vi: 'Một diễn biến giả lập có thể xảy ra', en: 'One possible simulated path' })} />
      <PlayerControls pl={pl} label={t({ vi: 'Tua cây nến đang hình thành', en: 'Scrub the forming candle' })} />
    </div>
  )
}

function Pattern({ id, n, name, rule, illus, good, weak, goodCap, weakCap, extra, quiz }: {
  id: string; n: number; name: T; rule: T; illus: ReactNode; good: ReactNode; weak: ReactNode; goodCap: ReactNode; weakCap: ReactNode; extra?: ReactNode
  quiz: { q: T; opts: QOpt[] }
}) {
  const t = useT()
  return (
    <Block className="pattern">
      <div id={id} className="pattern-head">
        <span className="pn">{n}</span>
        <h3>{t(name)}</h3>
      </div>
      <div className="split">
        <div className="split-chart">{illus}</div>
        <div className="split-text">
          <p className="rule"><span className="tag">{t({ vi: 'Quy ước của bài', en: 'Lesson convention' })}</span> {t(rule)}</p>
          <Quiz compact q={quiz.q} opts={quiz.opts} />
        </div>
      </div>
      <div className="grid2 examples">
        <figure>{good}<figcaption><b className="up-t">{t({ vi: 'Có bối cảnh', en: 'With context' })}</b> — {goodCap}</figcaption></figure>
        <figure>{weak}<figcaption><b className="muted-t">{t({ vi: 'Kém rõ', en: 'Less clear' })}</b> — {weakCap}</figcaption></figure>
      </div>
      {extra}
    </Block>
  )
}

export function Ch4() {
  const t = useT()
  const fmt = useFmt()
  const Z = useZones()
  const [dojiOut, setDojiOut] = useState<'none' | 'up' | 'down'>('none')
  const [ibOut, setIbOut] = useState<'none' | 'cont' | 'fail'>('none')
  const midZones: ChartZone[] = [{ ...D.PIN_MID_ZONES.res, label: t({ vi: 'Kháng cự', en: 'Resistance' }) }, { ...D.PIN_MID_ZONES.sup, label: t({ vi: 'Hỗ trợ', en: 'Support' }) }]
  const lastHL = (cs: Candle[], mode: ChartHL['mode'], text?: string): ChartHL[] => [{ i: cs.length - 1, mode, text }]
  const engHL = (cs: Candle[]): ChartHL[] => [{ i: cs.length - 2, mode: 'body', tone: 'muted' }, { i: cs.length - 1, mode: 'body', text: t({ vi: 'thân bao thân', en: 'body covers body' }) }]
  const roomSup = D.RES.lo - D.ENG_SUP[D.ENG_SUP.length - 1].c
  const roomRes = D.RES.lo - D.ENG_RES[D.ENG_RES.length - 1].c
  const outSeg = <V extends string>(v: V, set: (v: V) => void, opts: { v: V; l: TS }[]) => <Seg label={t({ vi: 'Diễn biến tiếp theo', en: 'What happened next' })} value={v} onChange={set} opts={opts} />
  return (
    <section id="ch4" data-chapter="ch4" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 4', en: 'Chapter 4' })} title={{ vi: 'Bốn mẫu nến cơ bản', en: 'Four basic candle patterns' }}
        lead={{ vi: 'Câu hỏi dùng cho cả chương: “Mẫu nến nằm ở đâu, và điều gì xảy ra ngay trước khi nó xuất hiện?”', en: 'The question for this whole chapter: “Where is the pattern, and what happened right before it?”' }} />

      <Pattern id="p-pin" n={1} name={{ vi: 'Pin bar', en: 'Pin bar' }}
        rule={{ vi: 'Thân tương đối nhỏ (không quá 1/3 chiều dài nến), nằm ở một đầu, và một râu nổi bật dài ít nhất gấp đôi thân. Hai ví dụ dưới dùng đúng cùng một bộ OHLC trên cùng trục giá.', en: 'A relatively small body (no more than 1/3 of the candle), sitting at one end, with one standout wick at least twice the body. Both examples below use the exact same OHLC on the same price axis.' }}
        illus={<Illustration label="Pin bar" cs={D.PIN_SUP} y0={92} y1={112} zones={[Z.sup()]} hl={(d) => (d ? lastHL(D.PIN_SUP, 'range', 'pin bar') : [])} />}
        good={<Chart label={t({ vi: 'Pin bar tại hỗ trợ', en: 'Pin bar at support' })} candles={D.PIN_SUP} y0={92} y1={112} height={260} zones={[Z.sup()]} hls={lastHL(D.PIN_SUP, 'range')} />}
        weak={<Chart label={t({ vi: 'Pin bar giữa vùng', en: 'Pin bar mid-range' })} candles={D.PIN_MID} y0={92} y1={112} height={260} zones={midZones} hls={lastHL(D.PIN_MID, 'range')} />}
        goodCap={<>{t({ vi: 'tại hỗ trợ.', en: 'at support.' })} <Obs>{t({ vi: `Giá đã giao dịch xuống ${fmt(D.PIN.l)} (dưới 98) và đóng ở ${fmt(D.PIN.c)}, cách xa đáy.`, en: `Price traded down to ${fmt(D.PIN.l)} (below 98) and closed at ${fmt(D.PIN.c)}, well off the low.` })}</Obs><Scn>{t({ vi: 'Kỳ vọng giá hồi là một cách diễn giải, cần xem thêm các cây sau.', en: 'Expecting a bounce is one interpretation — it needs the next candles.' })}</Scn></>}
        weakCap={t({ vi: 'cùng cây nến, nhưng nằm giữa vùng đi ngang: không có vùng nào bị kiểm tra, khó chọn mốc vô hiệu.', en: 'the same candle, but mid-range: no zone was tested and there’s no obvious invalidation level.' })}
        quiz={{ q: { vi: 'Pin bar râu dưới dài ở hỗ trợ cho ta dữ kiện gì?', en: 'What fact does a long lower-wick pin bar at support give us?' }, opts: [
          { text: { vi: 'Giá đã giao dịch thấp hơn rồi đóng cửa cách xa đáy.', en: 'Price traded lower and then closed well off the low.' }, ok: true, fb: { vi: 'Đây là điều đã xảy ra trong cây nến.', en: 'That is what happened within the candle.' } },
          { text: { vi: 'Giá chắc chắn sẽ hồi.', en: 'Price will definitely bounce.' }, fb: { vi: 'Đó là kỳ vọng về tương lai, chưa phải dữ kiện.', en: 'That’s an expectation, not a fact.' } },
          { text: { vi: 'Bên mua đã thắng hoàn toàn.', en: 'Buyers have completely won.' }, fb: { vi: 'Một cây nến không cho biết “thắng hoàn toàn”. Ta chỉ biết giá đã đi đâu và đóng ở đâu.', en: 'One candle can’t show “completely won”. We only know where price went and where it closed.' } },
        ] }} />

      <Pattern id="p-eng" n={2} name={{ vi: 'Engulfing — nến nhấn chìm', en: 'Engulfing' }}
        rule={{ vi: 'Hai nến ngược hướng, thân nến thứ hai bao trùm thân nến thứ nhất. Chỉ so sánh thân (phần tô đậm), không xét râu.', en: 'Two candles in opposite directions; the second body fully covers the first body. Only bodies (highlighted) are compared, not wicks.' }}
        illus={<Illustration label="Engulfing" cs={D.ENG_SUP} y0={94} y1={116} zones={[Z.res(), Z.sup()]} hl={(d) => (d ? engHL(D.ENG_SUP) : [{ i: D.ENG_SUP.length - 2, mode: 'body', tone: 'muted' }])} />}
        good={<Chart label={t({ vi: 'Nhấn chìm tăng tại hỗ trợ', en: 'Bullish engulfing at support' })} candles={D.ENG_SUP} y0={94} y1={116} height={260} zones={[Z.res(), Z.sup()]} hls={engHL(D.ENG_SUP)} />}
        weak={<Chart label={t({ vi: 'Nhấn chìm tăng ngay dưới kháng cự', en: 'Bullish engulfing just below resistance' })} candles={D.ENG_RES} y0={94} y1={116} height={260} zones={[Z.res(), Z.sup()]} hls={engHL(D.ENG_RES)} />}
        goodCap={t({ vi: `tại hỗ trợ. Khoảng trống tới kháng cự còn khoảng ${fmt(roomSup)}.`, en: `at support. About ${fmt(roomSup)} of room to resistance.` })}
        weakCap={t({ vi: `cùng mẫu, nhưng ngay dưới kháng cự: chỉ còn khoảng ${fmt(roomRes)} trước khi chạm vùng đối diện.`, en: `same pattern, but right under resistance: only about ${fmt(roomRes)} before the opposite zone.` })}
        quiz={{ q: { vi: 'Hai mẫu nhấn chìm tăng giống nhau. Khác biệt lớn nhất giữa hai ví dụ là gì?', en: 'Both are bullish engulfings. What is the biggest difference between the two examples?' }, opts: [
          { text: { vi: 'Vị trí mẫu và khoảng trống phía trước tới vùng đối diện.', en: 'Where the pattern is and how much room there is to the opposite zone.' }, ok: true, fb: { vi: 'Một mẫu có khoảng 9 giá trống phía trước, mẫu kia gần như chạm kháng cự.', en: 'One has about 9 points of room, the other is almost touching resistance.' } },
          { text: { vi: 'Màu nến.', en: 'Candle colours.' }, fb: { vi: 'Hai ví dụ có cùng màu: một nến giảm rồi một nến tăng.', en: 'Both have the same colours: a down candle then an up candle.' } },
          { text: { vi: 'Thân to hơn nên chắc chắn thắng.', en: 'A bigger body means it will win.' }, fb: { vi: 'Kích thước thân không bảo đảm kết quả.', en: 'Body size doesn’t guarantee an outcome.' } },
        ] }} />

      <Pattern id="p-doji" n={3} name={{ vi: 'Doji', en: 'Doji' }}
        rule={{ vi: 'Giá mở và giá đóng gần nhau so với biên độ nến — trong bài: chênh lệch không quá 10% chiều dài nến.', en: 'Open and close are close together relative to the candle’s range — in this lesson: no more than 10% of the range.' }}
        illus={<Illustration label="Doji" cs={D.DOJI_RALLY} y0={96} y1={116} hl={(d) => (d ? lastHL(D.DOJI_RALLY, 'body', 'doji') : [])} />}
        good={<Chart label={t({ vi: 'Doji sau nhịp tăng mạnh', en: 'Doji after a strong rally' })} candles={[...D.DOJI_RALLY, ...(dojiOut === 'up' ? D.DOJI_UP : dojiOut === 'down' ? D.DOJI_DOWN : [])]}
          slots={D.DOJI_RALLY.length + 3} y0={96} y1={116} height={260} hls={lastHL(D.DOJI_RALLY, 'body')} />}
        weak={<Chart label={t({ vi: 'Doji trong vùng giằng co', en: 'Doji in a choppy zone' })} candles={D.DOJI_CHOP} y0={100} y1={110} height={260} hls={lastHL(D.DOJI_CHOP, 'body')} />}
        goodCap={t({ vi: 'sau một nhịp tăng mạnh: lần đầu giá chững lại sau bốn nến tăng.', en: 'after a strong rally: the first pause after four up candles.' })}
        weakCap={t({ vi: 'trong vùng giằng co: các cây trước cũng nhỏ và lẫn lộn, doji không cho thêm thông tin.', en: 'in a choppy zone: the candles before are also small and mixed, the doji adds little.' })}
        extra={<div className="row center">{outSeg(dojiOut, setDojiOut, [{ v: 'none', l: { vi: 'Lúc doji đóng', en: 'At the doji close' } }, { v: 'up', l: { vi: 'Diễn biến 1: tăng tiếp', en: 'Path 1: rallies on' } }, { v: 'down', l: { vi: 'Diễn biến 2: quay xuống', en: 'Path 2: turns down' } }])}</div>}
        quiz={{ q: { vi: 'Ta biết gì ở thời điểm doji đóng?', en: 'What do we know when the doji closes?' }, opts: [
          { text: { vi: 'Giá đã đi lên và xuống trong nến, rồi đóng gần giá mở.', en: 'Price moved up and down within the candle, then closed near the open.' }, ok: true, fb: { vi: 'Chỉ vậy thôi. Bấm hai diễn biến ở trên để thấy hai kết quả trái ngược từ cùng một doji.', en: 'That’s all. Use the two paths above to see opposite outcomes from the same doji.' } },
          { text: { vi: 'Xu hướng sắp đảo chiều.', en: 'The trend is about to reverse.' }, fb: { vi: 'Diễn biến 1 cho thấy giá vẫn có thể tăng tiếp.', en: 'Path 1 shows price can still keep rising.' } },
          { text: { vi: 'Giá sẽ đi ngang.', en: 'Price will go sideways.' }, fb: { vi: 'Doji không dự báo đi ngang; nó chỉ ghi lại một nến mở và đóng gần nhau.', en: 'A doji doesn’t forecast a range; it records one candle that opened and closed close together.' } },
        ] }} />

      <Pattern id="p-ib" n={4} name={{ vi: 'Inside bar — nến nằm trong biên nến trước', en: 'Inside bar' }}
        rule={{ vi: 'Đỉnh của nến sau thấp hơn đỉnh nến trước, đáy cao hơn đáy nến trước. Ở đây ta xét toàn bộ biên độ (cả râu) của nến trước — khác engulfing chỉ xét thân.', en: 'The second candle’s high is below the first high and its low above the first low. Here we compare the full range (wicks included) of the previous candle — unlike engulfing, which compares bodies.' }}
        illus={<Illustration label="Inside bar" cs={D.IB} y0={98} y1={114} hl={() => [{ i: D.IB.length - 2, mode: 'range', text: t({ vi: 'biên nến trước', en: 'mother range' }) }]} />}
        good={<Chart label={t({ vi: 'Inside bar sau nhịp tăng', en: 'Inside bar after a rally' })} candles={[...D.IB, ...(ibOut === 'cont' ? D.IB_CONT : ibOut === 'fail' ? D.IB_FAIL : [])]}
          slots={D.IB.length + 3} y0={98} y1={114} height={260} hls={[{ i: D.IB.length - 2, mode: 'range' }]}
          levels={[{ price: D.IB[D.IB.length - 2].h, label: t({ vi: 'đỉnh nến mẹ', en: 'mother high' }), tone: 'muted' }]} />}
        weak={<Chart label={t({ vi: 'Inside bar trong vùng giằng co', en: 'Inside bar in chop' })} candles={D.IB_CHOP} y0={100} y1={110} height={260} hls={[{ i: D.IB_CHOP.length - 2, mode: 'range' }]} />}
        goodCap={t({ vi: 'sau một nến tăng lớn: biên độ co hẹp lại. Bấm hai diễn biến: phá biên và tiếp diễn, hoặc phá biên rồi quay lại.', en: 'after a big up candle: the range contracts. Try both paths: break and continue, or break and return.' })}
        weakCap={t({ vi: 'nến mẹ đã nhỏ và giá đang giằng co: mẫu xuất hiện nhưng gần như không nói gì thêm.', en: 'the mother bar is already small and price is choppy: the pattern exists but says very little.' })}
        extra={<div className="row center">{outSeg(ibOut, setIbOut, [{ v: 'none', l: { vi: 'Lúc inside bar đóng', en: 'At the close' } }, { v: 'cont', l: { vi: 'Phá biên và tiếp diễn', en: 'Break and continue' } }, { v: 'fail', l: { vi: 'Phá biên rồi quay lại', en: 'Break and return' } }])}</div>}
        quiz={{ q: { vi: 'Vì sao inside bar chưa cho biết hướng tiếp theo?', en: 'Why doesn’t an inside bar tell you the next direction?' }, opts: [
          { text: { vi: 'Nó chỉ cho thấy biên độ co hẹp. Giá có thể phá biên lên, xuống, hoặc phá rồi quay lại.', en: 'It only shows the range contracting. Price can break up, down, or break and come back.' }, ok: true, fb: { vi: 'Hai diễn biến ở trên đều bắt đầu bằng phá đỉnh nến mẹ, nhưng kết thúc ngược nhau.', en: 'Both paths above start by breaking the mother high, yet end in opposite directions.' } },
          { text: { vi: 'Vì inside bar luôn là tín hiệu tăng.', en: 'Because inside bars are always bullish.' }, fb: { vi: 'Không có mẫu nến nào “luôn” cho một hướng.', en: 'No candle pattern “always” points one way.' } },
          { text: { vi: 'Vì phải xét thân nến, không xét râu.', en: 'Because you must compare bodies, not wicks.' }, fb: { vi: 'Ngược lại: quy ước inside bar xét cả biên độ (có râu) của nến trước.', en: 'The opposite: the inside-bar rule compares the full range (wicks included).' } },
        ] }} />
    </section>
  )
}
