export type CostSlice = { name: string; share: number; color: string }

export function CostBar({ slices }: { slices: CostSlice[] }) {
  const total = slices.reduce((s, x) => s + x.share, 0) || 1
  return (
    <div className="flex h-3 w-full overflow-hidden rounded-pill border-2 border-ink bg-bone" role="img" aria-label="cost split">
      {slices.map((slice) => (
        <div
          key={slice.name}
          title={`${slice.name} ${slice.share.toFixed(0)}%`}
          style={{ width: `${(slice.share / total) * 100}%`, backgroundColor: slice.color }}
        />
      ))}
    </div>
  )
}
