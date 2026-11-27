import { useState } from 'react'
import { useFmt, useT, type TS } from '../lib/i18n'
import { Chart, type ChartHL } from '../components/Chart'
import { Block, ChapterHead, Obs, Scn, Seg } from '../components/ui'
import { useZones } from './Ch3'
import type { Candle } from '../lib/candles'
import * as D from '../data/series'

type Dec = 'consider' | 'wait' | 'out'
type SK = 'A' | 'B' | 'C1' | 'C2'
type Fact = { s: TS; fact: boolean }
type Reason = { s: TS; process: boolean }

const DEC: { v: Dec; l: TS }[] = [
  { v: 'consider', l: { vi: 'Xem xét kịch bản hồi', en: 'Consider the bounce scenario' } },
  { v: 'wait', l: { vi: 'Chờ thêm xác nhận', en: 'Wait for confirmation' } },
  { v: 'out', l: { vi: 'Đứng ngoài', en: 'Stay out' } },
]

const FACTS_A: Fact[] = [
  { s: { vi: 'Cây nến cuối có râu dưới dài và đóng ở 105,7.', en: 'The last candle has a long lower wick and closed at 105.7.' }, fact: true },
  { s: { vi: 'Giá đang nằm giữa hỗ trợ 98–100 và kháng cự 110–112.', en: 'Price sits between support 98–100 and resistance 110–112.' }, fact: true },
  { s: { vi: 'Cây nến cuối không chạm vùng hỗ trợ hay kháng cự nào.', en: 'The last candle touched neither support nor resistance.' }, fact: true },
  { s: { vi: 'Phe bò đang chiếm ưu thế.', en: 'The bulls are in control.' }, fact: false },
  { s: { vi: 'Giá sẽ lên tới kháng cự 110.', en: 'Price will rise to resistance at 110.' }, fact: false },
]
const FACTS_BC: Fact[] = [
  { s: { vi: 'Giá đã giao dịch xuống 96,8, dưới mép 98 của hỗ trợ.', en: 'Price traded down to 96.8, below the 98 edge of support.' }, fact: true },
  { s: { vi: 'Cây nến cuối đóng ở 100,6, phía trên vùng hỗ trợ.', en: 'The last candle closed at 100.6, above the support zone.' }, fact: true },
  { s: { vi: 'Đỉnh nhịp hồi gần nhất (đã đánh dấu) là 102,4.', en: 'The most recent bounce high (marked) is 102.4.' }, fact: true },
  { s: { vi: 'Phe gấu đã hết sức.', en: 'The bears are exhausted.' }, fact: false },
  { s: { vi: 'Đáy đã được tạo xong.', en: 'The bottom is in.' }, fact: false },
]
const REASONS_A: Reason[] = [
  { s: { vi: 'Giá đang lơ lửng ở giữa, không chạm vùng nào, nên chưa biết đặt chỗ báo sai ở đâu cho hợp lý.', en: 'Price is floating mid-range, touching no zone, so there’s no sensible “wrong if” point.' }, process: true },
  { s: { vi: 'Chờ giá tới một trong hai vùng rồi đọc lại.', en: 'Wait for price to reach one of the zones, then reassess.' }, process: true },
  { s: { vi: 'Pin bar là tín hiệu tăng.', en: 'A pin bar is a bullish signal.' }, process: false },
  { s: { vi: 'Nến xanh nên giá sẽ lên.', en: 'It’s a green candle, so price will rise.' }, process: false },
]
const REASONS_BC: Reason[] = [
  { s: { vi: 'Giá vừa chọc dưới hỗ trợ rồi được phe bò kéo lên lại. Tôi chỉ tính vào khi có nến đóng trên 102,4; nếu nến đóng dưới 96,8 thì ý tưởng sai.', en: 'Price dipped below support and bulls pulled it back. I only consider entering after a close above 102.4; a close below 96.8 means the idea is wrong.' }, process: true },
  { s: { vi: 'Chưa có xác nhận và tôi không muốn rủi ro lúc này — đứng ngoài, chờ cấu trúc rõ hơn.', en: 'No confirmation yet and I don’t want the risk now — stay out until structure is clearer.' }, process: true },
  { s: { vi: 'Cú chọc râu cho thấy đáy đã xong.', en: 'The wick shows the bottom is in.' }, process: false },
  { s: { vi: 'Giá đã giảm nhiều nên phải hồi.', en: 'Price has fallen a lot, so it must bounce.' }, process: false },
]

