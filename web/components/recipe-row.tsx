export type RecipeRowProps = {
  name: string
  qty: number
  unit: string
  unitCost: number
  lineCost: number
  share: number
  actionSlot?: React.ReactNode
}

export function RecipeRow({ name, qty, unit, unitCost, lineCost, share, actionSlot }: RecipeRowProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-ink/10 py-2.5" data-testid="recipe-row">
      <div className="min-w-[140px] flex-1">
        <p className="text-[14px] font-semibold leading-tight">{name}</p>
        <p className="label mt-0.5">
          {unitCost.toFixed(1)} EGP / {unit}
        </p>
      </div>
      <div className="w-16 text-right text-[13px] tabular-nums">
        {qty} {unit}
      </div>
      <div className="w-20 text-right text-[13px] font-semibold tabular-nums">{lineCost.toFixed(2)}</div>
      <div className="w-14 text-right text-[12px] tabular-nums text-soft">{share.toFixed(0)}%</div>
      <div className="w-10 text-right">{actionSlot}</div>
    </div>
  )
}
