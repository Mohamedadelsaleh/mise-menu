import Link from 'next/link'
import { MarginPill } from './margin-pill'

export type DishCardProps = {
  id: string
  name: string
  outletName: string
  category: string
  price: number
  cost: number
  marginPct: number
  sold30: number
}

export function DishCard({ id, name, outletName, category, price, cost, marginPct, sold30 }: DishCardProps) {
  return (
    <Link
      href={`/dishes/${id}`}
      className="card group flex flex-col gap-3 p-4 transition-transform hover:-translate-y-[2px]"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-display text-[17px] font-semibold leading-tight">{name}</p>
          <p className="label mt-1">
            {outletName} · {category}
          </p>
        </div>
        <MarginPill pct={marginPct} />
      </div>
      <dl className="grid grid-cols-3 gap-2 border-t-2 border-ink pt-3">
        <div>
          <dt className="label">price</dt>
          <dd className="text-[14px] font-semibold">{price.toFixed(0)}</dd>
        </div>
        <div>
          <dt className="label">cost</dt>
          <dd className="text-[14px] font-semibold">{cost.toFixed(1)}</dd>
        </div>
        <div>
          <dt className="label">sold 30d</dt>
          <dd className="text-[14px] font-semibold">{sold30}</dd>
        </div>
      </dl>
    </Link>
  )
}