const DATA: Record<SK, { hist: Candle[]; fut: Candle[] }> = {
  A: { hist: D.A_HISTORY, fut: D.A_FUTURE },
  B: { hist: D.BC_HISTORY, fut: D.B_FUTURE },
  C1: { hist: D.BC_HISTORY, fut: D.C1_FUTURE },
  C2: { hist: D.BC_HISTORY, fut: D.C2_FUTURE },
}

type St = 'wait' | 'triggered' | 'invalid' | 'dropped' | 'reached'
function evalPlan(fut: Candle[], k: number) {
  let st: St = 'wait'
  const ev: { i: number; st: St; c: Candle }[] = []
  for (let i = 0; i < k; i++) {
    const c = fut[i]
    if (st === 'wait') {
      if (c.c > D.PLAN.trigger) { st = 'triggered'; ev.push({ i, st, c }) }
      else if (c.c < D.PLAN.dropBelow) { st = 'dropped'; ev.push({ i, st, c }) }
    } else if (st === 'triggered') {
      if (c.c < D.PLAN.invalid) { st = 'invalid'; ev.push({ i, st, c }) }
      else if (c.h >= D.RES.lo) { st = 'reached'; ev.push({ i, st, c }) }
    }
  }
  return { st, ev }
}

function okDecision(sk: SK, d: Dec): 'good' | 'cond' | 'bad' {
  if (sk === 'A') return d === 'consider' ? 'bad' : 'good'
  return d === 'consider' ? 'cond' : 'good'
}

