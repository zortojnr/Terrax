import { Bell, CheckCircle2, FileText, UserPlus } from 'lucide-react'

type Props = {
  open: boolean
  onToggle: () => void
  containerRef?: React.RefObject<HTMLDivElement | null>
}

const items = [
  { id: 1, icon: UserPlus, text: 'New lead: Alex Johnson viewed Azure Horizon Villa', time: '2m' },
  { id: 2, icon: FileText, text: 'Document generated: Apex Penthouse Agreement (PDF)', time: '15m' },
  { id: 3, icon: CheckCircle2, text: 'AI Ad ready: Waterfront campaign draft', time: '1h' },
]

export default function NotificationDropdown({ open, onToggle, containerRef }: Props) {
  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 h-10 px-3 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:text-[var(--accent)] focus:outline-none cursor-pointer"
        onClick={onToggle}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Notifications"
      >
        <Bell size={16} />
        <span className="sr-only">Notifications</span>
        <span className="inline-flex items-center justify-center text-[10px] font-bold h-4 min-w-[16px] px-1 rounded-full bg-[var(--accent)] text-white">
          {items.length}
        </span>
      </button>
      {open && (
        <div
          className="absolute right-0 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-2xl dropdown-card p-2 z-50"
          role="menu"
          aria-label="Notifications menu"
        >
          <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Recent Activity
          </div>
          <ul className="space-y-1">
            {items.map((n) => (
              <li
                key={n.id}
                className="px-3 py-2.5 rounded-xl hover:bg-[var(--overlay-hover)] text-xs sm:text-sm flex items-start gap-3 transition-colors"
              >
                <div className="mt-0.5 p-2 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                  <n.icon size={14} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[var(--text)] font-medium leading-snug">{n.text}</div>
                  <div className="text-[var(--text-muted)] text-xs mt-0.5">{n.time} ago</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
