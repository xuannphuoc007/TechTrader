import { useRef, useState } from 'react'
import { useFmt, useT, type TS } from '../lib/i18n'
import { Chart, type ChartHL, type ChartZone } from '../components/Chart'
import { Block, ChapterHead, Quiz, Seg } from '../components/ui'
import { dom, useSwingMarks } from './Ch2'
import { useZones } from './Ch3'
import { PIN_DOMAIN, PIN_MID, PIN_SUP, PIN_MID_ZONES, SUP, Q1, QUIZ_UP, SR_RANGE, UPTREND, BRK_HISTORY, BRK_HELD } from '../data/series'
import { pinBar, engulfing, doji, insideBar, type Candle } from '../lib/candles'

export function Ch7() {
  const t = useT()
  const fmt = useFmt()
  const swings = useSwingMarks()
  const [res, setRes] = useState<Record<number, boolean>>({})
  const [practice, setPractice] = useState(false)
  const pRef = useRef<HTMLDivElement>(null)
  const ans = (k: number) => (ok: boolean) => setRes((r) => ({ ...r, [k]: ok }))
  const nAns = Object.keys(res).length
  const nOk = Object.values(res).filter(Boolean).length
  const q4ctx = [...PIN_SUP]
  return (
    <section id="ch7" data-chapter="ch7" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 7', en: 'Chapter 7' })} title={{ vi: 'Bài kiểm tra cuối', en: 'Final check' }}
        lead={{ vi: 'Năm câu, mỗi lựa chọn có phản hồi riêng.', en: 'Five questions, each option with its own feedback.' }} />
      <Block className="final">
        <div className="fq fq-split">
          <h4>1</h4>
          <Chart label={t({ vi: 'Cây nến cho câu 1', en: 'Candle for question 1' })} candles={[Q1]} y0={100} y1={110} tick={1} height={380} xFrom={-1.6} xTo={1.6} />
          <Quiz q={{ vi: 'Đọc OHLC của cây nến này.', en: 'Read this candle’s OHLC.' }} onAnswer={ans(1)} opts={[
            { text: { vi: 'O 106 · H 109 · L 101 · C 103', en: 'O 106 · H 109 · L 101 · C 103' }, ok: true, fb: { vi: 'Nến giảm (thân đặc): mở ở đầu trên thân 106, đóng ở đầu dưới 103; râu kéo tới 109 và 101.', en: 'Down candle (solid body): opens at the top of the body, 106, closes at the bottom, 103; wicks reach 109 and 101.' } },
            { text: { vi: 'O 103 · H 109 · L 101 · C 106', en: 'O 103 · H 109 · L 101 · C 106' }, fb: { vi: 'Đó là cách đọc nến tăng. Thân đặc đỏ ▼ nghĩa là đóng thấp hơn mở.', en: 'That’s how you’d read an up candle. A solid coral ▼ body means it closed below the open.' } },
            { text: { vi: 'O 106 · H 108 · L 102 · C 103', en: 'O 106 · H 108 · L 102 · C 103' }, fb: { vi: 'Đỉnh và đáy phải đọc ở đầu râu, không phải gần đầu râu: 109 và 101.', en: 'Read high and low at the wick tips: 109 and 101.' } },
            { text: { vi: 'O 109 · H 106 · L 103 · C 101', en: 'O 109 · H 106 · L 103 · C 101' }, fb: { vi: 'H luôn là giá cao nhất, L luôn là giá thấp nhất — cách đọc này đảo chỗ râu và thân.', en: 'H is always the highest price and L the lowest — this mixes up wicks and body.' } },
          ]} />
        </div>
        <div className="fq fq-split">
          <h4>2</h4>
          <Chart label={t({ vi: 'Biểu đồ cho câu 2', en: 'Chart for question 2' })} candles={QUIZ_UP} {...dom(QUIZ_UP)} height={260} marks={res[2] !== undefined ? swings(QUIZ_UP) : []} />
          <Quiz q={{ vi: 'Theo quy tắc 2 nến mỗi bên, đây là cấu trúc gì?', en: 'Using the 2-candles-each-side rule, what structure is this?' }} onAnswer={ans(2)} opts={[
            { text: { vi: 'Tăng (HH, HL)', en: 'Up (HH, HL)' }, ok: true, fb: { vi: 'Hai đỉnh cao dần (HH) và một đáy cao hơn (HL) đã được xác nhận.', en: 'Rising highs (HH) and a higher low (HL) are confirmed.' } },
            { text: { vi: 'Giảm (LH, LL)', en: 'Down (LH, LL)' }, fb: { vi: 'Mỗi đỉnh mới đều cao hơn đỉnh trước — ngược với xu hướng giảm.', en: 'Each new high is above the last — the opposite of a downtrend.' } },
            { text: { vi: 'Đi ngang', en: 'Range' }, fb: { vi: 'Giá không quay về các mức cũ mà nâng dần lên.', en: 'Price doesn’t return to old levels; it steps higher.' } },
            { text: { vi: 'Chưa đủ dữ kiện', en: 'Not enough data' }, fb: { vi: 'Đã có ba đỉnh và hai đáy được xác nhận — đủ để đọc.', en: 'Three highs and two lows are confirmed — enough to read.' } },
          ]} />
        </div>
        <div className="fq">
          <h4>3</h4>
          <div className="grid2">
            <Chart label="1" candles={PIN_MID} {...PIN_DOMAIN} height={200} title="1" zones={[PIN_MID_ZONES.res, PIN_MID_ZONES.sup]} hls={[{ i: PIN_MID.length - 1, mode: 'range' }]} />
            <Chart label="2" candles={q4ctx} {...PIN_DOMAIN} height={200} title="2" zones={[SUP]} hls={[{ i: q4ctx.length - 1, mode: 'range' }]} />
          </div>
          <Quiz q={{ vi: 'Pin bar nào có bối cảnh hỗ trợ rõ hơn, và vì sao?', en: 'Which pin bar has the clearer support context, and why?' }} onAnswer={ans(3)} opts={[
            { text: { vi: 'Biểu đồ 2 — giá chọc dưới hỗ trợ rồi đóng lại trên vùng.', en: 'Chart 2 — price dipped below support and closed back above.' }, ok: true, fb: { vi: 'Hai cây nến có cùng OHLC; khác biệt nằm ở vị trí.', en: 'Both candles share the same OHLC; the difference is location.' } },
            { text: { vi: 'Biểu đồ 1 — râu dài hơn.', en: 'Chart 1 — the wick is longer.' }, fb: { vi: `Hai râu dài bằng nhau: cùng O ${fmt(PIN_SUP.at(-1)!.o)}, L ${fmt(PIN_SUP.at(-1)!.l)}.`, en: `The wicks are identical: same O ${fmt(PIN_SUP.at(-1)!.o)}, L ${fmt(PIN_SUP.at(-1)!.l)}.` } },
            { text: { vi: 'Như nhau, vì hình dáng giống nhau.', en: 'The same, because the shape is the same.' }, fb: { vi: 'Hình dáng giống nhau, nhưng chỉ biểu đồ 2 có vùng hỗ trợ bị kiểm tra.', en: 'Same shape, but only chart 2 tests a support zone.' } },
          ]} />
        </div>
        <div className="fq">
          <h4>4</h4>
          <Quiz q={{ vi: 'Câu nào là dữ kiện (không phải suy đoán)?', en: 'Which statement is a fact (not a guess)?' }} onAnswer={ans(4)} opts={[
            { text: { vi: 'Nến vừa đóng ở 100,6, phía trên vùng hỗ trợ 98–100.', en: 'The candle just closed at 100.6, above support 98–100.' }, ok: true, fb: { vi: 'Đây là điều có thể kiểm tra trực tiếp trên biểu đồ.', en: 'You can check this directly on the chart.' } },
            { text: { vi: 'Phe gấu đã hết sức.', en: 'The bears are exhausted.' }, fb: { vi: 'Biểu đồ không cho thấy phe nào “hết sức”. Đây là đoán.', en: 'The chart doesn’t show anyone running out of strength. That’s a guess.' } },
            { text: { vi: 'Giá sẽ hồi lên 110.', en: 'Price will bounce to 110.' }, fb: { vi: 'Đây là dự đoán về tương lai.', en: 'That’s a forecast.' } },
            { text: { vi: 'Cá mập đang gom hàng.', en: 'Whales are accumulating.' }, fb: { vi: 'Không có gì trên biểu đồ nến cho biết ai đang mua.', en: 'Nothing on a candle chart shows who is buying.' } },
          ]} />
        </div>
        <div className="fq">
          <h4>5</h4>
          <Quiz q={{ vi: 'Bạn đã có chỗ báo sai hợp lý, nhưng giá bây giờ cách chỗ đó quá xa, nên nếu sai sẽ mất nhiều hơn mức bạn định. Nên làm gì?', en: 'You have a sensible invalidation point, but the current price makes the stop too wide for your planned risk. What should you do?' }} onAnswer={ans(5)} opts={[
            { text: { vi: 'Tính lại quy mô theo khoảng dừng thật; nếu quy mô quá nhỏ hoặc không còn hợp kế hoạch thì đứng ngoài.', en: 'Recalculate size from the real stop distance; if size gets too small or no longer fits the plan, stay out.' }, ok: true, fb: { vi: 'Điểm dừng giữ nguyên ở nơi ý tưởng sai; thứ thay đổi là quy mô — hoặc quyết định không vào.', en: 'The stop stays where the idea is wrong; what changes is size — or the decision not to enter.' } },
            { text: { vi: 'Kéo điểm dừng lại gần cho vừa mức rủi ro.', en: 'Move the stop closer so it fits the risk.' }, fb: { vi: 'Khi đó điểm dừng không còn gắn với nơi ý tưởng mất hiệu lực.', en: 'Then the stop no longer marks where the idea is invalidated.' } },
            { text: { vi: 'Giữ quy mô cũ, chấp nhận rủi ro lớn hơn kế hoạch.', en: 'Keep the original size and accept more risk than planned.' }, fb: { vi: 'Như vậy là phá kế hoạch rủi ro đã viết trước.', en: 'That breaks the risk plan you wrote in advance.' } },
            { text: { vi: 'Bỏ điểm dừng, theo dõi bằng mắt.', en: 'Drop the stop and watch it manually.' }, fb: { vi: 'Không còn mốc rủi ro xác định trước.', en: 'There’s no predefined risk point anymore.' } },
          ]} />
        </div>
        <p className="score big" aria-live="polite">{t({ vi: 'Đã trả lời', en: 'Answered' })} {nAns}/5 · {t({ vi: 'đúng ở lần chọn gần nhất', en: 'correct on latest pick' })}: {nOk}</p>
      </Block>

      <Block className="checklist">
        <h3>{t({ vi: 'Checklist trước mỗi biểu đồ', en: 'Checklist before every chart' })}</h3>
        <ol>
          <li>{t({ vi: 'Giá đang ở đâu?', en: 'Where is price?' })}</li>
          <li>{t({ vi: 'Cấu trúc trên khung mình đang đọc là gì?', en: 'What is the structure on the timeframe I’m reading?' })}</li>
          <li>{t({ vi: 'Nến vừa đóng cho mình biết điều gì?', en: 'What does the candle that just closed tell me?' })}</li>
          <li>{t({ vi: 'Điều gì phải xảy ra để mình vào, và điều gì cho thấy mình sai?', en: 'Which condition confirms or invalidates the idea?' })}</li>
          <li>{t({ vi: 'Mức rủi ro và khoảng trống tới vùng đối diện có phù hợp với kế hoạch?', en: 'Do the risk and the room to the opposite zone fit the plan?' })}</li>
          <li>{t({ vi: 'Nếu chưa rõ, mình sẽ chờ điều gì?', en: 'If it’s unclear, what am I waiting for?' })}</li>
        </ol>
        <p className="sign">Jimmie – Crypto Odds · {t({ vi: 'Đọc vị trí trước, đọc cây nến sau.', en: 'Read the location first, then the candle.' })}</p>
      </Block>
      <div className="row center">
        <button className="btn primary lg" aria-expanded={practice} onClick={() => { setPractice(true); requestAnimationFrame(() => pRef.current?.scrollIntoView({ block: 'start' })) }}>
          {t({ vi: 'Luyện lại với biểu đồ ẩn nến', en: 'Practise with hidden candles' })}
        </button>
      </div>
      <div ref={pRef}>{practice && <Practice />}</div>
    </section>
  )
}