function Lab({ sk }: { sk: SK }) {
  const t = useT()
  const fmt = useFmt()
  const Z = useZones()
  const isA = sk === 'A'
  const facts = isA ? FACTS_A : FACTS_BC
  const reasons = isA ? REASONS_A : REASONS_BC
  const { hist, fut } = DATA[sk]
  const H = hist.length
  const [picked, setPicked] = useState<Set<number>>(new Set())
  const [checked, setChecked] = useState(false)
  const [dec, setDec] = useState<Dec | null>(null)
  const [reason, setReason] = useState<number | null>(null)
  const [text, setText] = useState('')
  const [locked, setLocked] = useState(false)
  const [rev, setRev] = useState(0)
  const canLock = dec !== null && (reason !== null || text.trim().length >= 8)
  const cs = [...hist, ...fut]
  const plan = isA ? null : evalPlan(fut, rev)
  const factScore = facts.reduce((a, f, i) => a + (picked.has(i) === f.fact ? 1 : 0), 0)
  const dq = dec ? okDecision(sk, dec) : null
  const processOk = dq !== 'bad' && (reason === null ? null : reasons[reason].process && (dq === 'good' || reason === 0))
  const done = rev >= fut.length

  const hls: ChartHL[] = [{ i: H - 1, mode: 'range', text: isA ? 'pin bar' : t({ vi: 'nến chọc râu', en: 'sweep candle' }) }]
  plan?.ev.forEach((e) => hls.push({ i: H + e.i, mode: 'candle', tone: e.st === 'triggered' || e.st === 'reached' ? 'cyan' : 'warn' }))
  const stLabel: Record<St, TS> = {
    wait: { vi: 'Đang chờ: chưa có nến đóng trên 102,4', en: 'Waiting: no close above 102.4 yet' },
    triggered: { vi: 'Đủ điều kiện vào: một nến đóng trên 102,4', en: 'Condition met: a candle closed above 102.4' },
    invalid: { vi: 'Đã vào rồi bị báo sai: nến đóng dưới 96,8', en: 'Entered, then proven wrong: close below 96.8' },
    dropped: { vi: 'Chưa kịp đủ điều kiện thì giá đóng dưới 98 — bỏ ý tưởng', en: 'Closed below 98 before the condition — idea dropped' },
    reached: { vi: 'Đủ điều kiện và giá chạm vùng kháng cự 110–112', en: 'Condition met and price reached resistance 110–112' },
  }

  return (
    <div className="lab">
      <div className="lab-chart">
        <Chart label={t({ vi: 'Biểu đồ BTC giả lập cho bài tập quyết định', en: 'Simulated BTC chart for the decision exercise' })} candles={cs} show={H + rev} slots={cs.length} y0={92} y1={116} height={430} lastTag future
          title={t({ vi: 'BTC · giả lập', en: 'BTC · simulated' })}
          zones={[Z.res(), Z.sup()]} hls={hls}
          levels={!isA && checked ? [
            { price: D.PLAN.trigger, label: t({ vi: 'Điều kiện vào: đóng trên', en: 'Entry if close above' }), tone: 'cyan' },
            { price: D.PLAN.invalid, label: t({ vi: 'Báo sai: đóng dưới', en: 'Wrong if close below' }), tone: 'warn' },
          ] : []} />
        {locked && (
          <div className="row">
            <button className="btn primary" onClick={() => setRev((r) => Math.min(fut.length, r + 1))} disabled={done}>{t({ vi: 'Hiện nến tiếp theo', en: 'Show next candle' })}</button>
            <button className="btn ghost" onClick={() => setRev(fut.length)} disabled={done}>{t({ vi: 'Hiện hết', en: 'Show all' })}</button>
            <button className="btn ghost" onClick={() => setRev(0)} disabled={rev === 0}>↺ {t({ vi: 'Về lúc quyết định', en: 'Back to decision' })}</button>
          </div>
        )}
        {plan && locked && (
          <div className="status" aria-live="polite">
            <span className={`st st-${plan.st}`}>{t(stLabel[plan.st])}</span>
            {plan.ev.map((e, k) => (
              <Obs key={k}>{t({ vi: `Nến +${e.i + 1} đóng ở ${fmt(e.c.c)}${e.st === 'reached' ? `, đỉnh ${fmt(e.c.h)}` : ''}.`, en: `Candle +${e.i + 1} closed at ${fmt(e.c.c)}${e.st === 'reached' ? `, high ${fmt(e.c.h)}` : ''}.` })} → {t(stLabel[e.st])}</Obs>
            ))}
          </div>
        )}
        {isA && locked && rev > 0 && (
          <div className="status" aria-live="polite">
            <Obs>{t({ vi: `Đã hiện ${rev} nến. Giá vẫn dao động giữa vùng, chưa chạm hỗ trợ hay kháng cự.`, en: `${rev} candles shown. Price is still swinging mid-range, touching neither zone.` })}</Obs>
          </div>
        )}
      </div>

      <div className="lab-steps">
        {!isA && (
          <div className="plan">
            <h4>{t({ vi: 'Kế hoạch viết sẵn từ trước', en: 'Plan written in advance' })}</h4>
            <Scn>{t({ vi: 'Tình huống: phe gấu kéo giá xuống dưới hỗ trợ 98–100, rồi phe bò kéo lên đóng trên vùng.', en: 'Situation: bears pulled price below support 98–100, then bulls pulled it back to close above.' })}</Scn>
            <Scn>{t({ vi: 'Điều kiện vào: có một nến đóng trên 102,4 (đỉnh gần nhất).', en: 'Entry condition: a candle closes above 102.4 (the latest high).' })}</Scn>
            <Scn>{t({ vi: 'Chỗ báo sai: nến đóng dưới 96,8 (đáy của cú chọc râu). Nếu chưa vào mà giá đã đóng dưới 98 thì bỏ ý tưởng.', en: '“Wrong if”: a close below 96.8 (the low of the wick). If price closes below 98 before entry, drop the idea.' })}</Scn>
            <Scn>{t({ vi: 'Phía trên cần để ý: kháng cự 110–112, nơi phe gấu từng chặn giá.', en: 'Above, watch resistance 110–112, where bears blocked price before.' })}</Scn>
          </div>
        )}
        <fieldset disabled={checked}>
          <legend>{t({ vi: 'Bước 1 — Câu nào là dữ kiện đã quan sát?', en: 'Step 1 — Which statements are observed facts?' })}</legend>
          {facts.map((f, i) => (
            <label key={i} className={`check ${checked ? (picked.has(i) === f.fact ? 'right' : 'wrong') : ''}`}>
              <input type="checkbox" checked={picked.has(i)} onChange={() => setPicked((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n })} />
              <span>{t(f.s)}{checked && <em> — {f.fact ? t({ vi: 'dữ kiện', en: 'fact' }) : t({ vi: 'suy đoán', en: 'guess' })}</em>}</span>
            </label>
          ))}
        </fieldset>
        {!checked ? (
          <button className="btn" onClick={() => setChecked(true)}>{t({ vi: 'Kiểm tra dữ kiện', en: 'Check facts' })}</button>
        ) : (
          <p className="score" aria-live="polite">{t({ vi: 'Dữ kiện', en: 'Facts' })}: <b>{factScore}/{facts.length}</b></p>
        )}

        {checked && (
          <fieldset disabled={locked}>
            <legend>{t({ vi: 'Bước 2 — Bạn chọn gì, vì sao?', en: 'Step 2 — What do you choose, and why?' })}</legend>
            <div className="dec">
              {DEC.map((d) => (
                <button key={d.v} className={`opt ${dec === d.v ? 'on' : ''}`} aria-pressed={dec === d.v} onClick={() => setDec(d.v)}>{t(d.l)}</button>
              ))}
            </div>
            <p className="small muted">{t({ vi: 'Chọn một lý do, hoặc tự viết một câu dự đoán:', en: 'Pick a reason, or write your own one-line prediction:' })}</p>
            {reasons.map((r, i) => (
              <label key={i} className="radio">
                <input type="radio" name={`reason-${sk}`} checked={reason === i} onChange={() => setReason(i)} />
                <span>{t(r.s)}</span>
              </label>
            ))}
            <textarea value={text} onChange={(e) => setText(e.target.value)} rows={2}
              placeholder={t({ vi: 'Ví dụ: Nếu giá đóng trên…, tôi sẽ…; nếu…, tôi dừng.', en: 'E.g. If price closes above…, I will…; if…, I stop.' })} />
            {!locked && <button className="btn primary" disabled={!canLock} onClick={() => setLocked(true)}>{t({ vi: 'Chốt quyết định', en: 'Lock in decision' })}</button>}
          </fieldset>
        )}

        {locked && dec && (
          <div className="review" aria-live="polite">
            <h4>{t({ vi: 'Chấm theo quy trình, không theo kết quả', en: 'Graded on process, not outcome' })}</h4>
            <p>
              {sk === 'A' && dec === 'consider' && t({ vi: 'Giá đang lơ lửng ở giữa, không có chỗ báo sai rõ ràng: nếu vào, bạn sẽ cắt lỗ ở đâu? Tình huống này cho quá ít căn cứ.', en: 'Mid-range there is no clear invalidation: if you consider a bounce, where would the stop go? The context offers little.' })}
              {sk === 'A' && dec !== 'consider' && t({ vi: 'Phù hợp. Đứng ngoài hay chờ ở đây là quyết định có chủ đích: chưa có vùng nào bị kiểm tra.', en: 'Fits the process. Standing aside or waiting here is a deliberate decision: no zone has been tested.' })}
              {sk !== 'A' && dec === 'wait' && t({ vi: 'Đúng kế hoạch: điều kiện vào (nến đóng trên 102,4) chưa xảy ra.', en: 'Fits the plan: the trigger (close above 102.4) hasn’t happened yet.' })}
              {sk !== 'A' && dec === 'consider' && t({ vi: 'Được, nếu bạn chỉ vào khi điều kiện xảy ra và đã biết chỗ báo sai. Vào trước khi có điều kiện là đi trước kế hoạch.', en: 'Acceptable only if you act when the trigger happens and know the invalidation. Acting before the trigger jumps ahead of the plan.' })}
              {sk !== 'A' && dec === 'out' && t({ vi: 'Phù hợp. Đứng ngoài khi chưa muốn chịu rủi ro là một lựa chọn hợp lệ.', en: 'Fits. Staying out when you don’t want the risk is a valid choice.' })}
            </p>
            {reason !== null && (
              <p className={processOk ? 'up-t' : 'warn-t'}>
                {t({ vi: 'Lý do', en: 'Reason' })}: {reasons[reason].process
                  ? t({ vi: 'dựa trên vị trí, điều kiện vào và chỗ báo sai — đúng cách.', en: 'based on location, conditions and invalidation — good process.' })
                  : t({ vi: 'dựa trên hình dáng nến hoặc cảm giác, không nói tới vị trí hay chỗ báo sai.', en: 'based on candle shape or feeling, with no location or invalidation.' })}
              </p>
            )}
            {text.trim() && (
              <div className="self">
                <p>{t({ vi: 'Câu bạn viết', en: 'What you wrote' })}: “{text.trim()}”</p>
                <p className="small">{t({ vi: 'Tự kiểm tra: câu này có nêu vùng giá, điều kiện xác nhận và trường hợp ý tưởng sai không?', en: 'Self-check: does it name a zone, a confirming condition and when the idea is wrong?' })}</p>
              </div>
            )}
            {done && (
              <p className="note">{t({ vi: 'Kết quả của ví dụ — có lãi hay lỗ — không tự chứng minh quyết định tốt hay xấu. Điều được chấm là bạn đọc đúng dữ kiện và giữ đúng quy trình tại thời điểm quyết định.', en: 'The outcome of this example — win or loss — doesn’t prove the decision good or bad. What counts is reading the facts correctly and keeping to the process at the moment of decision.' })}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export function Ch5() {
  const t = useT()
  const [seg, setSeg] = useState<'A' | 'B' | 'C'>('A')
  const [cset, setCset] = useState<'C1' | 'C2'>('C1')
  const sk: SK = seg === 'C' ? cset : seg
  const intro: Record<string, TS> = {
    A: { vi: 'Đoạn A: một pin bar xuất hiện giữa vùng đi ngang.', en: 'Segment A: a pin bar appears in the middle of the range.' },
    B: { vi: 'Đoạn B: giá xuống dưới hỗ trợ rồi đóng cửa trở lại bên trên.', en: 'Segment B: price drops below support, then closes back above it.' },
    C: { vi: 'Đoạn C bắt đầu y hệt đoạn B — cùng những cây nến trước lúc quyết định. Chỉ có tương lai là khác. Có hai bộ dữ liệu để thử.', en: 'Segment C starts exactly like B — the same candles before the decision. Only the future differs. Two datasets.' },
  }
  return (
    <section id="ch5" data-chapter="ch5" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 5', en: 'Chapter 5' })} title={{ vi: 'Cùng một bối cảnh, ba quyết định', en: 'One context, three decisions' }}
        lead={{ vi: 'Giống như lúc giao dịch thật: bạn không biết tương lai. Biểu đồ BTC giả lập dừng lại ở hiện tại, giữa hỗ trợ 98–100 (phe bò đỡ) và kháng cự 110–112 (phe gấu chặn). Bạn quyết định trước, rồi mới được xem các cây nến tiếp theo.', en: 'Just like real trading: you don’t know the future. The simulated BTC chart stops at the present, between support 98–100 (bulls defend) and resistance 110–112 (bears defend). You decide first, then reveal the next candles.' }} />
      <Block className="lab-wrap">
        <div className="row between">
          <Seg label={t({ vi: 'Đoạn', en: 'Segment' })} value={seg} onChange={setSeg}
            opts={[{ v: 'A', l: { vi: 'Đoạn A', en: 'Segment A' } }, { v: 'B', l: { vi: 'Đoạn B', en: 'Segment B' } }, { v: 'C', l: { vi: 'Đoạn C', en: 'Segment C' } }]} />
          {seg === 'C' && <Seg label={t({ vi: 'Bộ dữ liệu', en: 'Dataset' })} value={cset} onChange={setCset}
            opts={[{ v: 'C1', l: { vi: 'C1: không đủ điều kiện', en: 'C1: condition never met' } }, { v: 'C2', l: { vi: 'C2: vào rồi bị báo sai', en: 'C2: entered, then wrong' } }]} />}
        </div>
        <p className="lead small">{t(intro[seg])}</p>
        <div className="tags-legend">
          <span className="tag obs">{t({ vi: 'Đã quan sát', en: 'Observed' })}</span> {t({ vi: 'giá đã làm gì', en: 'what price did' })}
          <span className="tag scn">{t({ vi: 'Kịch bản', en: 'Scenario' })}</span> {t({ vi: 'điều kiện và khả năng đang xét', en: 'conditions and possibilities being considered' })}
        </div>
        <Lab key={sk} sk={sk} />
      </Block>
    </section>
  )
}
