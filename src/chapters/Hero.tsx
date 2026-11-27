import { useEffect, useRef, useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { useSettings } from '../lib/settings'
import { useReducedMotion, useSize, useInView } from '../lib/motion'
import { Chart } from '../components/Chart'
import { PIN, PIN_MID, PIN_SUP, PIN_MID_ZONES, SUP, PIN_DOMAIN } from '../data/series'
import { createHeroScene } from '../three/heroScene'
import { scrollToId } from '../components/Nav'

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
    if (reduce) { api.render(0, 0, 0); return }
    let raf = 0, n = 0, t0 = performance.now()
    const loop = (now: number) => {
      api.render(now, mouse.current.x, mouse.current.y)
      if (++n === 60) { if ((now - t0) / 60 > 50) markSlow(); }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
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
  return (
    <section id="hero" data-chapter="hero" className="hero">
      <div className="hero-text" data-anchor="block">
        <p className="brand-line">Jimmie – Crypto Odds</p>
        <h1>Price Action <span>— {t({ vi: 'Học đọc giá qua từng cây nến', en: 'Reading price one candle at a time' })}</span></h1>
        <p className="hero-key">{t({ vi: 'Đọc vị trí trước, đọc cây nến sau.', en: 'Read the location first, then the candle.' })}</p>
        <p className="hero-sub">{t({
          vi: 'Hai cây nến bên cạnh có cùng giá mở, cao, thấp và đóng. Cuộn xuống để xem vì sao chúng kể hai câu chuyện khác nhau.',
          en: 'The two candles here share the same open, high, low and close. Scroll to see why they tell two different stories.',
        })}</p>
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
