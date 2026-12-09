import { getInsights } from '@/lib/data'
import { egp, pct, signed } from '@/lib/format'
import { Stat } from '@/components/stat'
import { EmptyState } from '@/components/empty-state'

export const dynamic = 'force-dynamic'

function IndexChart({ series }: { series: { label: string; index: number }[] }) {
  const W = 560
  const H = 220
  const pad = { l: 38, r: 14, t: 14, b: 28 }
  const values = series.map((s) => s.index)
  const min = Math.min(...values, 100) - 1
  const max = Math.max(...values, 101) + 1
  const x = (i: number) => pad.l + (i / Math.max(series.length - 1, 1)) * (W - pad.l - pad.r)
  const y = (v: number) => pad.t + (1 - (v - min) / (max - min)) * (H - pad.t - pad.b)
  const line = series.map((s, i) => `${i === 0 ? 'M' : 'L'} ${x(i)} ${y(s.index)}`).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="cost index">
      <line x1={pad.l} y1={y(100)} x2={W - pad.r} y2={y(100)} stroke="#101010" strokeDasharray="4 4" opacity="0.4" />
      <path d={line} fill="none" stroke="#E4572E" strokeWidth="3" strokeLinecap="round" />
      {series.map((s, i) => (
        <g key={s.label}>
          <circle cx={x(i)} cy={y(s.index)} r={4.5} fill="#E4572E" stroke="#101010" strokeWidth="1.5" />
          <text x={x(i)} y={H - 8} fontSize="10" fill="#6B6862" textAnchor="middle">
            {s.label}
          </text>
          <text x={x(i)} y={y(s.index) - 9} fontSize="10" fill="#101010" textAnchor="middle">
            {s.index.toFixed(1)}
          </text>
        </g>
      ))}
    </svg>
  )
}

export default async function InsightsPage() {
  let data: Awaited<ReturnType<typeof getInsights>>
  try {
    data = await getInsights()
  } catch (error) {
    return <EmptyState title="Mise needs its database" body={error instanceof Error ? error.message : String(error)} />
  }

  const latest = data.series[data.series.length - 1]?.index ?? 100
  const first = data.series[0]?.index ?? 100

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="label">cost drift</p>
        <h1 className="mt-1 text-[32px] font-extrabold leading-none sm:text-[40px]">What the price book did</h1>
        <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-soft">
          A basket index of every logged ingredient, rebased to the first price we recorded, plus what the drift costs at
          current usage.
        </p>
      </header>

      <section className="card grid grid-cols-2 gap-6 p-5 sm:grid-cols-4">
        <Stat label="basket index" value={latest.toFixed(1)} hint={`rebased at 100 · ${signed(latest - first)}`} tone="tomato" />
        <Stat label="extra spend" value={egp(data.extraPerMonth)} hint="per month at current usage" tone="tomato" />
        <Stat label="logged changes" value={String(data.logCount)} hint="every pack price edit writes one" />
        <Stat label="worst line" value={data.movers[0] ? signed(data.movers[0].changePct) : '—'} hint={data.movers[0]?.ingredient.name ?? 'none'} />
      </section>

      <section className="card p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="text-[16px] font-semibold">Basket index</h2>
          <span className="label">100 = first recorded price</span>
        </div>
        <div className="mt-3">
          <IndexChart series={data.series} />
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b-2 border-ink px-4 py-3">
          <h2 className="text-[16px] font-semibold">What is driving it</h2>
          <p className="label mt-1">extra cost per month at current usage, highest first</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse">
            <thead>
              <tr>
                <th className="th">ingredient</th>
                <th className="th text-right">then</th>
                <th className="th text-right">now</th>
                <th className="th text-right">change</th>
                <th className="th text-right">usage / month</th>
                <th className="th text-right">extra cost</th>
              </tr>
            </thead>
            <tbody>
              {data.movers.map((mover) => (
                <tr key={mover.ingredient._id}>
                  <td className="td font-semibold">{mover.ingredient.name}</td>
                  <td className="td text-right tabular-nums">{egp(mover.start)}</td>
                  <td className="td text-right tabular-nums">{egp(mover.ingredient.packPrice)}</td>
                  <td className="td text-right tabular-nums">{pct(mover.changePct)}</td>
                  <td className="td text-right tabular-nums">
                    {mover.monthlyQty.toFixed(1)} {mover.ingredient.unit}
                  </td>
                  <td className="td text-right font-semibold tabular-nums">{egp(Math.max(0, mover.extraPerMonth))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
