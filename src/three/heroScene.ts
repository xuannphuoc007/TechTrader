import type { Candle } from '../lib/candles'

type Zone = { lo: number; hi: number }
export async function createHeroScene(canvas: HTMLCanvasElement, left: { cs: Candle[]; zones: Zone[] }, right: { cs: Candle[]; zones: Zone[] }) {
  const THREE = await import('three')
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(2, devicePixelRatio))
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  cam.position.set(0, 0.6, 19)
  scene.add(new THREE.AmbientLight(0xffffff, 0.45))
  const key = new THREE.DirectionalLight(0xffffff, 1.2)
  key.position.set(3, 6, 10)
  scene.add(key)

  const UP = new THREE.Color('#2ED3B7'), DOWN = new THREE.Color('#FF6F61'), GOLD = new THREE.Color('#F0B90B')
  const box = new THREE.BoxGeometry(1, 1, 1)
  const K = 0.34, MID = 100
  const root = new THREE.Group()
  scene.add(root)
  const disposables: { dispose(): void }[] = [box]

  function build(side: { cs: Candle[]; zones: Zone[] }, ox: number) {
    const g = new THREE.Group()
    g.position.x = ox
    const n = side.cs.length
    const sp = 0.66
    const x0 = -((n - 1) * sp) / 2
    side.zones.forEach((z) => {
      const geo = new THREE.BoxGeometry(n * sp + 0.8, (z.hi - z.lo) * K, 0.9)
      const mat = new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: 0.12, depthWrite: false })
      const m = new THREE.Mesh(geo, mat)
      m.position.set(0, ((z.lo + z.hi) / 2 - MID) * K, -0.2)
      const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: GOLD, transparent: true, opacity: 0.45 }))
      m.add(e)
      g.add(m)
      disposables.push(geo, mat)
    })
    side.cs.forEach((c, i) => {
      const isPin = i === n - 1
      const up = c.c >= c.o
      const col = up ? UP : DOWN
      const base = col.clone()
      const mat = new THREE.MeshStandardMaterial({
        color: isPin ? base : base.lerp(new THREE.Color('#0b0d10'), 0.35), roughness: 0.4, metalness: 0.1, emissive: isPin ? GOLD : new THREE.Color(0), emissiveIntensity: isPin ? 0.22 : 0,
      })
      disposables.push(mat)
      const top = Math.max(c.o, c.c), bot = Math.min(c.o, c.c)
      const add = (a: number, b: number, w: number, mm = mat) => {
        const m = new THREE.Mesh(box, mm)
        m.scale.set(w, Math.max(0.03, (b - a) * K), w)
        m.position.set(x0 + i * sp, ((a + b) / 2 - MID) * K, 0)
        g.add(m)
      }
      const wickMat = new THREE.MeshStandardMaterial({ color: isPin ? col : col.clone().lerp(new THREE.Color('#0b0d10'), 0.35), roughness: 0.5, emissive: isPin ? GOLD : new THREE.Color(0), emissiveIntensity: isPin ? 0.22 : 0 })
      disposables.push(wickMat)
      add(bot, top, isPin ? 0.5 : 0.42)
      add(top, c.h, 0.07, wickMat)
      add(c.l, bot, 0.07, wickMat)
      if (isPin) {
        const light = new THREE.PointLight(0xf0b90b, 6, 6, 1.6)
        light.position.set(x0 + i * sp, ((c.l + c.h) / 2 - MID) * K, 1.6)
        g.add(light)
      }
    })
    root.add(g)
    return g
  }
  const gl = build(left, -4.7)
  const gr = build(right, 4.7)

  let w = 0, h = 0
  let by = [0, 0]
  return {
    resize(nw: number, nh: number) {
      w = nw; h = nh
      renderer.setSize(w, h, false)
      cam.aspect = w / h
      const stack = w / h < 0.95
      gl.position.x = stack ? 0 : -4.7
      gr.position.x = stack ? 0 : 4.7
      by = stack ? [3.4, -3.4] : [0, 0]
      const [hw, hh] = stack ? [3.9, 6.6] : [8.2, 3.3]
      const tf = Math.tan((cam.fov * Math.PI) / 360)
      cam.position.z = Math.max(hh / tf, hw / (tf * cam.aspect)) + 1.5
      cam.updateProjectionMatrix()
    },
    render(t: number, mx: number, my: number, sp = 0) {
      if (!w) return
      root.rotation.y = -0.18 + mx * 0.12 + Math.sin(t / 3000) * 0.05 + sp * 0.9
      root.rotation.x = 0.06 + my * 0.06 + sp * 0.35
      root.position.z = sp * 4
      root.position.y = sp * 1.6
      gl.position.y = by[0] + Math.sin(t / 1700) * 0.06
      gr.position.y = by[1] + Math.sin(t / 1700 + 1.4) * 0.06
      renderer.render(scene, cam)
    },
    dispose() { disposables.forEach((d) => d.dispose()); renderer.dispose() },
  }
}
