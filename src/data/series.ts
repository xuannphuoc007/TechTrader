// All price data in this lesson is simulated and fixed, so every visit plays the same scenario.
import { C, walk, zigzag, aggregate, type Candle } from '../lib/candles'

export type Zone = { lo: number; hi: number }
export const SUP: Zone = { lo: 98, hi: 100 }
export const RES: Zone = { lo: 110, hi: 112 }

/* ---------- Chapter 1: the single candle ---------- */
export const OHLC_BULL = C(100, 108, 96, 105)
export const OHLC_BEAR = C(105, 108, 96, 100)
/** Bulls vs bears: bears pull price down first, bulls push it to the high, bears push it back a little before the close. */
export const FIGHT_PATH = [100, 98.4, 96, 98, 101.5, 104, 108, 106.5, 105]
/** Two intrabar paths that produce the same OHLC (100/108/96/105). */
export const PATH_HIGH_FIRST = [100, 102.5, 105, 108, 106, 103, 99.5, 96, 98.5, 101, 103.5, 105]
export const PATH_LOW_FIRST = [100, 98.5, 96, 97.5, 100.5, 103, 106, 108, 106.5, 104, 103.5, 105]

/* ---------- Pin bar shared by hero, intro and chapter 4 ---------- */
export const PIN = C(100.5, 101.3, 96.6, 101.0)
export const PIN_DOMAIN = { y0: 88, y1: 112 }
/** Context A: pin bar in the middle of a range (support 92–94, resistance 106–108). */
export const PIN_MID_ZONES = { sup: { lo: 92, hi: 94 }, res: { lo: 106, hi: 108 } }
export const PIN_MID: Candle[] = [
  ...walk(99, [
    [102, 0.4, 0.4], [104.6, 0.5, 0.3], [106.4, 0.9, 0.3], [104, 0.3, 0.4], [101.4, 0.3, 0.4],
    [98.6, 0.4, 0.3], [95.8, 0.4, 0.5], [94.6, 0.3, 0.9], [96.9, 0.4, 0.3], [99.2, 0.4, 0.3], [100.5, 0.5, 0.3],
  ]),
  PIN,
]
/** Context B: decline into support 98–100, wick below the zone, close back above it. */
export const PIN_SUP: Candle[] = [
  ...walk(110.5, [
    [109.2, 0.3, 0.3], [107.6, 0.3, 0.4], [106.6, 0.5, 0.3], [105.0, 0.3, 0.4], [103.9, 0.4, 0.3],
    [104.4, 0.4, 0.3], [103.0, 0.2, 0.3], [101.9, 0.3, 0.4], [100.5, 0.3, 0.3],
  ]),
  PIN,
]

/** A clean pin bar at support that still fails afterwards (limits section). */
export const PIN_FAIL = walk(101.0, [[101.8, 0.4, 0.3], [100.4, 0.3, 0.3], [98.9, 0.3, 0.4], [97.1, 0.3, 0.4], [95.6, 0.4, 0.5]])

/* ---------- Intro: Person A vs Person B ---------- */
export const AB_REF_LOW = 97.2
export const AB_HISTORY = walk(106, [
  [107.6, 0.4, 0.3], [109.3, 0.8, 0.3], [107.9, 0.3, 0.3], [105.6, 0.3, 0.4], [103.8, 0.4, 0.3],
  [101.9, 0.3, 0.4], [100.4, 0.4, 0.3], [99.1, 0.3, 1.9], [103.0, 0.5, 0.3],
])
export const AB_FUTURE = walk(103, [
  [104.0, 0.5, 0.4], [102.2, 0.3, 0.3], [100.6, 0.4, 0.3], [99.0, 0.5, 0.4], [97.8, 0.4, 0.5], [96.4, 0.3, 0.4], [95.3, 0.4, 0.5],
])

/* ---------- Chapter 2: structure ---------- */
export const UPTREND = zigzag(100, [
  { to: 104, n: 4 }, { to: 102, n: 3 }, { to: 107, n: 4 }, { to: 104.5, n: 3 }, { to: 110, n: 4 }, { to: 107.5, n: 3 }, { to: 113, n: 4 }, { to: 111.6, n: 2 },
], { seed: 11 })
export const UPTREND_UNCONFIRMED = UPTREND.length - 2 // the last peak is not confirmed yet at this count
export const DOWNTREND = zigzag(112, [
  { to: 108, n: 4 }, { to: 110, n: 3 }, { to: 105, n: 4 }, { to: 107.5, n: 3 }, { to: 102, n: 4 }, { to: 104.5, n: 3 }, { to: 99, n: 4 }, { to: 100.6, n: 2 },
], { seed: 5 })
export const RANGE = zigzag(104, [
  { to: 109.5, n: 4 }, { to: 101, n: 5 }, { to: 109.8, n: 5 }, { to: 100.6, n: 5 }, { to: 109.2, n: 5 }, { to: 101.0, n: 4 }, { to: 104, n: 3 },
], { seed: 3 })
export const EX_DOWN = zigzag(110, [
  { to: 106, n: 3 }, { to: 108, n: 3 }, { to: 103.5, n: 4 }, { to: 105.8, n: 3 }, { to: 101, n: 4 }, { to: 102.8, n: 3 },
], { seed: 21 })
export const EX_SHORT = zigzag(104, [{ to: 100, n: 4 }, { to: 103, n: 3 }, { to: 101.6, n: 3 }], { seed: 9 })
export const QUIZ_UP = zigzag(96, [
  { to: 100, n: 3 }, { to: 98, n: 3 }, { to: 103, n: 4 }, { to: 100.8, n: 3 }, { to: 106, n: 4 }, { to: 104, n: 3 },
], { seed: 31 })

