import { useEffect, useRef, useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { useReducedMotion, useSize, useInView } from '../lib/motion'
import { Chart } from '../components/Chart'
import { PIN, PIN_MID, PIN_SUP, PIN_MID_ZONES, SUP, PIN_DOMAIN } from '../data/series'
import { createHeroScene } from '../three/heroScene'
import { scrollToId } from '../components/Nav'
import { BullHead, BearHead } from '../components/Mascots'

export function PinPair({ compact }: { compact?: boolean }) {
  const t = useT()
  const fmt = useFmt()
  return (
    <div className={`pin-pair ${compact ? 'compact' : ''}`}>
      <Chart label={t({ vi: 'Pin bar giữa vùng đi ngang', en: 'Pin bar in the middle of a range' })} candles={PIN_MID} {...PIN_DOMAIN}
        zones={[{ ...PIN_MID_ZONES.res, label: t({ vi: 'Kháng cự', en: 'Resistance' }) }, { ...PIN_MID_ZONES.sup, label: t({ vi: 'Hỗ trợ', en: 'Support' }) }]}
        hls={[{ i: PIN_MID.length - 1, mode: 'range', text: t({ vi: 'giữa vùng', en: 'mid-range' }) }]}
        title={t({ vi: '① Giữa vùng đi ngang', en: '① Middle of a range' })} />
      <Chart label={t({ vi: 'Pin bar chọc dưới hỗ trợ rồi đóng lại trên vùng', en: 'Pin bar dips below support and closes back above' })} candles={PIN_SUP} {...PIN_DOMAIN}
        zones={[{ ...SUP, label: t({ vi: `Hỗ trợ ${fmt(SUP.lo)}–${fmt(SUP.hi)}`, en: `Support ${fmt(SUP.lo)}–${fmt(SUP.hi)}` }) }]}
        hls={[{ i: PIN_SUP.length - 1, mode: 'range', text: t({ vi: 'tại hỗ trợ', en: 'at support' }) }]}
        icons={[{ i: PIN_SUP.length - 1, price: PIN.l, kind: 'bear', dx: -30 }, { i: PIN_SUP.length - 1, price: PIN.h + 1.6, kind: 'bull', dx: -30 }]}
        title={t({ vi: '② Chọc dưới hỗ trợ', en: '② Dips below support' })} />
      <p className="pin-note">{t({ vi: 'Cùng một cây nến', en: 'The same candle' })}: O {fmt(PIN.o)} · H {fmt(PIN.h)} · L {fmt(PIN.l)} · C {fmt(PIN.c)}</p>
    </div>
  )
}

function Hero3D() {
  const t = useT()
  const { markSlow } = useSettings()
  const reduce = useReducedMotion()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [ref, size] = useSize<HTMLDivElement>()
  const [vref, visible] = useInView<HTMLDivElement>('100px')
  const [api, setApi] = useState<Awaited<ReturnType<typeof createHeroScene>> | null>(null)
  const mouse = useRef({ x: 0, y: 0 })
  const sp = useRef(0)

  useEffect(() => {
    if (!canvas.current) return
    let dead = false, made: Awaited<ReturnType<typeof createHeroScene>> | null = null
    createHeroScene(canvas.current,
      { cs: PIN_MID.slice(-9), zones: [PIN_MID_ZONES.sup, PIN_MID_ZONES.res] },
      { cs: PIN_SUP.slice(-9), zones: [SUP] },
    ).then((a) => { if (dead) a.dispose(); else { made = a; setApi(a) } }).catch(() => markSlow())
    return () => { dead = true; made?.dispose() }
  }, [markSlow])

  useEffect(() => { if (api && size.w) { api.resize(size.w, size.h); api.render(0, 0, 0) } }, [api, size])

  useEffect(() => {
    if (!api || !visible) return
    const onScroll = () => { sp.current = Math.max(0, Math.min(1, scrollY / (innerHeight * 0.9))); if (reduce) api.render(0, 0, 0, sp.current) }
    onScroll()
    addEventListener('scroll', onScroll, { passive: true })
    if (reduce) { api.render(0, 0, 0, sp.current); return () => removeEventListener('scroll', onScroll) }
    let raf = 0, n = 0, t0 = performance.now()
    let cur = sp.current
    const loop = (now: number) => {
      cur += (sp.current - cur) * 0.12
      api.render(now, mouse.current.x, mouse.current.y, cur)
      if (++n === 60) { if ((now - t0) / 60 > 50) markSlow(); }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); removeEventListener('scroll', onScroll) }
  }, [api, visible, reduce, markSlow])

  return (
    <div ref={vref} className="hero-3d" onPointerMove={(e) => {
      const r = e.currentTarget.getBoundingClientRect()
      mouse.current = { x: (e.clientX - r.left) / r.width - 0.5, y: (e.clientY - r.top) / r.height - 0.5 }
    }}>
      <div ref={ref} className="hero-canvas-wrap">
        <canvas ref={canvas} aria-hidden />
      </div>
      <div className="hero-caps" aria-hidden={false}>
        <p><b>①</b> {t({ vi: 'Giữa vùng đi ngang', en: 'Middle of a range' })}</p>
        <p><b>②</b> {t({ vi: 'Chọc dưới hỗ trợ, đóng lại trên vùng', en: 'Dips below support, closes back above' })}</p>
      </div>
      <p className="sr-only">{t({ vi: 'Hai pin bar giống hệt nhau, một ở giữa vùng đi ngang, một ở vùng hỗ trợ.', en: 'Two identical pin bars, one mid-range, one at support.' })}</p>
    </div>
  )
}

