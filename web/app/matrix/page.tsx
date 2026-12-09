import { getMatrix } from '@/lib/data'
import { MatrixChart, CLASS_COLOR } from '@/components/matrix-chart'
import { pct } from '@/lib/format'
import { EmptyState } from '@/components/empty-state'

export const dynamic = 'force-dynamic'

const LABELS = [
  { key: 'star' as const, title: 'Stars', note: 'high margin, high volume' },
  { key: 'plowhorse' as const, title: 'Plowhorses', note: 'popular, thin margin' },
  { key: 'puzzle' as const, title: 'Puzzles', note: 'good margin, slow' },
  { key: 'dog' as const, title: 'Dogs', note: 'slow and thin' },
]

export default async function MatrixPage() {
  let data: Awaited<ReturnType<typeof getMatrix>>
  try {
    data = await getMatrix()
  } catch (error) {
    return <EmptyState title="Mise needs its database" body={error instanceof Error ? error.message : String(error)} />
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="label">menu engineering</p>
        <h1 className="mt-1 text-[32px] font-extrabold leading-none sm:text-[40px]">The matrix</h1>
        <p className="mt-2 max-w-[62ch] text-[13px] leading-relaxed text-soft">
          Every dish placed by margin against units sold, split at the outlet median on both axes.
        </p>
      </header>

      {data.outlets.map((outlet) => (
        <section key={outlet.outlet._id} className="card overflow-hidden">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink px-4 py-3">
            <h2 className="text-[18px] font-semibold">{outlet.outlet.name}</h2>
            <span className="label">
              median margin {pct(outlet.marginMid)} · median sold {outlet.soldMid}
            </span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 p-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div>
              <MatrixChart
                points={outlet.points.map((point) => ({
                  id: point.dish._id,
                  name: point.dish.name,
                  marginPct: point.dish.marginPct,
                  sold30: point.dish.sold30,
                  classification: point.classification,
                }))}
                marginMid={outlet.marginMid}
                soldMid={outlet.soldMid}
                maxSold={outlet.maxSold}
                maxMargin={outlet.maxMargin}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {LABELS.map((label) => (
                <div key={label.key} className="rounded-card border-2 border-ink bg-bone p-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-block h-3 w-3 rounded-full border-2 border-ink" style={{ backgroundColor: CLASS_COLOR[label.key] }} />
                    <p className="text-[13px] font-semibold">{label.title}</p>
                    <span className="ml-auto text-[13px] font-semibold tabular-nums" data-testid={`count-${label.key}`}>
                      {outlet.counts[label.key]}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-tight text-soft">{label.note}</p>
                  <ul className="mt-2 flex flex-col gap-0.5">
                    {outlet.points
                      .filter((point) => point.classification === label.key)
                      .map((point) => (
                        <li key={point.dish._id} className="truncate text-[11px]">
                          {point.dish.name}
                        </li>
                      ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>
      ))}
    </div>
  )
}
