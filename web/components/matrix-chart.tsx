export type MatrixPoint = {
  id: string
  name: string
  marginPct: number
  sold30: number
  classification: 'star' | 'plowhorse' | 'puzzle' | 'dog'
}

export const CLASS_COLOR: Record<MatrixPoint['classification'], string> = {
  star: '#5C7A3B',
  plowhorse: '#F3B61F',
  puzzle: '#2D5BFF',
  dog: '#E4572E',
}

export function MatrixChart({
  points,
  marginMid,
  soldMid,
  maxSold,
  maxMargin,
}: {
  points: MatrixPoint[]
  marginMid: number
  soldMid: number
  maxSold: number
  maxMargin: number
}) {
  const W = 560
  const H = 320
  const pad = { l: 44, r: 16, t: 16, b: 34 }
  const plotW = W - pad.l - pad.r
  const plotH = H - pad.t - pad.b
  const x = (margin: number) => pad.l + (Math.min(margin, maxMargin) / (maxMargin || 1)) * plotW
  const y = (sold: number) => pad.t + plotH - (Math.min(sold, maxSold) / (maxSold || 1)) * plotH

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="menu engineering matrix">
      <rect x={pad.l} y={pad.t} width={plotW} height={plotH} fill="#F4F1EA" stroke="#101010" strokeWidth="2" />
      <line x1={x(marginMid)} y1={pad.t} x2={x(marginMid)} y2={pad.t + plotH} stroke="#101010" strokeDasharray="4 4" />
      <line x1={pad.l} y1={y(soldMid)} x2={pad.l + plotW} y2={y(soldMid)} stroke="#101010" strokeDasharray="4 4" />
      <text x={pad.l + 6} y={pad.t + 14} fontSize="10" fill="#6B6862">puzzles</text>
      <text x={pad.l + plotW - 52} y={pad.t + 14} fontSize="10" fill="#6B6862">stars</text>
      <text x={pad.l + 6} y={pad.t + plotH - 6} fontSize="10" fill="#6B6862">dogs</text>
      <text x={pad.l + plotW - 70} y={pad.t + plotH - 6} fontSize="10" fill="#6B6862">plowhorses</text>
      {points.map((p) => (
        <g key={p.id}>
          <circle cx={x(p.marginPct)} cy={y(p.sold30)} r={6} fill={CLASS_COLOR[p.classification]} stroke="#101010" strokeWidth="1.5" />
          <title>{`${p.name} · ${p.marginPct.toFixed(1)}% margin · ${p.sold30} sold`}</title>
        </g>
      ))}
      <text x={pad.l} y={H - 10} fontSize="10" fill="#6B6862">margin % →</text>
      <text x={4} y={pad.t + plotH / 2} fontSize="10" fill="#6B6862" transform={`rotate(-90 12 ${pad.t + plotH / 2})`}>units sold →</text>
    </svg>
  )
}
