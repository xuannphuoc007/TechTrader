import * as S from '../src/data/series'
import { isValid, pivots, pinBar, engulfing, doji, insideBar, type Candle } from '../src/lib/candles'

let fail = 0
const ok = (cond: boolean, msg: string) => { if (!cond) { fail++; console.error('✗', msg) } }
const isCandle = (x: any) => x && typeof x === 'object' && 'o' in x && 'h' in x
for (const [k, v] of Object.entries(S)) {
  const arr: Candle[] = (Array.isArray(v) && isCandle(v[0]) ? v : isCandle(v) ? [v as Candle] : []) as Candle[]
  arr.forEach((c, i) => ok(isValid(c), `${k}[${i}] invalid ${JSON.stringify(c)}`))
}
const lab = (cs: Candle[], upto?: number) => pivots(cs, 2, upto).map((p) => `${p.label}@${p.i}:${p.price}`).join(' ')
const verbose = process.argv.includes('-v')
const show = (n: string, cs: Candle[], upto?: number) => verbose && console.log(n.padEnd(12), lab(cs, upto))

// Structure sequences must read as taught
const seq = (cs: Candle[], upto?: number) => pivots(cs, 2, upto).map((p) => p.label).join(',')
show('UP', S.UPTREND); show('UP-unconf', S.UPTREND, S.UPTREND_UNCONFIRMED); show('DOWN', S.DOWNTREND); show('RANGE', S.RANGE)
show('EX_DOWN', S.EX_DOWN); show('EX_SHORT', S.EX_SHORT); show('QUIZ_UP', S.QUIZ_UP); show('M15view', S.M15.slice(-S.M15_VIEW)); show('H4', S.H4)
ok(seq(S.UPTREND) === 'H0,L0,HH,HL,HH,HL,HH', 'uptrend labels ' + seq(S.UPTREND))
ok(seq(S.UPTREND, S.UPTREND_UNCONFIRMED) === 'H0,L0,HH,HL,HH,HL', 'uptrend last peak must be unconfirmed')
ok(seq(S.DOWNTREND) === 'L0,H0,LL,LH,LL,LH,LL', 'downtrend labels ' + seq(S.DOWNTREND))
ok(seq(S.EX_DOWN) === 'L0,H0,LL,LH,LL', 'ex down ' + seq(S.EX_DOWN))
ok(pivots(S.EX_SHORT).filter((p) => p.type === 'H').length <= 1 && pivots(S.EX_SHORT).filter((p) => p.type === 'L').length <= 1, 'ex short must have ≤1 swing each')
ok(seq(S.QUIZ_UP) === 'H0,L0,HH,HL,HH', 'quiz up ' + seq(S.QUIZ_UP))
ok(S.M15.length % 16 === 0, 'M15 length multiple of 16: ' + S.M15.length)
const mv = pivots(S.M15.slice(-S.M15_VIEW))
ok(mv.filter((p) => p.label === 'LH' || p.label === 'LL').length >= 2 && !mv.some((p) => p.label === 'HH' || p.label === 'HL'), 'M15 view must be LH/LL: ' + mv.map((p) => p.label))
const h4 = S.H4
ok(h4[h4.length - 1].c < h4[h4.length - 1].o && h4[h4.length - 2].c < h4[h4.length - 2].o, 'last two H4 candles red')
ok(h4[h4.length - 1].l > h4[Math.floor(h4.length / 2)].l, 'H4 still in uptrend (last low above mid low)')

// Battles
const sw = S.RANGE_SWEEP
ok(sw[S.SWEEP.up].h > S.RS_RES.hi && sw[S.SWEEP.up].c < S.RS_RES.hi, 'sweep up')
ok(sw[S.SWEEP.down].l < S.RS_SUP.lo && sw[S.SWEEP.down].c > S.RS_SUP.hi, 'sweep down')
ok(sw.every((c, i) => i === S.SWEEP.up || i === S.SWEEP.down || (c.h <= S.RS_RES.hi && c.l >= S.RS_SUP.lo)), 'range stays inside apart from sweeps')
ok(seq(S.TRANSITION) === 'H0,L0,HH,HL,LH,LL,LH,LL', 'transition ' + seq(S.TRANSITION))
// Patterns follow the lesson conventions
ok(pinBar(S.PIN) === 'bull', 'PIN is bull pin')
ok(S.PIN_MID.at(-1) === S.PIN && S.PIN_SUP.at(-1) === S.PIN, 'same pin in both contexts')
ok(S.PIN.l < S.SUP.lo && S.PIN.c > S.SUP.hi, 'pin pierces and closes above support')
ok(S.PIN.l > S.PIN_MID_ZONES.sup.hi && S.PIN.h < S.PIN_MID_ZONES.res.lo, 'pin mid-range')
ok(pinBar(S.A_HISTORY.at(-1)!) === 'bull', 'A pin')
ok(engulfing(S.ENG_SUP.at(-2)!, S.ENG_SUP.at(-1)!) === 'bull', 'eng sup')
ok(engulfing(S.ENG_RES.at(-2)!, S.ENG_RES.at(-1)!) === 'bull', 'eng res')
ok(S.ENG_RES.at(-1)!.h < S.RES.lo, 'eng res below resistance')
ok(doji(S.DOJI_RALLY.at(-1)!) && doji(S.DOJI_CHOP.at(-1)!), 'dojis')
ok(insideBar(S.IB.at(-2)!, S.IB.at(-1)!) && insideBar(S.IB_CHOP.at(-2)!, S.IB_CHOP.at(-1)!), 'inside bars')
ok(S.IB_CONT[0].h > S.IB.at(-2)!.h && S.IB_FAIL[0].h > S.IB.at(-2)!.h && S.IB_FAIL.at(-1)!.c < S.IB.at(-2)!.c, 'ib outcomes')

