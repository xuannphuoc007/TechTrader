// Original bull & bear characters (simple shapes). Bull = buyers (teal), bear = sellers (coral).

export function BullHead({ x = 0, y = 0, s = 1, glow = false }: { x?: number; y?: number; s?: number; glow?: boolean }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} className={glow ? 'mascot glow-up' : 'mascot'}>
      <path d="M-14,-12 C-26,-14 -31,-25 -27,-33 C-23,-25 -18,-21 -10,-20 Z" fill="#f4ead2" />
      <path d="M14,-12 C26,-14 31,-25 27,-33 C23,-25 18,-21 10,-20 Z" fill="#f4ead2" />
      <ellipse cx={-20} cy={-6} rx={7} ry={4} fill="#1f9e8a" transform="rotate(-20 -20 -6)" />
      <ellipse cx={20} cy={-6} rx={7} ry={4} fill="#1f9e8a" transform="rotate(20 20 -6)" />
      <circle r={18} fill="#2ED3B7" />
      <ellipse cy={9} rx={12} ry={8} fill="#c4f5ec" />
      <circle cx={-4.5} cy={9} r={1.8} fill="#0d4a41" />
      <circle cx={4.5} cy={9} r={1.8} fill="#0d4a41" />
      <circle cx={-7} cy={-4} r={3} fill="#0b0d10" />
      <circle cx={7} cy={-4} r={3} fill="#0b0d10" />
      <circle cx={-6} cy={-5} r={1} fill="#fff" />
      <circle cx={8} cy={-5} r={1} fill="#fff" />
      <path d="M-6,-13 Q0,-17 6,-13" stroke="#1f9e8a" strokeWidth={2} fill="none" strokeLinecap="round" />
    </g>
  )
}

export function BearHead({ x = 0, y = 0, s = 1, glow = false }: { x?: number; y?: number; s?: number; glow?: boolean }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} className={glow ? 'mascot glow-down' : 'mascot'}>
      <circle cx={-14} cy={-14} r={7} fill="#e85a4d" />
      <circle cx={14} cy={-14} r={7} fill="#e85a4d" />
      <circle cx={-14} cy={-14} r={3.5} fill="#ffc9c2" />
      <circle cx={14} cy={-14} r={3.5} fill="#ffc9c2" />
      <circle r={18} fill="#FF6F61" />
      <ellipse cy={7} rx={10} ry={7.5} fill="#ffd6d0" />
      <ellipse cy={4} rx={4} ry={2.8} fill="#4a1712" />
      <path d="M0,7 L0,10 M-3,11 Q0,13 3,11" stroke="#4a1712" strokeWidth={1.5} fill="none" strokeLinecap="round" />
      <circle cx={-7} cy={-4} r={3} fill="#0b0d10" />
      <circle cx={7} cy={-4} r={3} fill="#0b0d10" />
      <circle cx={-6} cy={-5} r={1} fill="#fff" />
      <circle cx={8} cy={-5} r={1} fill="#fff" />
    </g>
  )
}

/** Full-body bull, pushing upward (head raised). Origin = centre of body. */
export function Bull({ x, y, s = 1, glow = false, op = 1 }: { x: number; y: number; s?: number; glow?: boolean; op?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
      {glow && <ellipse cy={30} rx={44} ry={8} fill="rgba(46,211,183,.25)" />}
      <rect x={-26} y={10} width={9} height={20} rx={4} fill="#1f9e8a" />
      <rect x={-12} y={12} width={9} height={18} rx={4} fill="#1f9e8a" />
      <rect x={6} y={12} width={9} height={18} rx={4} fill="#1f9e8a" />
      <rect x={19} y={10} width={9} height={20} rx={4} fill="#1f9e8a" />
      <ellipse rx={34} ry={20} fill="#26bfa5" />
      <path d="M32,-4 Q44,-8 42,6" stroke="#26bfa5" strokeWidth={4} fill="none" strokeLinecap="round" />
      <BullHead x={-28} y={-22} s={1} glow={glow} />
    </g>
  )
}

/** Full-body bear, pressing downward (standing, paws raised). Origin = centre of body. */
export function Bear({ x, y, s = 1, glow = false, op = 1 }: { x: number; y: number; s?: number; glow?: boolean; op?: number }) {
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} opacity={op}>
      {glow && <ellipse cy={34} rx={40} ry={8} fill="rgba(255,111,97,.25)" />}
      <rect x={-20} y={14} width={13} height={20} rx={6} fill="#d94f43" />
      <rect x={7} y={14} width={13} height={20} rx={6} fill="#d94f43" />
      <ellipse rx={28} ry={24} fill="#f2665a" />
      <ellipse cy={4} rx={15} ry={14} fill="#ffb3aa" opacity={0.6} />
      <ellipse cx={-30} cy={-6} rx={8} ry={12} fill="#e85a4d" transform="rotate(25 -30 -6)" />
      <ellipse cx={30} cy={-6} rx={8} ry={12} fill="#e85a4d" transform="rotate(-25 30 -6)" />
      <BearHead x={0} y={-36} s={1} glow={glow} />
    </g>
  )
}
