import { useState } from 'react'
import { useFmt, useT } from '../lib/i18n'
import { Scrolly } from '../components/Scrolly'
import { OhlcStage, type OhlcFocus } from '../components/OhlcStage'
import { Block, ChapterHead, Quiz, Seg } from '../components/ui'
import { CandleLegend } from '../components/Chart'
import { Bull, Bear } from '../components/Mascots'
import { usePlayer, PlayerControls, formAt } from '../components/Player'
import { useSize } from '../lib/motion'
import { blend, clamp, into } from '../lib/scroll'
import * as D from '../data/series'

const FOCUS: OhlcFocus[] = ['none', 'none', 'O', 'H', 'L', 'C', 'parts', 'color']
const CAM = [
  { camY: 0, zoom: 1 }, { camY: 0, zoom: 1 }, { camY: -1, zoom: 1.25 }, { camY: 2.6, zoom: 1.35 },
  { camY: -2.6, zoom: 1.35 }, { camY: 1, zoom: 1.25 }, { camY: 0, zoom: 1 }, { camY: 0, zoom: 1 },
]

/** Bulls vs bears: the candle forms as you scroll through the first two steps. */
function FightScene({ f, op }: { f: number; op: number }) {
  const t = useT()
  const fmt = useFmt()
  const [ref, { w, h }] = useSize<HTMLDivElement>()
  const y0 = 94, y1 = 110
  const narrow = w < 520
  const ms = narrow ? 0.68 : 1
  const padT = narrow ? 78 + 48 * ms : 120, padB = narrow ? 70 * ms + 20 : 140
  const Y = (v: number) => padT + (1 - (v - y0) / (y1 - y0)) * (h - padT - padB)
  const now = formAt(D.FIGHT_PATH, f)
  const next = formAt(D.FIGHT_PATH, Math.min(1, f + 0.015))
  const dir = f >= 1 ? 0 : next.cur - now.cur
  const c = now.candle
  const cx = w * 0.47
  const ox = Math.min(150, w * 0.29)
  const bw = Math.min(56, w * 0.12)
  const up = c.c >= c.o
  const done = f >= 0.999
  const bullWins = dir > 0.001, bearWins = dir < -0.001
  const minutes = Math.round(f * 60)
  return (
    <div ref={ref} className="fight" style={{ opacity: op }}>
      {w > 0 && (
        <svg width={w} height={h} role="img" aria-label={t({ vi: 'Phe bò và phe gấu giành giá, cây nến hình thành', en: 'Bulls and bears fight over price as the candle forms' })}>
          {(narrow ? [96, 100, 104, 108] : [94, 96, 98, 100, 102, 104, 106, 108, 110]).map((v) => (
            <g key={v}><line x1={12} x2={w - 52} y1={Y(v)} y2={Y(v)} className="grid" /><text x={w - 44} y={Y(v) + 4} className="axis">{fmt(v)}</text></g>
          ))}
          <line x1={cx - bw} x2={w - 52} y1={Y(100)} y2={Y(100)} className="open-line" />
          <text x={cx + bw * 0.7 + 8} y={Y(100) + 16} className="axis">{t({ vi: 'giá mở 100', en: 'open 100' })}</text>
          {/* timer */}
          <g transform="translate(14,14)">
            <rect width={Math.min(240, w * 0.42)} height={8} rx={4} className="timer-bg" />
            <rect width={Math.min(240, w * 0.42) * f} height={8} rx={4} className="timer-fg" />
            <text y={28} className="timer-text">⏱ {t({ vi: `Cây nến 1 giờ · phút ${minutes}/60`, en: `1-hour candle · minute ${minutes}/60` })}</text>
          </g>
          <g transform={narrow ? 'translate(14,52)' : `translate(${w - 58},14)`}>
            <text y={10} textAnchor={narrow ? 'start' : 'end'} className="who up-t">{t({ vi: 'Phe bò · người mua ▲', en: 'Bulls · buyers ▲' })}</text>
            <text y={narrow ? 28 : 30} textAnchor={narrow ? 'start' : 'end'} className="who down-t">{t({ vi: 'Phe gấu · người bán ▼', en: 'Bears · sellers ▼' })}</text>
          </g>
          {/* candle so far: wicks only outside the body */}
          <g className={`candle ${up ? 'up' : 'down'}`}>
            {c.h > Math.max(c.o, c.c) && <line x1={cx} x2={cx} y1={Y(c.h)} y2={Y(Math.max(c.o, c.c))} className="wick" style={{ strokeWidth: 4 }} />}
            {c.l < Math.min(c.o, c.c) && <line x1={cx} x2={cx} y1={Y(Math.min(c.o, c.c))} y2={Y(c.l)} className="wick" style={{ strokeWidth: 4 }} />}
            <rect x={cx - bw / 2} width={bw} y={Y(Math.max(c.o, c.c))} height={Math.max(3, Y(Math.min(c.o, c.c)) - Y(Math.max(c.o, c.c)))} rx={4} className="body" style={{ strokeWidth: 3 }} />
          </g>
          {/* current price */}
          <line x1={cx - ox + 30} x2={w - 52} y1={Y(now.cur)} y2={Y(now.cur)} className="price-line" />
          <rect x={w - 50} y={Y(now.cur) - 10} width={48} height={20} rx={4} className="price-tag" />
          <text x={w - 45} y={Y(now.cur) + 4} className="axis tag">{fmt(now.cur, 1)}</text>
          {/* bull pushes up from below, bear presses down from above */}
          <Bull x={cx - ox} y={Y(now.cur) + 60 * ms} s={(bullWins ? 1.12 : 0.92) * ms} glow={bullWins || (done && up)} op={bearWins ? 0.55 : 1} />
          <Bear x={cx + ox} y={Y(now.cur) - 62 * ms} s={(bearWins ? 1.12 : 0.92) * ms} glow={bearWins || (done && !up)} op={bullWins ? 0.55 : 1} />
          {done && (
            <g>
              <rect x={14} y={h - 46} width={w - 70} height={36} rx={10} className="result-pill" />
              <text x={28} y={h - 23} className="result-text">{t({ vi: 'Hết giờ: đóng 105 > mở 100 → phe bò thắng phiên này', en: 'Time’s up: close 105 > open 100 → bulls win this session' })}</text>
            </g>
          )}
        </svg>
      )}
    </div>
  )
}

