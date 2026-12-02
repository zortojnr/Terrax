import { useState } from 'react'
import { Megaphone, Wand2, CheckCircle2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'

type Campaign = {
  id: string
  title: string
  channel: 'Instagram' | 'LinkedIn' | 'Web Portal'
  status: 'Active' | 'Scheduled' | 'Draft'
  clicks: number
}

const initialCampaigns: Campaign[] = [
  { id: 'c1', title: 'Banana Island Waterfront Villa — Ikoyi Launch', channel: 'Instagram', status: 'Active', clicks: 1240 },
  { id: 'c2', title: 'Eko Kuramo Sky Penthouse — Investor Brief', channel: 'LinkedIn', status: 'Active', clicks: 890 },
  { id: 'c3', title: 'Admiralty Modern Smart Duplex — Lekki Series', channel: 'Web Portal', status: 'Scheduled', clicks: 410 },
]

export default function Marketing() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(initialCampaigns)
  const [title, setTitle] = useState('')
  const [channel, setChannel] = useState<Campaign['channel']>('Instagram')

  const createCampaign = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      toast.error('Please enter a campaign title.')
      return
    }
    setCampaigns((prev) => [
      { id: `c-${Date.now()}`, title: title.trim(), channel, status: 'Active', clicks: 0 },
      ...prev,
    ])
    setTitle('')
    toast.success('AI campaign launched!')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text)]">
          Marketing Automation
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Coordinate organization-wide AI ad campaigns and channel distribution.
        </p>
      </div>

      <form onSubmit={createCampaign} className="surface-card p-5 flex flex-col sm:flex-row gap-3 items-end">
        <div className="flex-1 w-full">
          <label htmlFor="camp-title" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
            New Campaign Title
          </label>
          <input
            id="camp-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Harborview Estate Q4 Showcase"
            className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--ring-color)]"
          />
        </div>
        <div className="w-full sm:w-44">
          <label htmlFor="camp-channel" className="block text-xs font-semibold text-[var(--text-muted)] mb-1">
            Channel
          </label>
          <select
            id="camp-channel"
            value={channel}
            onChange={(e) => setChannel(e.target.value as Campaign['channel'])}
            className="w-full h-11 px-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] text-sm text-[var(--text)]"
          >
            <option value="Instagram">Instagram</option>
            <option value="LinkedIn">LinkedIn</option>
            <option value="Web Portal">Web Portal</option>
          </select>
        </div>
        <button type="submit" className="btn-primary text-xs px-5 h-11 w-full sm:w-auto">
          <Plus size={15} /> Launch Campaign
        </button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {campaigns.map((c) => (
          <div key={c.id} className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent)]">
                <Megaphone size={14} /> {c.channel}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)]">
                <CheckCircle2 size={11} /> {c.status}
              </span>
            </div>
            <div className="font-bold text-sm text-[var(--text)]">{c.title}</div>
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border)]">
              <span className="inline-flex items-center gap-1">
                <Wand2 size={12} className="text-[var(--ai-accent)]" /> AI Copy Ready
              </span>
              <span className="font-semibold text-[var(--text)]">{c.clicks} clicks</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
