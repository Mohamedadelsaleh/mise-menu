import Link from 'next/link'
import { getDishes } from '@/lib/data'
import { DishCard } from '@/components/dish-card'
import { EmptyState } from '@/components/empty-state'
import { pct } from '@/lib/format'

export const dynamic = 'force-dynamic'

export default async function DishesPage() {
  let data: Awaited<ReturnType<typeof getDishes>>
  try {
    data = await getDishes()
  } catch (error) {
    return <EmptyState title="Mise needs its database" body={error instanceof Error ? error.message : String(error)} />
  }

  const groups = data.outlets.map((outlet) => ({
    outlet,
    rows: data.rows.filter((row) => row.outletId === outlet._id),
  }))

  const average = data.rows.length
    ? data.rows.reduce((s, row) => s + row.marginPct, 0) / data.rows.length
    : 0

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="label">recipe book</p>
          <h1 className="mt-1 text-[32px] font-extrabold leading-none sm:text-[40px]">Dishes</h1>
          <p className="mt-2 text-[13px] text-soft">
            {data.rows.length} dishes · average margin {pct(average)} · sorted by thinnest margin first
          </p>
        </div>
        <Link href="/ingredients" className="btn">
          Price book
        </Link>
      </header>

      {groups.map((group) => (
        <section key={group.outlet._id} className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
            <h2 className="text-[18px] font-semibold">{group.outlet.name}</h2>
            <span className="label">
              {group.outlet.city} · {group.outlet.seats} seats
            </span>
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {group.rows.map((dish) => (
              <DishCard
                key={dish._id}
                id={dish._id}
                name={dish.name}
                outletName={group.outlet.name}
                category={dish.category}
                price={dish.price}
                cost={dish.cost}
                marginPct={dish.marginPct}
                sold30={dish.sold30}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