/* Multi-timeframe: M15 generated first, H4 = every 16 M15 candles aggregated, so both always agree. */
export const M15 = zigzag(100, [
  { to: 106, n: 40 }, { to: 103.5, n: 24 }, { to: 110, n: 40 }, { to: 107.8, n: 24 }, { to: 113, n: 32 },
  { to: 111.6, n: 5 }, { to: 112.5, n: 4 }, { to: 110.4, n: 6 }, { to: 111.4, n: 4 }, { to: 109.4, n: 6 }, { to: 110.0, n: 7 },
], { seed: 17, wick: 0.16, noise: 0.18 })
export const H4 = aggregate(M15, 16)
export const M15_VIEW = 32 // the last 32 M15 candles = the last 2 H4 candles

/* Bull vs bear battles (chapter 2) */
export const RS_SUP = { lo: 98, hi: 100 }
export const RS_RES = { lo: 108, hi: 110 }
/** A range where both sides defend their zone, with one sweep above the ceiling and one below the floor. */
export const RANGE_SWEEP = walk(103, [
  [105.2, 0.3, 0.3], [107.4, 0.4, 0.3], [108.8, 0.7, 0.3], [106.9, 0.3, 0.3], [104.5, 0.3, 0.4], [102.0, 0.3, 0.3],
  [100.6, 0.3, 0.8], [102.4, 0.4, 0.3], [104.8, 0.4, 0.3], [107.0, 0.4, 0.3], [109.4, 1.9, 0.3], [107.2, 0.3, 0.3],
  [104.6, 0.3, 0.4], [102.3, 0.3, 0.3], [100.2, 0.3, 0.4], [100.4, 0.4, 3.8], [102.6, 0.3, 0.3], [105.1, 0.4, 0.3],
  [107.6, 0.4, 0.3], [108.9, 0.5, 0.3], [106.8, 0.3, 0.3], [104.4, 0.3, 0.3],
])
export const SWEEP = { up: 10, down: 15 }
/** An uptrend that runs out of steam: lower high, then a lower low — the bears take over. */
export const TRANSITION = zigzag(100, [
  { to: 104, n: 4 }, { to: 102, n: 3 }, { to: 107, n: 4 }, { to: 104.6, n: 3 }, { to: 106.2, n: 3 }, { to: 101.8, n: 4 }, { to: 103.6, n: 3 }, { to: 99, n: 4 }, { to: 100.6, n: 2 },
], { seed: 41 })

/* ---------- Chapter 3: support & resistance ---------- */
export const SR_RANGE = walk(104.5, [
  [106.2, 0.3, 0.4], [108.0, 0.4, 0.3], [109.4, 0.9, 0.2], [107.6, 0.3, 0.3], [105.5, 0.4, 0.3], [103.4, 0.5, 0.3],
  [101.6, 0.4, 0.6], [100.9, 0.5, 1.1], [102.8, 0.4, 0.3], [105.0, 0.5, 0.3], [107.2, 0.4, 0.3], [108.9, 2.3, 0.4],
  [106.4, 0.3, 0.4], [104.0, 0.4, 0.3], [101.9, 0.3, 0.4], [100.8, 0.4, 3.5], [102.9, 0.4, 0.3], [104.6, 0.5, 0.3],
  [103.0, 0.4, 0.3], [101.0, 0.3, 0.4], [99.2, 0.4, 0.5], [97.4, 0.3, 0.4], [96.0, 0.4, 0.5], [95.2, 0.6, 0.4],
])
export const SR_EVENTS = { touchRes: 2, touchSup: 7, rejectRes: 11, wickSup: 15, closeOut: 21 }
export const BRK_HISTORY = walk(105, [
  [107, 0.3, 0.3], [109.2, 0.5, 0.3], [111.0, 0.7, 0.3], [109.8, 0.4, 0.5], [111.6, 0.4, 0.3], [113.4, 0.5, 0.3],
  [115.6, 0.5, 0.3], [116.8, 0.6, 0.4], [114.9, 0.3, 0.3], [113.2, 0.3, 0.4],
])
export const BRK_HELD = walk(113.2, [[112.6, 0.3, 1.3], [114.4, 0.4, 0.3], [116.2, 0.5, 0.3], [117.5, 0.5, 0.4]])
export const BRK_FAILED = walk(113.2, [[111.4, 0.3, 0.5], [109.4, 0.4, 0.3], [107.8, 0.3, 0.4], [106.5, 0.4, 0.4]])
export const WICK_Q: Candle[] = [...walk(104, [[106, 0.3, 0.3], [108, 0.4, 0.3], [109.6, 0.4, 0.3]]), C(109.6, 112.8, 109.2, 111.0)]

