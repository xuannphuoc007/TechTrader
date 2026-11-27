import { useEffect, useState } from 'react'
import { useLang, useT, type TS } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { stepTop } from './Scrolly'

export const CHAPTERS: { id: string; n: string; name: TS }[] = [
  { id: 'hero', n: '', name: { vi: 'Mở đầu', en: 'Intro' } },
  { id: 'why', n: '0', name: { vi: 'Vì sao', en: 'Why' } },
  { id: 'ch1', n: '1', name: { vi: 'Cây nến', en: 'Candle' } },
  { id: 'ch2', n: '2', name: { vi: 'Cấu trúc', en: 'Structure' } },
  { id: 'ch3', n: '3', name: { vi: 'Vùng giá', en: 'Zones' } },
  { id: 'ch4', n: '4', name: { vi: 'Mẫu nến', en: 'Patterns' } },
  { id: 'ch5', n: '5', name: { vi: 'Ba quyết định', en: 'Decisions' } },
  { id: 'ch6', n: '6', name: { vi: 'Rủi ro', en: 'Risk' } },
  { id: 'ch7', n: '7', name: { vi: 'Kiểm tra', en: 'Final quiz' } },
]

const HEADER = 64
const smooth = (): ScrollBehavior => (document.documentElement.dataset.motion === 'reduce' ? 'auto' : 'smooth')

export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  scrollTo({ top: el.getBoundingClientRect().top + scrollY - HEADER + 1, behavior: smooth() })
  el.setAttribute('tabindex', '-1')
  el.focus({ preventScroll: true })
}

function anchors() {
  return [...document.querySelectorAll<HTMLElement>('[data-anchor]')].filter((el) => el.offsetParent !== null)
}
const alignY = (el: HTMLElement) => (el.dataset.anchor === 'step' ? stepTop(el) : HEADER + 16)
function currentAnchor(list: HTMLElement[]) {
  let cur = -1
  list.forEach((el, i) => { if (el.getBoundingClientRect().top <= alignY(el) + 12) cur = i })
  return cur
}
function goAnchor(delta: number) {
  const list = anchors()
  const cur = currentAnchor(list)
  const el = list[Math.max(0, Math.min(list.length - 1, cur + delta))]
  if (el) scrollTo({ top: el.getBoundingClientRect().top + scrollY - alignY(el), behavior: smooth() })
}

function useCurrentChapter() {
  const [cur, setCur] = useState(0)
  const [prog, setProg] = useState(0)
  useEffect(() => {
    let raf = 0
    const f = () => {
      raf = 0
      let c = 0
      CHAPTERS.forEach((ch, i) => {
        const el = document.getElementById(ch.id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) c = i
      })
      setCur(c)
      const max = document.documentElement.scrollHeight - innerHeight
      setProg(max > 0 ? scrollY / max : 0)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(f) }
    f()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on) }
  }, [])
  return { cur, prog }
}

/** Scroll-scrubbed reveal: elements with [data-reveal] slide/fade in as they enter, and reverse on the way back. */
export function useRevealEngine() {
  useEffect(() => {
    let raf = 0
    const run = () => {
      raf = 0
      const reduce = document.documentElement.dataset.motion === 'reduce'
      const vh = innerHeight
      document.querySelectorAll<HTMLElement>('[data-reveal]').forEach((el) => {
        const r = el.getBoundingClientRect()
        const v = reduce ? 1 : Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.32)))
        el.style.setProperty('--rv', v.toFixed(3))
      })
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(run) }
    run()
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    const mo = new MutationObserver(on)
    mo.observe(document.body, { childList: true, subtree: true })
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); mo.disconnect() }
  }, [])
}