export function Hero() {
  const t = useT()
  const fmt = useFmt()
  const { use3d } = useSettings()
  const sec = useRef<HTMLElement>(null)
  useEffect(() => {
    const on = () => {
      const reduce = document.documentElement.dataset.motion === 'reduce'
      sec.current?.style.setProperty('--hs', reduce ? '0' : String(Math.max(0, Math.min(1, scrollY / (innerHeight * 0.9)))))
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <section ref={sec} id="hero" data-chapter="hero" className="hero">
      <div className="hero-text" data-anchor="block">
        <p className="brand-line">Jimmie – Crypto Odds</p>
        <h1>Price Action <span>— {t({ vi: 'Học đọc giá qua từng cây nến', en: 'Reading price one candle at a time' })}</span></h1>
        <p className="hero-key">{t({ vi: 'Đọc vị trí trước, đọc cây nến sau.', en: 'Read the location first, then the candle.' })}</p>
        <p className="hero-sub">{t({
          vi: 'Bài học cho người mới, chưa cần biết gì trước. Hai cây nến bên cạnh giống hệt nhau, nhưng ý nghĩa khác hẳn nhau vì chúng nằm ở hai chỗ khác nhau. Cuộn xuống để hiểu vì sao.',
          en: 'A lesson for complete beginners. The two candles here are identical, yet they mean very different things because they sit in different places. Scroll to see why.',
        })}</p>
        <div className="bb" aria-hidden>
          <svg width="44" height="44" viewBox="-22 -24 44 44"><BullHead /></svg>
          <span className="small">{t({ vi: 'Phe bò = người mua, muốn giá lên', en: 'Bulls = buyers, want price up' })}</span>
          <svg width="44" height="44" viewBox="-22 -24 44 44"><BearHead /></svg>
          <span className="small">{t({ vi: 'Phe gấu = người bán, muốn giá xuống', en: 'Bears = sellers, want price down' })}</span>
        </div>
        <div className="hero-cta">
          <button className="btn primary lg" onClick={() => scrollToId('ch1')}>{t({ vi: 'Bắt đầu bài học', en: 'Start the lesson' })} →</button>
          <button className="btn ghost lg" onClick={() => scrollToId('why')}>{t({ vi: 'Vì sao nên học Price Action?', en: 'Why learn price action?' })}</button>
        </div>
        <p className="hero-meta">{t({ vi: '7 chương · khoảng 25 phút · dữ liệu giả lập', en: '7 chapters · about 25 minutes · simulated data' })} · O {fmt(PIN.o)} H {fmt(PIN.h)} L {fmt(PIN.l)} C {fmt(PIN.c)}</p>
      </div>
      <div className="hero-visual">{use3d ? <Hero3D /> : <PinPair />}</div>
    </section>
  )
}