export function Ch1() {
  const t = useT()
  const fmt = useFmt()
  const [kind, setKind] = useState<'bull' | 'bear'>('bull')
  const c = kind === 'bull' ? D.OHLC_BULL : D.OHLC_BEAR
  const toggle = (
    <Seg label={t({ vi: 'Loại nến', en: 'Candle type' })} value={kind} onChange={setKind}
      opts={[{ v: 'bull', l: { vi: '▲ Bò thắng', en: '▲ Bulls win' } }, { v: 'bear', l: { vi: '▼ Gấu thắng', en: '▼ Bears win' } }]} />
  )
  const steps = [
    { cap: { vi: 'Phe bò và phe gấu', en: 'Bulls and bears' }, body: <>
      <h3>{t({ vi: 'Ai làm giá lên xuống?', en: 'Who moves the price?' })}</h3>
      <p>{t({ vi: 'Trên thị trường luôn có hai phe:', en: 'There are always two sides in a market:' })}</p>
      <ul className="facts">
        <li><b className="up-t">{t({ vi: 'Phe bò', en: 'Bulls' })}</b> — {t({ vi: 'người mua. Họ muốn giá lên, nên đẩy giá lên.', en: 'buyers. They want price higher, so they push it up.' })}</li>
        <li><b className="down-t">{t({ vi: 'Phe gấu', en: 'Bears' })}</b> — {t({ vi: 'người bán. Họ muốn giá xuống, nên kéo giá xuống.', en: 'sellers. They want price lower, so they pull it down.' })}</li>
      </ul>
      <p>{t({ vi: 'Cuộn chậm xuống để xem một trận giằng co trong 1 giờ. Lúc đầu phe gấu đang thắng.', en: 'Scroll slowly to watch a one-hour tug of war. The bears are winning at first.' })}</p>
    </> },
    { cap: { vi: 'Hết giờ — phe nào thắng?', en: 'Time’s up — who won?' }, body: <>
      <h3>{t({ vi: 'Phe bò lật ngược tình thế', en: 'The bulls turn it around' })}</h3>
      <p>{t({ vi: 'Phe gấu kéo giá xuống 96. Sau đó phe bò đẩy ngược lên tới 108. Gần hết giờ, phe gấu ép giá về lại một chút.', en: 'The bears pulled price down to 96. Then the bulls pushed it all the way to 108. Near the end, the bears pushed it back a little.' })}</p>
      <p>{t({ vi: 'Hết 1 giờ, giá dừng ở 105 — cao hơn lúc bắt đầu (100). Phe bò thắng phiên này, nên cây nến có màu xanh.', en: 'After one hour price stopped at 105 — higher than where it started (100). The bulls won this session, so the candle is green.' })}</p>
    </> },
    { cap: { vi: 'O — giá mở cửa', en: 'O — open' }, body: <>
      <h3>{t({ vi: 'Cây nến ghi lại trận đấu bằng 4 con số', en: 'The candle records the fight in 4 numbers' })}</h3>
      <p>{t({ vi: 'Người ta gọi tắt là OHLC. Con số đầu tiên:', en: 'They’re called OHLC. The first one:' })}</p>
      <p className="big-line"><b className="gold-t">O</b> — {t({ vi: 'Mở cửa (Open)', en: 'Open' })}: <b>{fmt(c.o)}</b>. {t({ vi: 'Giá lúc trận đấu bắt đầu.', en: 'The price when the fight began.' })}</p>
    </> },
    { cap: { vi: 'H — giá cao nhất', en: 'H — high' }, body: <>
      <p className="big-line"><b className="gold-t">H</b> — {t({ vi: 'Cao nhất (High)', en: 'High' })}: <b>{fmt(c.h)}</b>.</p>
      <p>{t({ vi: 'Chỗ cao nhất mà phe bò đẩy được giá lên trong 1 giờ đó. Đây là đầu trên của râu nến.', en: 'The highest point the bulls managed to push price to during that hour. It is the top of the wick.' })}</p>
    </> },
    { cap: { vi: 'L — giá thấp nhất', en: 'L — low' }, body: <>
      <p className="big-line"><b className="gold-t">L</b> — {t({ vi: 'Thấp nhất (Low)', en: 'Low' })}: <b>{fmt(c.l)}</b>.</p>
      <p>{t({ vi: 'Chỗ thấp nhất mà phe gấu kéo được giá xuống. Đây là đầu dưới của râu nến.', en: 'The lowest point the bears managed to pull price to. It is the bottom of the wick.' })}</p>
    </> },
    { cap: { vi: 'C — giá đóng cửa', en: 'C — close' }, body: <>
      <p className="big-line"><b className="gold-t">C</b> — {t({ vi: 'Đóng cửa (Close)', en: 'Close' })}: <b>{fmt(c.c)}</b>.</p>
      <p>{t({ vi: 'Giá lúc hết giờ. Đây là con số quan trọng nhất, vì so nó với giá mở là biết phe nào thắng. Trước khi hết giờ, con số này vẫn còn thay đổi.', en: 'The price when time ran out. It matters most, because comparing it with the open tells you who won. Until time runs out it keeps changing.' })}</p>
    </> },
    { cap: { vi: 'Thân và râu', en: 'Body and wicks' }, body: <>
      <h3>{t({ vi: 'Thân nến và râu nến', en: 'Body and wicks' })}</h3>
      <ul className="facts">
        <li><b>{t({ vi: 'Thân', en: 'Body' })}</b> {t({ vi: `(${fmt(Math.min(c.o, c.c))} → ${fmt(Math.max(c.o, c.c))}): khoảng giữa giá mở và giá đóng — phần phe thắng giữ được.`, en: `(${fmt(Math.min(c.o, c.c))} → ${fmt(Math.max(c.o, c.c))}): between open and close — the ground the winner kept.` })}</li>
        <li><b>{t({ vi: 'Râu', en: 'Wicks' })}</b> {t({ vi: `(lên ${fmt(c.h)}, xuống ${fmt(c.l)}): chỗ giá từng đi tới nhưng bị đẩy lùi lại.`, en: `(up to ${fmt(c.h)}, down to ${fmt(c.l)}): where price went but got pushed back.` })}</li>
      </ul>
    </> },
    { cap: { vi: 'Màu nến = phe thắng', en: 'Colour = who won' }, body: <>
      <h3>{t({ vi: 'Màu nến cho biết phe nào thắng', en: 'The colour tells you who won' })}</h3>
      <CandleLegend />
      <p>{t({ vi: 'Râu dài nghĩa là phe kia từng đẩy mạnh nhưng không giữ được tới cuối giờ. Nến đỏ vẫn có thể có râu dưới dài: phe bò từng kéo giá lên, nhưng phe gấu vẫn thắng lúc đóng cửa.', en: 'A long wick means the other side pushed hard but couldn’t hold it to the end. A red candle can still have a long lower wick: the bulls lifted price for a while, but the bears still won at the close.' })}</p>
      <div className="row">{toggle}</div>
    </> },
  ]
  return (
    <section id="ch1" data-chapter="ch1" className="chapter">
      <ChapterHead n={t({ vi: 'Chương 1', en: 'Chapter 1' })} title={{ vi: 'Một cây nến kể được những gì?', en: 'What can one candle tell you?' }}
        lead={{ vi: 'Mỗi cây nến là một trận giằng co giữa phe bò và phe gấu.', en: 'Every candle is a tug of war between bulls and bears.' }} />
      <Scrolly label={t({ vi: 'Phe bò, phe gấu và cây nến', en: 'Bulls, bears and the candle' })} steps={steps} tools={(s) => (s >= 2 ? toggle : null)}
        stage={(s, pos) => {
          const k = into(pos, 2)
          const cam = blend(pos, CAM)
          const rot = 0.95 - 0.5 * clamp((pos - 1.6) / 5)
          return <>
            {k < 1 && <FightScene f={clamp(pos / 1.7)} op={1 - k} />}
            {k > 0 && <OhlcStage candle={c} focus={FOCUS[s]} view={cam} rot={rot} op={k} />}
          </>
        }} />
      <TwoPaths />
      <Block>
        <Quiz q={{ vi: 'Cây nến có O = 100, L = 96, C = 105. Giá thấp nhất là bao nhiêu?', en: 'A candle has O = 100, L = 96, C = 105. What is the lowest price?' }}
          opts={[
            { text: { vi: '96', en: '96' }, ok: true, fb: { vi: 'L (Low) = 96 là chỗ thấp nhất phe gấu kéo được — đầu dưới của râu.', en: 'L (Low) = 96 is the lowest point the bears reached — the bottom of the wick.' } },
            { text: { vi: '100', en: '100' }, fb: { vi: '100 là giá mở — đáy của thân nến thôi. Râu còn kéo xuống tới 96.', en: '100 is the open — only the bottom of the body. The wick goes down to 96.' } },
            { text: { vi: '105', en: '105' }, fb: { vi: '105 là giá đóng, nằm ở đầu trên thân nến xanh.', en: '105 is the close, at the top of this green body.' } },
            { text: { vi: 'Không biết được', en: 'Can’t tell' }, fb: { vi: 'Biết được: L chính là giá thấp nhất.', en: 'You can: L is the lowest price.' } },
          ]} />
      </Block>
    </section>
  )
}

