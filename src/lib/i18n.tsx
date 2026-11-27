import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

export type Lang = 'vi' | 'en'
export type T = { vi: ReactNode; en: ReactNode }
export type TS = { vi: string; en: string }

const KEY = 'pa-lang'
function initial(): Lang {
  try {
    const q = new URLSearchParams(location.search).get('lang')
    if (q === 'en' || q === 'vi') return q
    const s = localStorage.getItem(KEY)
    if (s === 'en' || s === 'vi') return s
  } catch { /* storage may be blocked */ }
  return 'vi'
}

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'vi', setLang: () => {} })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initial)
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = lang === 'vi' ? 'Price Action — Học đọc giá qua từng cây nến | Jimmie – Crypto Odds' : 'Price Action — Reading price one candle at a time | Jimmie – Crypto Odds'
    try { localStorage.setItem(KEY, lang) } catch { /* ignore */ }
  }, [lang])
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>
}

export const useLang = () => useContext(Ctx)

/** t({vi, en}) → node in the current language */
export function useT() {
  const { lang } = useContext(Ctx)
  function t(x: TS): string
  function t(x: T): ReactNode
  function t(x: T | TS) { return x[lang] }
  return t
}

/** Number formatting: vi uses comma decimals (2,5), en uses dots (2.5). */
export function useFmt() {
  const { lang } = useContext(Ctx)
  return (n: number, d = 1, min = 0) =>
    n.toLocaleString(lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: d, minimumFractionDigits: min })
}
