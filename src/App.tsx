import { LangProvider } from './lib/i18n'
import { SettingsProvider } from './lib/settings'
import { Header, BottomBar, Footer, useRevealEngine } from './components/Nav'
import { Hero } from './chapters/Hero'
import { Why } from './chapters/Why'
import { Ch1 } from './chapters/Ch1'
import { Ch2 } from './chapters/Ch2'
import { Ch3 } from './chapters/Ch3'
import { Ch4 } from './chapters/Ch4'
import { Ch5 } from './chapters/Ch5'
import { Ch6 } from './chapters/Ch6'
import { Ch7 } from './chapters/Ch7'

function Reveal() { useRevealEngine(); return null }

export function App() {
  return (
    <LangProvider>
      <SettingsProvider>
        <a className="skip" href="#ch1">Bỏ qua tới chương 1 / Skip to chapter 1</a>
        <Reveal />
        <Header />
        <main>
          <Hero />
          <Why />
          <Ch1 />
          <Ch2 />
          <Ch3 />
          <Ch4 />
          <Ch5 />
          <Ch6 />
          <Ch7 />
        </main>
        <Footer />
        <BottomBar />
      </SettingsProvider>
    </LangProvider>
  )
}
