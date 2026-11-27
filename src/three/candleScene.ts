import type { Candle } from '../lib/candles'

export type Part = 'body' | 'upper' | 'lower'
export const CENTER = 102
export const VIEW_UNITS = 16

export async function createCandleScene(canvas: HTMLCanvasElement) {
  const THREE = await import('three')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  const scene = new THREE.Scene()
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -50, 50)
  cam.position.z = 20
  scene.add(new THREE.AmbientLight(0xffffff, 0.55))
  const key = new THREE.DirectionalLight(0xffffff, 1.5)
  key.position.set(4, 6, 9)
  scene.add(key)
  const rim = new THREE.DirectionalLight(0xf0b90b, 0.9)
  rim.position.set(-7, 2, -5)
  scene.add(rim)

  const UP = new THREE.Color('#2ED3B7'), DOWN = new THREE.Color('#FF6F61')
  const group = new THREE.Group()
  scene.add(group)
  const box = new THREE.BoxGeometry(1, 1, 1)
  const mk = () => new THREE.MeshStandardMaterial({ color: UP, roughness: 0.35, metalness: 0.15 })
  const UP_BODY = new THREE.Color('#2ED3B7'), BG = new THREE.Color('#0b0d10')
  const parts: Record<Part, { mesh: InstanceType<typeof THREE.Mesh>; mat: InstanceType<typeof THREE.MeshStandardMaterial>; edge: InstanceType<typeof THREE.LineSegments> }> = {} as never
  for (const p of ['body', 'upper', 'lower'] as Part[]) {
    const mat = mk()
    const mesh = new THREE.Mesh(box, mat)
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: UP, transparent: true }))
    group.add(mesh)
    parts[p] = { mesh, mat, edge }
  }
  let isUp = true

  function setCandle(c: Candle) {
    isUp = c.c >= c.o
    const top = Math.max(c.o, c.c), bot = Math.min(c.o, c.c)
    const set = (p: Part, a: number, b: number, w: number) => {
      const m = parts[p].mesh
      m.scale.set(w, Math.max(0.04, b - a), w)
      m.position.y = (a + b) / 2 - CENTER
    }
    set('body', bot, top, 2.2)
    set('upper', top, c.h, 0.22)
    set('lower', c.l, bot, 0.22)
    for (const p of Object.values(parts)) {
      const col = isUp ? UP : DOWN
      ;(p.edge.material as InstanceType<typeof THREE.LineBasicMaterial>).color.copy(col)
    }
  }

  function setHighlight(h: Part[] | null) {
    for (const [name, p] of Object.entries(parts) as [Part, (typeof parts)[Part]][]) {
      const on = !h || h.includes(name)
      const lit = !!h && h.includes(name)
      const base = (name === 'body' && isUp ? UP_BODY : isUp ? UP : DOWN).clone()
      p.mat.color.copy(on ? base : base.lerp(BG, 0.7))
      p.mat.emissive.copy(lit ? base : new THREE.Color(0x000000))
      p.mat.emissiveIntensity = lit ? 0.3 : 0
      ;(p.edge.material as InstanceType<typeof THREE.LineBasicMaterial>).opacity = on ? 1 : 0.3
    }
  }

  function render(v: { camY: number; zoom: number; rot: number }, w: number, h: number) {
    if (!w || !h) return
    renderer.setSize(w, h, false)
    const V = VIEW_UNITS / v.zoom
    const s = h / V
    const camX = (0.14 * w) / s
    cam.left = -w / 2 / s
    cam.right = w / 2 / s
    cam.top = V / 2
    cam.bottom = -V / 2
    cam.position.set(camX, v.camY, 20)
    cam.updateProjectionMatrix()
    group.rotation.y = v.rot
    renderer.render(scene, cam)
  }

  return {
    setCandle,
    setHighlight,
    render,
    dispose() { renderer.dispose(); box.dispose() },
  }
}
export type CandleScene = Awaited<ReturnType<typeof createCandleScene>>

/** Same mapping the overlay uses: price → screen px under the orthographic camera. */
export function mapping(v: { camY: number; zoom: number }, w: number, h: number) {
  const s = (h * v.zoom) / VIEW_UNITS
  const camX = (0.14 * w) / s
  return {
    s,
    y: (price: number) => h / 2 - (price - CENTER - v.camY) * s,
    x: (wx: number) => w / 2 + (wx - camX) * s,
  }
}