export function Header() {
  const t = useT()
  const { lang, setLang } = useLang()
  const { cur, prog } = useCurrentChapter()
  return (
    <header className="top">
      <div className="top-row">
        <button className="brand" onClick={() => scrollToId('hero')}>
          <span className="brand-mark" aria-hidden>▮</span>
          <span className="brand-name">Jimmie <em>– Crypto Odds</em></span>
        </button>
        <nav className="chapters" aria-label={t({ vi: 'Các chương', en: 'Chapters' })}>
          {CHAPTERS.slice(1).map((ch, i) => (
            <button key={ch.id} className={cur === i + 1 ? 'on' : cur > i + 1 ? 'done' : ''} aria-current={cur === i + 1 ? 'step' : undefined}
              onClick={() => scrollToId(ch.id)}>
              <span className="n">{ch.n}</span><span className="nm">{t(ch.name)}</span>
            </button>
          ))}
        </nav>
        <div className="lang" role="group" aria-label="Language">
          <button className={lang === 'vi' ? 'on' : ''} aria-pressed={lang === 'vi'} onClick={() => setLang('vi')}>VI</button>
          <button className={lang === 'en' ? 'on' : ''} aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
        </div>
      </div>
      <div className="mobile-ch" aria-hidden>{cur > 0 ? `${CHAPTERS[cur].n} · ${t(CHAPTERS[cur].name)}` : t(CHAPTERS[0].name)}</div>
      <div className="prog" aria-hidden><i style={{ transform: `scaleX(${prog})` }} /></div>
    </header>
  )
}

export function BottomBar() {
  const t = useT()
  const { cur } = useCurrentChapter()
  return (
    <div className="bottom-bar" role="toolbar" aria-label={t({ vi: 'Điều hướng bài học', en: 'Lesson navigation' })}>
      <button className="btn sm" onClick={() => goAnchor(-1)} aria-label={t({ vi: 'Trước', en: 'Prev' })}>↑<span className="lbl"> {t({ vi: 'Trước', en: 'Prev' })}</span></button>
      <button className="btn sm" onClick={() => scrollToId(CHAPTERS[cur].id)}>↺ {t({ vi: 'Xem lại', en: 'Replay' })}</button>
      <button className="btn sm primary" onClick={() => goAnchor(1)} aria-label={t({ vi: 'Tiếp', en: 'Next' })}><span className="lbl">{t({ vi: 'Tiếp', en: 'Next' })} </span>↓</button>
    </div>
  )
}

export function Footer() {
  const t = useT()
  const s = useSettings()
  return (
    <footer className="foot">
      <div className="foot-opts">
        <label><input type="checkbox" checked={s.force2d || !s.webgl} disabled={!s.webgl} onChange={(e) => s.setForce2d(e.target.checked)} /> {t({ vi: 'Dùng biểu đồ 2D (nhẹ hơn)', en: 'Use 2D charts (lighter)' })}</label>
        <label><input type="checkbox" checked={s.reduce} onChange={(e) => s.setReduce(e.target.checked)} /> {t({ vi: 'Giảm chuyển động', en: 'Reduce motion' })}</label>
        {!s.webgl && <span className="muted">{t({ vi: 'Trình duyệt không hỗ trợ WebGL — đang dùng bản 2D.', en: 'WebGL unavailable — using the 2D version.' })}</span>}
        {s.slow && <span className="muted">{t({ vi: 'Máy chạy chậm — đã chuyển sang 2D.', en: 'Slow device — switched to 2D.' })}</span>}
      </div>
      <p>{t({
        vi: 'Jimmie – Crypto Odds · Nhân vật bò và gấu: hình minh hoạ được cung cấp cho bài học. Nội dung giáo dục. Mọi biểu đồ là dữ liệu giả lập, không phải giá thật và không phải lời khuyên đầu tư. Bài học không đưa ra tỷ lệ thắng hay lời hứa lợi nhuận.',
        en: 'Jimmie – Crypto Odds · Bull & bear characters: artwork supplied for this lesson. Educational content. All charts use simulated data — not real prices and not investment advice. This lesson makes no win-rate or profit claims.',
      })}</p>
    </footer>
  )
}