// S/R events
const E = S.SR_EVENTS, R = S.SR_RANGE
ok(R[E.touchRes].h >= S.RES.lo && R[E.touchRes].h < S.RES.hi && R[E.touchRes].c < S.RES.lo, 'touch res')
ok(R[E.touchSup].l <= S.SUP.hi && R[E.touchSup].l >= S.SUP.lo && R[E.touchSup].c > S.SUP.hi, 'touch sup')
ok(R[E.wickSup].l < S.SUP.lo && R[E.wickSup].c > S.SUP.hi, 'wick sup')
ok(R[E.closeOut].c < S.SUP.lo && R.slice(E.closeOut + 1).every((c) => c.c < S.SUP.lo), 'close out + continue')
const q = S.WICK_Q.at(-1)!
ok(q.h > 112 && q.c === 111, 'wick quiz candle')
ok(S.BRK_HISTORY.some((c) => c.c > S.RES.hi) && S.BRK_HELD[0].l < S.RES.hi && S.BRK_HELD.every((c) => c.c > S.RES.hi), 'retest held')
ok(S.BRK_FAILED.some((c) => c.c < S.RES.lo), 'retest failed')

ok(S.PIN_FAIL[0].o === S.PIN.c && S.PIN_FAIL.some((c) => c.c < S.SUP.lo), 'pin fail')
// Intro A/B
const last = S.AB_HISTORY.at(-1)!
ok(Math.min(...S.AB_HISTORY.map((c) => c.l)) === S.AB_REF_LOW, 'AB ref low')
ok(last.c > S.SUP.hi && last.c < S.RES.lo && last.c > last.o, 'AB last candle green inside range')
ok(S.AB_FUTURE.some((c) => c.c < S.AB_REF_LOW), 'AB B scenario fails')
ok(S.AB_FUTURE[0].o === last.c, 'AB continuity')

// Chapter 5 plan
const sweep = S.BC_HISTORY.at(-1)!
ok(sweep.l === S.PLAN.invalid && sweep.l < S.SUP.lo && sweep.c > S.SUP.hi, 'sweep candle')
ok(S.BC_HISTORY[4].h === S.PLAN.trigger && S.BC_HISTORY.slice(5).every((c) => c.h < S.PLAN.trigger), 'trigger = recent bounce high')

const trig = (f: Candle[]) => f.findIndex((c) => c.c > S.PLAN.trigger)
ok(trig(S.B_FUTURE) >= 0 && S.B_FUTURE.at(-1)!.h >= S.RES.lo && S.B_FUTURE.every((c) => c.c > S.PLAN.invalid), 'B triggers & reaches opposite zone')
ok(trig(S.C1_FUTURE) === -1 && S.C1_FUTURE.some((c) => c.c < S.PLAN.dropBelow), 'C1 not confirmed, dropped')
const t2 = trig(S.C2_FUTURE)
ok(t2 >= 0 && S.C2_FUTURE.slice(t2).some((c) => c.c < S.PLAN.invalid), 'C2 triggered then invalidated')
ok(S.C2_FUTURE.slice(0, t2).every((c) => c.c >= S.PLAN.dropBelow), 'C2 not dropped before trigger')
// Futures never change the fixed y-domain of the exercise (92–116)
for (const f of [S.A_HISTORY, S.A_FUTURE, S.BC_HISTORY, S.B_FUTURE, S.C1_FUTURE, S.C2_FUTURE, S.AB_HISTORY, S.AB_FUTURE])
  ok(f.every((c) => c.l > 92 && c.h < 116), 'domain 92–116')

if (fail) { console.error(`\n${fail} data check(s) failed`); process.exit(1) }
console.log('✓ all data checks passed')