function PathPanel({ path, p, title }: { path: number[]; p: number; title: string }) {
  const t = useT()
  const fmt = useFmt()
  const [ref, { w }] = useSize<HTMLDivElement>()
  const h = 260
  const y0 = 94, y1 = 110
  const Y = (v: number) => 24 + (1 - (v - y0) / (y1 - y0)) * (h - 44)
  const lineW = Math.max(60, w * 0.6)
  const cum = [0]
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + Math.abs(path[i] - path[i - 1]))
  const total = cum[cum.length - 1]
  const f = formAt(path, p)
  const X = (d: number) => 16 + (d / total) * (lineW - 30)
  const traveled = p * total
  const pts: string[] = []
  for (let i = 0; i < path.length; i++) {
    if (cum[i] <= traveled) pts.push(`${X(cum[i])},${Y(path[i])}`)
    else { const prevD = cum[i - 1]; const r = (traveled - prevD) / (cum[i] - prevD); pts.push(`${X(traveled)},${Y(path[i - 1] + (path[i] - path[i - 1]) * r)}`); break }
  }
  const c = f.candle
  const cx = lineW + (w - lineW - 56) / 2
  const up = c.c >= c.o
  const done = p >= 1
  const top = Math.max(c.o, c.c), bot = Math.min(c.o, c.c)
  const hiFirst = path.indexOf(Math.max(...path)) < path.indexOf(Math.min(...path))
  return (
    <figure className="path-panel">
      <figcaption><b>{title}</b> — {hiFirst ? t({ vi: 'phe bò đẩy lên trước, rồi phe gấu kéo xuống', en: 'bulls push up first, then bears pull down' }) : t({ vi: 'phe gấu kéo xuống trước, rồi phe bò đẩy lên', en: 'bears pull down first, then bulls push up' })}</figcaption>
      <div ref={ref} className="path-svg">
        {w > 0 && (
          <svg width={w} height={h} role="img" aria-label={title}>
            {[96, 100, 105, 108].map((v) => (
              <g key={v}><line x1={10} x2={w - 50} y1={Y(v)} y2={Y(v)} className="grid" /><text x={w - 44} y={Y(v) + 4} className="axis">{fmt(v)}</text></g>
            ))}
            <polyline points={pts.join(' ')} className="trace" />
            <circle cx={pts.length ? Number(pts[pts.length - 1].split(',')[0]) : 0} cy={Y(f.cur)} r={5} className="trace-dot" />
            <g className={`candle ${up ? 'up' : 'down'}`}>
              {c.h > top && <line x1={cx} x2={cx} y1={Y(c.h)} y2={Y(top)} className="wick" />}
              {c.l < bot && <line x1={cx} x2={cx} y1={Y(bot)} y2={Y(c.l)} className="wick" />}
              <rect x={cx - 15} width={30} y={Y(top)} height={Math.max(2, Y(bot) - Y(top))} className="body" rx={2} />
            </g>
            <text x={10} y={h - 4} className="badge left">{done ? t({ vi: 'Kết quả: O 100 · H 108 · L 96 · C 105', en: 'Result: O 100 · H 108 · L 96 · C 105' }) : t({ vi: 'Một diễn biến giả lập có thể xảy ra', en: 'One possible simulated path' })}</text>
          </svg>
        )}
      </div>
    </figure>
  )
}

