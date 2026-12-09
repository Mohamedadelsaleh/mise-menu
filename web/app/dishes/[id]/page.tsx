import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getDish } from '@/lib/data'
import { addComponent, removeComponent, toggleDish, updateDishPrice } from '@/app/actions'
import { egp, num, pct } from '@/lib/format'
import { MarginPill } from '@/components/margin-pill'
import { CostBar, type CostSlice } from '@/components/cost-bar'
import { RecipeRow } from '@/components/recipe-row'
import { Stat } from '@/components/stat'
import { EmptyState } from '@/components/empty-state'

export const dynamic = 'force-dynamic'

const COLORS = ['#E4572E', '#F3B61F', '#5C7A3B', '#2D5BFF', '#101010', '#B98B5E']

export default async function DishPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const data = await getDish(id)
  if (!data) notFound()
  const { dish, priced, components, cost, outlet, available, siblings } = data

  const target = 65
  const priceForTarget = cost / (1 - target / 100)
  const slices: CostSlice[] = [...components]
    .sort((a, b) => b.lineCost - a.lineCost)
    .slice(0, 6)
    .map((component, index) => ({
      name: component.ingredient?.name ?? component.ingredientId,
      share: component.lineCost,
      color: COLORS[index % COLORS.length],
    }))

  const siblingAverage = siblings.length ? siblings.reduce((s, d) => s + d.marginPct, 0) / siblings.length : 0

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/dishes" className="label link-underline">
            ← all dishes
          </Link>
          <h1 className="mt-2 text-[30px] font-extrabold leading-tight sm:text-[38px]" data-testid="dish-name">
            {dish.name}
          </h1>
          <p className="label mt-1">
            {outlet?.name} · {dish.category} · {dish.station} station · sold {num(dish.sold30)} in 30 days
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <MarginPill pct={priced.marginPct} label="margin" />
          <form action={toggleDish}>
            <input type="hidden" name="dishId" value={dish._id} />
            <input type="hidden" name="active" value={dish.active ? 'false' : 'true'} />
            <button className="btn-quiet" type="submit">
              {dish.active ? 'Take off the menu' : 'Put back on the menu'}
            </button>
          </form>
        </div>
      </header>

      <section className="card grid grid-cols-2 gap-6 p-5 sm:grid-cols-4">
        <Stat label="menu price" value={egp(dish.price)} hint="what the guest pays" />
        <Stat label="plate cost" value={egp(cost, 2)} hint="from the price book" tone={priced.marginPct < 50 ? 'tomato' : 'ink'} />
        <Stat label="margin" value={pct(priced.marginPct)} hint={egp(priced.marginValue, 2)} tone={priced.marginPct < 50 ? 'tomato' : 'olive'} />
        <Stat label={`price for ${target}%`} value={egp(priceForTarget)} hint={`vs outlet average ${pct(siblingAverage)}`} tone="saffron" />
      </section>

      <section className="card p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[16px] font-semibold">Where the cost sits</h2>
          <span className="label">{components.length} ingredients</span>
        </div>
        <div className="mt-3">
          <CostBar slices={slices} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {slices.map((slice) => (
            <span key={slice.name} className="flex items-center gap-1.5 text-[11px] text-soft">
              <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: slice.color }} />
              {slice.name} · {egp(slice.share, 2)}
            </span>
          ))}
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-ink px-4 py-3">
          <h2 className="text-[16px] font-semibold">Recipe</h2>
          <form action={updateDishPrice} className="flex items-end gap-2">
            <input type="hidden" name="dishId" value={dish._id} />
            <label className="flex flex-col gap-1">
              <span className="label">menu price</span>
              <input
                className="input w-28"
                type="number"
                name="price"
                step="1"
                min="1"
                defaultValue={dish.price}
                data-testid="price-input"
              />
            </label>
            <button className="btn" type="submit" data-testid="save-price">
              Save price
            </button>
          </form>
        </div>

        <div className="px-4 py-2">
          {components.length === 0 ? (
            <div className="py-4">
              <EmptyState title="No ingredients on this recipe yet" body="Add the first ingredient below to start costing this dish." />
            </div>
          ) : (
            components.map((component) => (
              <RecipeRow
                key={component.ingredientId}
                name={component.ingredient?.name ?? component.ingredientId}
                qty={component.qty}
                unit={component.ingredient?.unit ?? 'kg'}
                unitCost={component.ingredient && component.ingredient.packSize ? component.ingredient.packPrice / component.ingredient.packSize : 0}
                lineCost={component.lineCost}
                share={component.share}
                actionSlot={
                  <form action={removeComponent}>
                    <input type="hidden" name="dishId" value={dish._id} />
                    <input type="hidden" name="ingredientId" value={component.ingredientId} />
                    <button className="btn-danger" type="submit" aria-label={`remove ${component.ingredient?.name ?? component.ingredientId}`}>
                      ×
                    </button>
                  </form>
                }
              />
            ))
          )}
        </div>

        <div className="border-t-2 border-ink px-4 py-4">
          <form action={addComponent} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="dishId" value={dish._id} />
            <label className="flex min-w-[180px] flex-1 flex-col gap-1">
              <span className="label">add ingredient</span>
              <select className="input" name="ingredientId" data-testid="ingredient-select" required>
                <option value="">choose from the price book</option>
                {available.map((ingredient) => (
                  <option key={ingredient._id} value={ingredient._id}>
                    {ingredient.name} · {egp(ingredient.packPrice)} / {ingredient.packSize} {ingredient.unit}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex w-28 flex-col gap-1">
              <span className="label">quantity</span>
              <input className="input" type="number" name="qty" step="0.001" min="0.001" defaultValue={0.05} data-testid="qty-input" />
            </label>
            <button className="btn" type="submit" data-testid="add-ingredient">
              Add to recipe
            </button>
          </form>
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="border-b-2 border-ink px-4 py-3">
          <h2 className="text-[16px] font-semibold">The rest of {outlet?.name}</h2>
        </div>
        <ul className="divide-y divide-ink/10">
          {siblings
            .sort((a, b) => a.marginPct - b.marginPct)
            .map((sibling) => (
              <li key={sibling._id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                <Link href={`/dishes/${sibling._id}`} className="text-[13px] font-semibold link-underline">
                  {sibling.name}
                </Link>
                <span className="flex items-center gap-3 text-[12px] tabular-nums text-soft">
                  {egp(sibling.price)}
                  <MarginPill pct={sibling.marginPct} />
                </span>
              </li>
            ))}
        </ul>
      </section>
    </div>
  )
}
