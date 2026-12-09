export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="card-flat flex flex-col items-start gap-2 p-6">
      <p className="font-display text-[18px] font-semibold">{title}</p>
      <p className="max-w-[46ch] text-[13px] leading-relaxed text-soft">{body}</p>
      {action}
    </div>
  )
}
