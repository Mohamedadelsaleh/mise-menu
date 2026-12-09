const widths = ['w-3/4', 'w-2/3', 'w-4/5', 'w-3/5', 'w-2/3', 'w-1/2']

function Bar({ className }: { className: string }) {
  return <div className={`rounded-pill bg-ink/15 ${className}`} />
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return <div className={`card p-4 ${className}`}>{children}</div>
}

export default function Loading() {
  return (
    <div aria-busy="true" className="animate-pulse">
      <span role="status" className="sr-only">
        Loading this page
      </span>

      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <Bar className="h-2.5 w-24" />
          <div className="mt-3">
            <Bar className="h-6 w-64 max-w-full" />
          </div>
        </div>
        <div className="flex items-center gap-2 pb-1">
          <span
            aria-hidden
            className="h-3 w-3 animate-spin rounded-full border-2 border-ink border-t-transparent"
          />
          <span className="label">Loading</span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Card key={i}>
            <Bar className="h-2.5 w-20" />
            <div className="mt-4">
              <Bar className="h-7 w-28" />
            </div>
            <div className="mt-3">
              <Bar className="h-2.5 w-16" />
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <Bar className="h-2.5 w-28" />
            <Bar className="h-2.5 w-12" />
          </div>
          <div className="space-y-3">
            {widths.map((w, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-ink/10 pb-3 last:border-0 last:pb-0">
                <div className="flex-1">
                  <Bar className={`h-2.5 ${w}`} />
                </div>
                <Bar className="h-2.5 w-10" />
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="mb-4 flex items-center justify-between">
            <Bar className="h-2.5 w-24" />
            <Bar className="h-2.5 w-8" />
          </div>
          <div className="space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <span aria-hidden className="h-7 w-7 shrink-0 rounded-full border-2 border-ink/20" />
                <div className="flex-1">
                  <Bar className={`h-2.5 ${widths[i]}`} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <div className="mb-4 flex items-center justify-between">
          <Bar className="h-2.5 w-32" />
          <Bar className="h-2.5 w-14" />
        </div>
        <div className="space-y-3">
          {widths.map((w, i) => (
            <div key={i} className="flex items-center gap-3 border-b border-ink/10 pb-3 last:border-0 last:pb-0">
              <Bar className="h-2.5 w-16 shrink-0" />
              <div className="flex-1">
                <Bar className={`h-2.5 ${w}`} />
              </div>
              <Bar className="h-2.5 w-20 shrink-0" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}