function TwoPaths() {
  const t = useT()
  const pl = usePlayer(7000)
  return (
    <Block className="two-paths">
      <div ref={pl.ref}>
        <h3>{t({ vi: 'Hai trận đấu khác nhau, cùng một cây nến', en: 'Two different fights, the same candle' })}</h3>
        <p className="muted">{t({ vi: 'Cuộn xuống để chạy cả hai trận cùng lúc.', en: 'Scroll down to play both fights at once.' })}</p>
        <div className="grid2">
          <PathPanel path={D.PATH_HIGH_FIRST} p={pl.p} title={t({ vi: 'Trận 1', en: 'Fight 1' })} />
          <PathPanel path={D.PATH_LOW_FIRST} p={pl.p} title={t({ vi: 'Trận 2', en: 'Fight 2' })} />
        </div>
        <PlayerControls pl={pl} label={t({ vi: 'Tua diễn biến', en: 'Scrub the path' })} />
        <p className="note">{t({
          vi: 'Hai trận diễn ra rất khác nhau, nhưng khi hết giờ đều cho ra cùng một cây nến (O 100, H 108, L 96, C 105). Vì vậy chỉ nhìn cây nến đã đóng, bạn không biết được giá lên đỉnh trước hay xuống đáy trước.',
          en: 'The two fights went very differently, yet both end as the same candle (O 100, H 108, L 96, C 105). So from a finished candle alone you can’t tell whether price hit the high or the low first.',
        })}</p>
      </div>
    </Block>
  )
}