const SETS: { id: string; name: TS; cs: Candle[]; zones: 'sr' | 'res' | 'none'; start: number }[] = [
  { id: 'p1', name: { vi: 'Bài 1: vùng đi ngang', en: 'Set 1: range' }, cs: SR_RANGE, zones: 'sr', start: 6 },
  { id: 'p2', name: { vi: 'Bài 2: xu hướng tăng', en: 'Set 2: uptrend' }, cs: UPTREND, zones: 'none', start: 6 },
  { id: 'p3', name: { vi: 'Bài 3: phá kháng cự', en: 'Set 3: breakout' }, cs: [...BRK_HISTORY, ...BRK_HELD], zones: 'res', start: 4 },
]

function Practice() {
  const t = useT()
  const Z = useZones()
  const swings = useSwingMarks()
  const [set, setSet] = useState('p1')
  const S = SETS.find((s) => s.id === set)!
  const [n, setN] = useState(S.start)
  const [notes, setNotes] = useState(true)
  const [guess, setGuess] = useState('')
  const pick = (id: string) => { setSet(id); setN(SETS.find((s) => s.id === id)!.start); setGuess('') }
  const cs = S.cs
  const zones: ChartZone[] = !notes ? [] : S.zones === 'sr' ? [Z.res(), Z.sup()] : S.zones === 'res' ? [Z.res()] : []
  const hls: ChartHL[] = []
  if (notes) {
    for (let i = 0; i < n; i++) {
      const c = cs[i]
      const p = pinBar(c)
      if (p) hls.push({ i, mode: 'range', tone: 'cyan', text: 'pin' })
      else if (i > 0 && engulfing(cs[i - 1], c)) hls.push({ i, mode: 'body', tone: 'cyan', text: 'eng' })
      else if (i > 0 && insideBar(cs[i - 1], c)) hls.push({ i, mode: 'range', tone: 'cyan', text: 'IB' })
      else if (doji(c)) hls.push({ i, mode: 'body', tone: 'cyan', text: 'doji' })
    }
  }
  const d = dom(cs)
  const y0 = Math.min(d.y0, S.zones !== 'none' ? 94 : d.y0), y1 = Math.max(d.y1, S.zones === 'res' ? 120 : d.y1)
  return (
    <Block className="practice">
      <h3 id="practice">{t({ vi: 'Thực hành: biểu đồ ẩn nến', en: 'Practice: hidden candles' })}</h3>
      <p className="muted">{t({ vi: 'Trước khi hiện cây tiếp theo, tự trả lời checklist ở trên. Phím → cũng hiện thêm một nến khi khung này đang được chọn.', en: 'Before revealing the next candle, answer the checklist above. The → key also reveals one candle while this panel is focused.' })}</p>
      <div className="row between">
        <Seg label={t({ vi: 'Bộ dữ liệu', en: 'Dataset' })} value={set} onChange={pick} opts={SETS.map((s) => ({ v: s.id, l: s.name }))} />
        <span className="muted">{t({ vi: 'Nến', en: 'Candle' })} {n}/{cs.length}</span>
      </div>
      <div tabIndex={0} className="practice-chart" aria-label={t({ vi: 'Biểu đồ thực hành, dùng phím mũi tên phải để hiện nến', en: 'Practice chart, press right arrow to reveal a candle' })}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); setN((x) => Math.min(cs.length, x + 1)) } else if (e.key === 'ArrowLeft') { e.preventDefault(); setN((x) => Math.max(1, x - 1)) } }}>
        <Chart label={t(S.name)} candles={cs} show={n} slots={cs.length} y0={y0} y1={y1} height={420} lastTag future
          zones={zones} marks={notes ? swings(cs, n) : []} hls={hls} />
      </div>
      <div className="row">
        <button className="btn primary" onClick={() => setN((x) => Math.min(cs.length, x + 1))} disabled={n >= cs.length}>{t({ vi: 'Hiện nến tiếp theo', en: 'Show next candle' })}</button>
        <button className="btn ghost" onClick={() => setN(S.start)}>↺ {t({ vi: 'Quay lại từ đầu', en: 'Start over' })}</button>
        <button className="btn ghost" aria-pressed={notes} onClick={() => setNotes((v) => !v)}>{notes ? t({ vi: 'Tắt chú thích', en: 'Hide notes' }) : t({ vi: 'Bật chú thích', en: 'Show notes' })}</button>
      </div>
      <label className="guess">
        <span>{t({ vi: 'Ghi chú của tôi (không bắt buộc)', en: 'My note (optional)' })}</span>
        <textarea rows={2} value={guess} onChange={(e) => setGuess(e.target.value)} placeholder={t({ vi: 'Giá đang ở đâu? Mình chờ điều gì?', en: 'Where is price? What am I waiting for?' })} />
      </label>
      <p className="small muted">{t({ vi: 'Chú thích chỉ gắn nhãn đỉnh đáy đã đủ 2 nến xác nhận và các mẫu nến theo quy ước của bài, trên những cây đã hiện.', en: 'Notes only label swings already confirmed by 2 candles and patterns by the lesson’s conventions, on revealed candles only.' })}</p>
    </Block>
  )
}
