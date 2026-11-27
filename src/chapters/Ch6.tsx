import { useState } from 'react'
import { useFmt, useLang, useT, type TS } from '../lib/i18n'
import { Chart } from '../components/Chart'
import { Block, ChapterHead } from '../components/ui'
import * as D from '../data/series'

export function calcRisk(balance: number, risk: number, entry: number, stop: number, target: number) {
  const errors: TS[] = []
  const warns: TS[] = []
  const bad = (x: number) => !Number.isFinite(x) || x <= 0
  if (bad(balance)) errors.push({ vi: 'Số dư phải là số lớn hơn 0.', en: 'Balance must be a number above 0.' })
  if (bad(risk)) errors.push({ vi: 'Khoản chịu rủi ro phải lớn hơn 0.', en: 'Risk amount must be above 0.' })
  if (!bad(balance) && !bad(risk) && risk > balance) errors.push({ vi: 'Khoản chịu rủi ro không thể lớn hơn số dư.', en: 'Risk can’t exceed the balance.' })
  if (bad(entry) || bad(stop) || bad(target)) errors.push({ vi: 'Giá vào, giá dừng và giá tham chiếu phải lớn hơn 0.', en: 'Entry, stop and target must be above 0.' })
  const dist = Math.abs(entry - stop)
  if (!bad(entry) && !bad(stop) && dist === 0) errors.push({ vi: 'Giá dừng trùng giá vào: khoảng dừng bằng 0 nên không tính được quy mô.', en: 'Stop equals entry: the stop distance is 0, so size can’t be calculated.' })
  if (errors.length) return { errors, warns }
  const long = stop < entry
  const reward = long ? target - entry : entry - target
  if (reward <= 0) warns.push({ vi: 'Giá tham chiếu nằm sai phía so với hướng lệnh (dựa trên vị trí điểm dừng), nên R:R không có ý nghĩa.', en: 'The target is on the wrong side for this direction (implied by the stop), so R:R is meaningless.' })
  const size = risk / dist
  const notional = size * entry
  if (notional > balance) warns.push({ vi: 'Giá trị danh nghĩa của vị thế lớn hơn số dư. Quy mô theo rủi ro khác với khả năng mua thực tế, quy cách hợp đồng hay yêu cầu ký quỹ.', en: 'The position’s notional value exceeds the balance. Risk-based size is different from what you can actually buy, contract specs or margin requirements.' })
  if (risk / balance > 0.05) warns.push({ vi: 'Khoản rủi ro lớn hơn 5% số dư — hãy chắc đó là con số bạn chủ định.', en: 'Risk is above 5% of the balance — make sure that is intentional.' })
  return { errors, warns, long, dist, size, reward, rr: reward / dist, notional, riskPct: risk / balance, rewardTotal: size * reward }
}

function Num({ label, v, set, unit }: { label: string; v: string; set: (s: string) => void; unit?: string }) {
  return (
    <label className="num">
      <span>{label}</span>
      <span className="num-in">
        <input type="text" inputMode="decimal" value={v} onChange={(e) => set(e.target.value)} />
        {unit && <em>{unit}</em>}
      </span>
    </label>
  )
}
const parse = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'))