/* ---------- Chapter 4: patterns ---------- */
export const ENG_SUP: Candle[] = [
  ...walk(106, [[104.5, 0.3, 0.3], [103, 0.3, 0.4], [101.5, 0.3, 0.3], [100.3, 0.3, 0.5], [99.4, 0.2, 0.5]]),
  C(99.3, 101.3, 98.7, 101.0),
]
export const ENG_RES: Candle[] = [
  ...walk(101, [[102.8, 0.3, 0.3], [104.6, 0.4, 0.3], [106.4, 0.3, 0.4], [108.2, 0.4, 0.3], [109.4, 0.5, 0.3], [108.7, 0.2, 0.3]]),
  C(108.6, 109.95, 108.4, 109.7),
]
export const DOJI_RALLY: Candle[] = [...walk(100, [[102, 0.3, 0.2], [104.3, 0.3, 0.3], [106.8, 0.4, 0.3], [109.2, 0.4, 0.3]]), C(109.2, 110.8, 107.9, 109.3)]
export const DOJI_UP = walk(109.3, [[111.0, 0.4, 0.3], [112.4, 0.5, 0.3], [113.1, 0.4, 0.4]])
export const DOJI_DOWN = walk(109.3, [[107.6, 0.3, 0.4], [106.0, 0.3, 0.3], [105.1, 0.4, 0.4]])
export const DOJI_CHOP: Candle[] = [...walk(104, [[105, 0.4, 0.3], [104.2, 0.4, 0.3], [105.1, 0.3, 0.4], [104.4, 0.4, 0.3], [105.0, 0.3, 0.4]]), C(105.0, 105.9, 104.1, 104.95)]
export const IB: Candle[] = [...walk(100, [[101.8, 0.3, 0.3], [103.5, 0.4, 0.3]]), C(103.5, 107.4, 103.1, 106.9), C(106.9, 107.1, 105.4, 105.9)]
export const IB_CONT = [C(105.9, 108.2, 105.6, 107.9), ...walk(107.9, [[109.3, 0.4, 0.3], [110.5, 0.4, 0.4]])]
export const IB_FAIL = [C(105.9, 107.9, 105.6, 107.6), ...walk(107.6, [[105.2, 0.2, 0.3], [103.6, 0.3, 0.4]])]
export const IB_CHOP: Candle[] = [...walk(104, [[104.8, 0.3, 0.3], [104.1, 0.3, 0.3], [104.9, 0.3, 0.3]]), C(104.9, 105.6, 104.0, 104.3), C(104.3, 105.2, 104.2, 104.8)]

/* ---------- Chapter 5: one context, three decisions ---------- */
export const A_HISTORY: Candle[] = [
  ...walk(101, [[102.8, 0.4, 0.3], [104.9, 0.4, 0.3], [106.6, 0.5, 0.3], [108.3, 0.6, 0.3], [107.0, 0.3, 0.3], [105.6, 0.3, 0.4]]),
  C(105.4, 105.9, 102.7, 105.7),
]
export const A_FUTURE = walk(105.7, [[106.4, 0.4, 0.3], [104.8, 0.3, 0.4], [105.9, 0.4, 0.3], [104.1, 0.3, 0.4], [105.2, 0.4, 0.3], [103.9, 0.3, 0.4]])
export const BC_HISTORY: Candle[] = [
  ...walk(107, [[105.8, 0.3, 0.3], [104.3, 0.3, 0.4], [102.9, 0.3, 0.3], [101.2, 0.3, 0.4], [102.0, 0.4, 0.3], [100.6, 0.2, 0.3], [99.0, 0.3, 0.3]]),
  C(99.0, 100.9, 96.8, 100.6),
]
export const PLAN = { trigger: 102.4, invalid: 96.8, dropBelow: 98 }
export const B_FUTURE = walk(100.6, [[101.6, 0.3, 0.4], [103.1, 0.4, 0.3], [104.9, 0.4, 0.3], [106.8, 0.5, 0.3], [108.6, 0.4, 0.4], [109.7, 0.6, 0.3]])
export const C1_FUTURE = walk(100.6, [[101.4, 0.4, 0.3], [102.0, 0.3, 0.4], [100.4, 0.3, 0.3], [98.9, 0.3, 0.4], [97.5, 0.4, 0.3], [96.2, 0.4, 0.4]])
export const C2_FUTURE = walk(100.6, [[101.7, 0.3, 0.3], [102.9, 0.3, 0.3], [101.3, 0.3, 0.3], [99.2, 0.3, 0.4], [97.6, 0.4, 0.3], [96.3, 0.4, 0.4], [95.4, 0.3, 0.4]])

/* ---------- Chapter 7 ---------- */
export const Q1 = C(106, 109, 101, 103)
