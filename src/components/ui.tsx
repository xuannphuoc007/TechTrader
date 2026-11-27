import { useState, type ReactNode } from 'react'
import { useT, type T, type TS } from '../lib/i18n'

export function Seg<V extends string>({ value, onChange, opts, label }: {
  value: V; onChange: (v: V) => void; opts: { v: V; l: TS }[]; label: string
}) {
  const t = useT()
  return (
    <div className="seg" role="group" aria-label={label}>
      {opts.map((o) => (
        <button key={o.v} className={value === o.v ? 'on' : ''} aria-pressed={value === o.v} onClick={() => onChange(o.v)}>{t(o.l)}</button>
      ))}
    </div>
  )
}

export function Obs({ children }: { children: ReactNode }) {
  const t = useT()
  return <p className="tagline obs"><span className="tag obs">{t({ vi: 'Đã quan sát', en: 'Observed' })}</span>{children}</p>
}
export function Scn({ children }: { children: ReactNode }) {
  const t = useT()
  return <p className="tagline scn"><span className="tag scn">{t({ vi: 'Kịch bản', en: 'Scenario' })}</span>{children}</p>
}

export type QOpt = { text: T; ok?: boolean; fb: T }

export function Quiz({ q, opts, onAnswer, compact }: { q: T; opts: QOpt[]; onAnswer?: (ok: boolean, i: number) => void; compact?: boolean }) {
  const t = useT()
  const [pick, setPick] = useState<number | null>(null)
  const chosen = pick === null ? null : opts[pick]
  return (
    <div className={`quiz ${compact ? 'compact' : ''}`}>
      <p className="quiz-q">{t(q)}</p>
      <div className="quiz-opts">
        {opts.map((o, i) => (
          <button key={i} className={`opt ${pick === i ? (o.ok ? 'right' : 'wrong') : ''}`} aria-pressed={pick === i}
            onClick={() => { setPick(i); onAnswer?.(!!o.ok, i) }}>
            <span className="opt-key">{String.fromCharCode(65 + i)}</span>
            <span>{t(o.text)}</span>
            {pick === i && <span className="opt-mark" aria-hidden>{o.ok ? '✓' : '✗'}</span>}
          </button>
        ))}
      </div>
      <div className="quiz-fb" aria-live="polite">
        {chosen && (
          <div className={`fb ${chosen.ok ? 'right' : 'wrong'}`}>
            <b>{chosen.ok ? t({ vi: 'Đúng.', en: 'Correct.' }) : t({ vi: 'Chưa đúng.', en: 'Not quite.' })}</b> {t(chosen.fb)}
            {!chosen.ok && <button className="link" onClick={() => setPick(null)}>{t({ vi: 'Chọn lại', en: 'Try again' })}</button>}
          </div>
        )}
      </div>
    </div>
  )
}

export function ChapterHead({ n, title, lead }: { n: string; title: T; lead?: T }) {
  const t = useT()
  return (
    <header className="ch-head" data-anchor="block" data-reveal>
      <div className="ch-n">{n}</div>
      <h2>{t(title)}</h2>
      {lead && <p className="lead">{t(lead)}</p>}
    </header>
  )
}

export function Block({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={`block ${className ?? ''}`} data-anchor="block" data-reveal>{children}</div>
}
