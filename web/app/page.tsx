import Link from 'next/link'
import { getOverview } from '@/lib/data'
import { egp, num, pct, signed } from '@/lib/format'
import { Stat } from '@/components/stat'
import { MarginPill } from '@/components/margin-pill'
import { PriceChange } from '@/components/price-change'
import { EmptyState } from '@/components/empty-state'

export const dynamic = 'force-dynamic'

export default async function OverviewPage() {
  let data: Awaited<ReturnType<typeof getOverview>>
  try {
    data = await getOverview()
  } catch (error) {
    return (
      <EmptyState
        title="Mise needs its database"
        body={error instanceof Error ? error.message : String(error)}
      />
    )
  }

  const { kpis, outletRows, movers, topProfit, worstMargin } = data

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label">the group, last 30 days</p>
          <h1 className="mt-1 text-[34px] font-extrabold leading-none sm:text-[44px]">Kitchen economics</h1>
          <p className="mt-2 max-w-[52ch] text-[13px] leading-relaxed text-soft">
            Every plate here is costed from the price book. Change a pack price and the margin moves with it.
          </p>
        </div>
        <Link href="/dishes" className="btn">
          Open the recipe book
        </Link>
      </header>

      <section className="card grid grid-cols-2 gap-6 p-5 sm:grid-cols-3 lg:grid-cols-5">
        <Stat label="net sales" value={egp(kpis.revenue)} hint="price × units sold, 30 days" />
        <Stat label="food cost" value={pct(kpis.foodCostPct)} hint={egp(kpis.foodCost)} tone={kpis.foodCostPct > 33 ? 'tomato' : 'olive'} />
        <Stat label="gross margin" value={pct(kpis.marginPct)} hint={egp(kpis.grossProfit)} tone="ink" />
        <Stat label="costed dishes" value={num(kpis.dishCount)} hint={`${kpis.ingredients} ingredients in the book`} />
        <Stat
          label="biggest mover"
          value={kpis.biggestMover ? signed(kpis.biggestMover.changePct) : '—'}
          hint={kpis.biggestMover?.ingredient.name ?? 'no price changes yet'}
          tone="tomato"
        />
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
            <h2 className="text-[16px] font-semibold">Outlets</h2>
            <Link href="/matrix" className="btn-quiet">
              menu matrix
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] border-collapse">
              <thead>
                <tr>
                  <th className="th">outlet</th>
                  <th className="th text-right">dishes</th>
                  <th className="th text-right">net sales</th>
                  <th className="th text-right">food cost</th>
                  <th className="th text-right">margin</th>
                </tr>
              </thead>
              <tbody>
                {outletRows.map((row) => (
                  <tr key={row.outlet._id}>
                    <td className="td font-semibold">{row.outlet.name}</td>
                    <td className="td text-right tabular-nums">{row.dishes}</td>
                    <td className="td text-right tabular-nums">{egp(row.revenue)}</td>
                    <td className="td text-right tabular-nums">{pct(row.foodCostPct)}</td>
                    <td className="td text-right">
                      <MarginPill pct={row.marginPct} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b-2 border-ink px-4 py-3">
            <h2 className="text-[16px] font-semibold">Price alerts</h2>
          </div>
          <ul className="divide-y divide-ink/10">
            {movers.length === 0 ? (
              <li className="px-4 py-6 text-[13px] text-soft">No supplier price moved more than 1%.</li>
            ) : (
              movers.map((mover) => (
                <li key={mover.ingredient._id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="text-[14px] font-semibold leading-tight">{mover.ingredient.name}</p>
                    <p className="label mt-0.5">
                      {egp(mover.start)} → {egp(mover.ingredient.packPrice)} / {mover.ingredient.packSize} {mover.ingredient.unit}
                    </p>
                  </div>
                  <PriceChange pct={mover.changePct} />
                </li>
              ))
            )}
          </ul>
          <div className="border-t-2 border-ink px-4 py-3">
            <Link href="/insights" className="text-[12px] font-semibold link-underline">
              where the drift is coming from
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <div className="card overflow-hidden">
          <div className="border-b-2 border-ink px-4 py-3">
            <h2 className="text-[16px] font-semibold">Carrying the group</h2>
            <p className="label mt-1">gross profit contribution, 30 days</p>
          </div>
          <ul className="divide-y divide-ink/10">
            {topProfit.map((dish) => (
              <li key={dish._id} className="flex items-center justify-between gap-3 px-4 py-3">
                <Link href={`/dishes/${dish._id}`} className="text-[14px] font-semibold leading-tight link-underline">
                  {dish.name}
                </Link>
                <span className="text-[13px] font-semibold tabular-nums">{egp(dish.marginValue * dish.sold30)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card overflow-hidden">
          <div className="border-b-2 border-ink px-4 py-3">
            <h2 className="text-[16px] font-semibold">Thinnest margins</h2>
            <p className="label mt-1">fix the recipe or move the price</p>
          </div>
          <ul className="divide-y divide-ink/10">
            {worstMargin.map((dish) => (
              <li key={dish._id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div>
                  <Link href={`/dishes/${dish._id}`} className="text-[14px] font-semibold leading-tight link-underline">
                    {dish.name}
                  </Link>
                  <p className="label mt-0.5">
                    {egp(dish.price)} price · {egp(dish.cost, 1)} cost
                  </p>
                </div>
                <MarginPill pct={dish.marginPct} />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
