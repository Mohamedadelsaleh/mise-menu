import { getSuppliers } from '@/lib/data'
import { egp } from '@/lib/format'
import { PriceChange } from '@/components/price-change'
import { EmptyState } from '@/components/empty-state'

export const dynamic = 'force-dynamic'

export default async function SuppliersPage() {
  let data: Awaited<ReturnType<typeof getSuppliers>>
  try {
    data = await getSuppliers()
  } catch (error) {
    return <EmptyState title="Mise needs its database" body={error instanceof Error ? error.message : String(error)} />
  }

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="label">the other side of the price book</p>
        <h1 className="mt-1 text-[32px] font-extrabold leading-none sm:text-[40px]">Suppliers</h1>
        <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-soft">
          Who delivers what, how long they take, and which lines have moved against us.
        </p>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
        {data.rows.map((row) => (
          <section key={row.supplier._id} className="card flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-[19px] font-semibold leading-tight">{row.supplier.name}</h2>
                <p className="label mt-1 break-words">{row.supplier.contact}</p>
              </div>
              <span className="pill bg-bone shrink-0">{row.supplier.leadDays} day lead</span>
            </div>
            <dl className="grid grid-cols-3 gap-2 border-y-2 border-ink py-2">
              <div>
                <dt className="label">lines</dt>
                <dd className="text-[15px] font-semibold tabular-nums">{row.ingredients.length}</dd>
              </div>
              <div>
                <dt className="label">monthly</dt>
                <dd className="text-[15px] font-semibold tabular-nums">{egp(row.spend)}</dd>
              </div>
              <div>
                <dt className="label">biggest move</dt>
                <dd className="flex items-center gap-1 text-[15px] font-semibold">
                  {row.biggest ? <PriceChange pct={row.biggest.changePct} /> : '—'}
                </dd>
              </div>
            </dl>
            <ul className="flex flex-col gap-1.5">
              {row.ingredients.map((ingredient) => (
                <li key={ingredient._id} className="flex items-baseline justify-between gap-2 text-[13px]">
                  <span>{ingredient.name}</span>
                  <span className="tabular-nums text-soft">
                    {egp(ingredient.packPrice)} / {ingredient.packSize} {ingredient.unit}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}
