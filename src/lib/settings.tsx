import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { setUserReduce } from './motion'

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

type S = { use3d: boolean; force2d: boolean; setForce2d: (v: boolean) => void; slow: boolean; markSlow: () => void; webgl: boolean; reduce: boolean; setReduce: (v: boolean) => void }
const Ctx = createContext<S>(null as unknown as S)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const q = new URLSearchParams(location.search)
  const [webgl] = useState(hasWebGL)
  const [force2d, setForce2d] = useState(() => q.has('2d') || safeGet('pa-2d') === '1')
  const [slow, setSlow] = useState(false)
  const [reduce, setReduce] = useState(() => { const sv = safeGet('pa-reduce'); return q.has('reduce') || (sv !== null ? sv === '1' : matchMedia('(prefers-reduced-motion: reduce)').matches) })
  useEffect(() => { safeSet('pa-2d', force2d ? '1' : '0') }, [force2d])
  useEffect(() => { safeSet('pa-reduce', reduce ? '1' : '0'); setUserReduce(reduce); document.documentElement.dataset.motion = reduce ? 'reduce' : 'full' }, [reduce])
  const use3d = webgl && !force2d && !slow
  return (
    <Ctx.Provider value={{ use3d, force2d, setForce2d, slow, markSlow: () => setSlow(true), webgl, reduce, setReduce }}>
      {children}
    </Ctx.Provider>
  )
}
export const useSettings = () => useContext(Ctx)

function safeGet(k: string) { try { return localStorage.getItem(k) } catch { return null } }
function safeSet(k: string, v: string) { try { localStorage.setItem(k, v) } catch { /* ignore */ } }