function Calculator() {
  const t = useT()
  const fmt = useFmt()
  const [f, setF] = useState({ balance: '1000', risk: '10', entry: '102', stop: '98', target: '110' })
  const set = (k: keyof typeof f) => (v: string) => setF((s) => ({ ...s, [k]: v }))
  const n = { balance: parse(f.balance), risk: parse(f.risk), entry: parse(f.entry), stop: parse(f.stop), target: parse(f.target) }
  const r = calcRisk(n.balance, n.risk, n.entry, n.stop, n.target)
  const ok = !r.errors.length && 'size' in r
  const levels = ok ? [n.target, n.entry, n.stop] : []
  const lo = Math.min(97, ...levels), hi = Math.max(112, ...levels)
  const pad = (hi - lo) * 0.08
  return (
    <div className="calc">
      <div className="calc-in">
        <Num label={t({ vi: 'Số dư', en: 'Balance' })} v={f.balance} set={set('balance')} unit="USD" />
        <Num label={t({ vi: 'Khoản chịu rủi ro dự kiến', en: 'Planned risk' })} v={f.risk} set={set('risk')} unit="USD" />
        <Num label={t({ vi: 'Giá vào', en: 'Entry' })} v={f.entry} set={set('entry')} />
        <Num label={t({ vi: 'Giá dừng', en: 'Stop' })} v={f.stop} set={set('stop')} />
        <Num label={t({ vi: 'Giá tham chiếu để thoát', en: 'Reference exit' })} v={f.target} set={set('target')} />
        <button className="btn ghost sm" onClick={() => setF({ balance: '1000', risk: '10', entry: '102', stop: '98', target: '110' })}>↺ {t({ vi: 'Về ví dụ gốc', en: 'Reset example' })}</button>
      </div>
      <div className="calc-out" aria-live="polite">
        {r.errors.map((e, i) => <p key={i} className="err">⚠ {t(e)}</p>)}
        {ok && (
          <>
            <dl>
              <dt>{t({ vi: 'Hướng (suy từ vị trí điểm dừng)', en: 'Direction (from stop placement)' })}</dt><dd>{r.long ? t({ vi: 'Mua (dừng bên dưới)', en: 'Long (stop below)' }) : t({ vi: 'Bán (dừng bên trên)', en: 'Short (stop above)' })}</dd>
              <dt>{t({ vi: 'Khoảng dừng mỗi đơn vị', en: 'Stop distance per unit' })}</dt><dd>{fmt(r.dist!, 4)} USD</dd>
              <dt>{t({ vi: 'Quy mô theo rủi ro', en: 'Risk-based size' })}</dt><dd><b>{fmt(r.size!, 4)}</b> {t({ vi: 'đơn vị', en: 'units' })} <small>({fmt(n.risk, 2)} ÷ {fmt(r.dist!, 4)})</small></dd>
              <dt>{t({ vi: 'Rủi ro so với số dư', en: 'Risk vs balance' })}</dt><dd>{fmt(r.riskPct! * 100, 2)}%</dd>
              <dt>{t({ vi: 'Phần thưởng dự kiến mỗi đơn vị', en: 'Expected reward per unit' })}</dt><dd>{fmt(r.reward!, 4)} USD</dd>
              <dt>R:R</dt><dd><b>{r.reward! > 0 ? `${fmt(r.rr!, 2)}R` : '—'}</b> <small>{r.reward! > 0 && `≈ ${fmt(r.rewardTotal!, 2)} USD`}</small></dd>
              <dt>{t({ vi: 'Giá trị danh nghĩa', en: 'Notional value' })}</dt><dd>{fmt(r.notional!, 2)} USD</dd>
            </dl>
            {r.warns.map((w, i) => <p key={i} className="warn">• {t(w)}</p>)}
            <p className="small muted">{t({ vi: 'Quy ước: số liệu trước phí và trượt giá. Quy mô làm tròn 4 chữ số thập phân, R:R làm tròn 2 chữ số. Chỉ để học cách tính.', en: 'Convention: before fees and slippage. Size rounded to 4 decimals, R:R to 2. For learning the arithmetic only.' })}</p>
          </>
        )}
      </div>
      <div className="calc-chart">
        <Chart label={t({ vi: 'Giá vào, giá dừng và giá tham chiếu trên biểu đồ', en: 'Entry, stop and target on the chart' })}
          candles={[...D.BC_HISTORY, ...D.B_FUTURE.slice(0, 2)]} y0={lo - pad} y1={hi + pad} height={300}
          levels={ok ? [
            { price: n.target, label: t({ vi: 'Tham chiếu', en: 'Target' }), tone: 'up' },
            { price: n.entry, label: t({ vi: 'Vào', en: 'Entry' }), tone: 'gold', dash: false },
            { price: n.stop, label: t({ vi: 'Dừng = 1R', en: 'Stop = 1R' }), tone: 'warn' },
          ] : []} />
      </div>
    </div>
  )
}

const JOURNAL: TS[] = [
  { vi: 'Tài sản và khung thời gian', en: 'Asset and timeframe' },
  { vi: 'Cấu trúc', en: 'Structure' },
  { vi: 'Vùng giá đang quan sát', en: 'Zone being watched' },
  { vi: 'Điều giá đã làm', en: 'What price did' },
  { vi: 'Điều kiện để xem xét vào', en: 'Condition to consider entry' },
  { vi: 'Chỗ báo sai (điểm vô hiệu)', en: '“Wrong if” point (invalidation)' },
  { vi: 'Rủi ro dự kiến và quy mô', en: 'Planned risk and size' },
  { vi: 'Điều kiện đứng ngoài', en: 'Stay-out condition' },
  { vi: 'Ảnh trước và sau', en: 'Before and after screenshots' },
  { vi: 'Tôi có làm đúng kế hoạch không?', en: 'Did I follow the plan?' },
]

async function copyText(s: string) {
  try { await navigator.clipboard.writeText(s); return true } catch {
    const ta = document.createElement('textarea')
    ta.value = s
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  }
}

