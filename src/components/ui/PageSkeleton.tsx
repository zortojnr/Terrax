export default function PageSkeleton() {
  return (
    <div className="p-6 max-w-7xl mx-auto animate-pulse space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] h-24" />
        ))}
      </div>
      <div className="rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] h-64" />
    </div>
  )
}
