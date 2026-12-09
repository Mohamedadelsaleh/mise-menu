import { getIngredients } from '@/lib/data'
import { updatePackPrice } from '@/app/actions'
import { egp } from '@/lib/format'
import { PriceChange } from '@/components/price-change'
import { Stat } from '@/components/stat'
import { EmptyState } from '@/components/empty-state'

export const dynamic = 'force-dynamic'

export default async function IngredientsPage() {
  let data: Awaited<ReturnType<typeof getIngredients>>
  try {
    data = await getIngredients()
  } catch (error) {
    return <EmptyState title="Mise needs its database" body={error instanceof Error ? error.message : String(error)} />
  }

  const unused = data.rows.filter((row) => row.unused).length

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="label">supplier price book</p>
        <h1 className="mt-1 text-[32px] font-extrabold leading-none sm:text-[40px]">Ingredients</h1>
        <p className="mt-2 max-w-[60ch] text-[13px] leading-relaxed text-soft">
          Change a pack price and every recipe that uses it is re-costed, with the change written to the price log.
        </p>
      </header>

      <section className="card grid grid-cols-2 gap-6 p-5 sm:grid-cols-4">
        <Stat label="ingredients" value={String(data.rows.length)} hint={`${data.suppliers.length} suppliers`} />
        <Stat label="monthly spend" value={egp(data.totalMonthly)} hint="recipe usage x pack price" />
        <Stat label="unused" value={String(unused)} hint="in the book, on no recipe" tone={unused > 0 ? 'saffron' : 'ink'} />
        <Stat
          label="risers"
          value={String(data.rows.filter((row) => row.changePct > 5).length)}
          hint="up more than 5% since first log"
          tone="tomato"
        />
      </section>

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse">
            <thead>
              <tr>
                <th className="th">ingredient</th>
                <th className="th">supplier</th>
                <th className="th text-right">unit cost</th>
                <th className="th text-right">pack</th>
                <th className="th text-right">change</th>
                <th className="th text-right">on dishes</th>
                <th className="th text-right">monthly</th>
                <th className="th text-right">new pack price</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.ingredient._id}>
                  <td className="td">
                    <span className="font-semibold">{row.ingredient.name}</span>
                    {row.unused ? <span className="ml-2 text-[11px] uppercase tracking-label text-soft">unused</span> : null}
                  </td>
                  <td className="td text-soft">{row.supplier?.name ?? '—'}</td>
                  <td className="td text-right tabular-nums">
                    {egp(row.unitCost, 1)}
                    <span className="text-soft"> / {row.ingredient.unit}</span>
                  </td>
                  <td className="td text-right tabular-nums">
                    {row.ingredient.packSize} {row.ingredient.unit} · {egp(row.ingredient.packPrice)}
                  </td>
                  <td className="td text-right">
                    <PriceChange pct={row.changePct} />
                  </td>
                  <td className="td text-right tabular-nums">{row.dishCount}</td>
                  <td className="td text-right tabular-nums">{egp(row.monthlySpend)}</td>
                  <td className="td">
                    <form action={updatePackPrice} className="flex items-center justify-end gap-2">
                      <input type="hidden" name="ingredientId" value={row.ingredient._id} />
                      <input
                        className="input w-24 py-1 text-right"
                        type="number"
                        name="packPrice"
                        step="1"
                        min="1"
                        defaultValue={row.ingredient.packPrice}
                        aria-label={`pack price for ${row.ingredient.name}`}
                        data-testid={`price-${row.ingredient._id}`}
                      />
                      <button className="btn-quiet" type="submit" data-testid={`save-${row.ingredient._id}`}>
                        save
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