function Journal() {
  const t = useT()
  const { lang } = useLang()
  const [vals, setVals] = useState<string[]>(() => JOURNAL.map(() => ''))
  const [msg, setMsg] = useState('')
  const text = JOURNAL.map((j, i) => `- ${j[lang]}${j[lang].endsWith('?') ? '' : ':'} ${vals[i]}`.trimEnd()).join('\n')
  return (
    <div className="journal">
      <div className="journal-fields">
        {JOURNAL.map((j, i) => (
          <label key={i}>
            <span>{t(j)}</span>
            <input type="text" value={vals[i]} onChange={(e) => setVals((v) => v.map((x, k) => (k === i ? e.target.value : x)))} />
          </label>
        ))}
      </div>
      <div className="journal-preview">
        <pre>{text}</pre>
        <div className="row">
          <button className="btn primary" onClick={async () => setMsg((await copyText(text)) ? t({ vi: 'Đã sao chép ✓', en: 'Copied ✓' }) : t({ vi: 'Không sao chép được — hãy bôi đen và sao chép thủ công.', en: 'Copy failed — select and copy manually.' }))}>
            {t({ vi: 'Sao chép', en: 'Copy' })}
          </button>
          <button className="btn ghost" onClick={() => { setVals(JOURNAL.map(() => '')); setMsg('') }}>{t({ vi: 'Xoá nội dung', en: 'Clear' })}</button>
          <span className="copied" aria-live="polite">{msg}</span>
        </div>
      </div>
    </div>
  )
}

export function Ch6() {
  const t = useT()
  return (
    <section id="ch6" data-chapter="ch6" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 6', en: 'Chapter 6' })} title={{ vi: 'Rủi ro và nhật ký thực hành', en: 'Risk and a practice journal' }}
        lead={{ vi: 'Trước khi vào lệnh, hãy biết mình có thể mất bao nhiêu. Ví dụ giả lập: có 1.000 USD, chấp nhận mất tối đa 10 USD, mua ở 102, cắt lỗ ở 98.', en: 'Before entering, know how much you could lose. Simulated example: 1,000 USD account, willing to lose at most 10 USD, buy at 102, stop-loss at 98.' }} />
      <Block className="risk-explain">
        <ol className="calc-steps">
          <li>{t({ vi: 'Chênh lệch giữa giá vào và điểm dừng: 102 − 98 = 4 USD mỗi đơn vị.', en: 'Distance from entry to stop: 102 − 98 = 4 USD per unit.' })}</li>
          <li>{t({ vi: 'Quy mô theo khoản rủi ro: 10 ÷ 4 = 2,5 đơn vị, trước phí và trượt giá.', en: 'Size from the risk amount: 10 ÷ 4 = 2.5 units, before fees and slippage.' })}</li>
          <li>{t({ vi: 'Nếu giá tham chiếu để thoát là 110: phần thưởng 8 USD mỗi đơn vị = 2 lần khoảng dừng, tức 2R trước chi phí.', en: 'With a reference exit at 110: reward 8 USD per unit = twice the stop distance, i.e. 2R before costs.' })}</li>
        </ol>
        <ul className="facts">
          <li>{t({ vi: '1R = số tiền bạn chấp nhận mất nếu sai — ở đây 10 USD. “2R” nghĩa là lời gấp đôi số đó.', en: '1R = the amount you accept losing if wrong — here 10 USD. “2R” means a gain of twice that.' })}</li>
          <li>{t({ vi: 'Điểm dừng (cắt lỗ) đặt ở chỗ báo sai của ý tưởng, không đặt theo số tiền mình thích mất.', en: 'The stop (stop-loss) goes at the idea’s “wrong if” point, not where the money feels comfortable.' })}</li>
          <li>{t({ vi: 'Quy mô vị thế được tính sau khi đã có điểm dừng.', en: 'Position size is calculated after the stop is set.' })}</li>
          <li>{t({ vi: 'Phí và trượt giá có thể làm mức lỗ thực tế khác dự kiến.', en: 'Fees and slippage can make the real loss differ from the plan.' })}</li>
        </ul>
      </Block>
      <Block><Calculator /></Block>
      <Block>
        <h3>{t({ vi: 'Mẫu nhật ký', en: 'Journal template' })}</h3>
        <p className="muted">{t({ vi: 'Điền nếu muốn, rồi bấm “Sao chép” để dán vào ghi chú của bạn.', en: 'Fill it in if you like, then press “Copy” to paste into your notes.' })}</p>
        <Journal />
      </Block>
    </section>
  )
}
