import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar } from 'recharts'
import { Cpu } from 'lucide-react'
import { PRODUCT_NAME } from '../shared/config'

const engagement = [
  { day: 'Mon', value: 120 },
  { day: 'Tue', value: 180 },
  { day: 'Wed', value: 140 },
  { day: 'Thu', value: 210 },
  { day: 'Fri', value: 260 },
]

const conversions = [
  { name: 'Villas', value: 42 },
  { name: 'Residences', value: 55 },
  { name: 'Penthouses', value: 28 },
]

export default function Analytics() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase tracking-tight text-[var(--text)]">
          Platform Analytics
        </h1>
        <p className="text-sm text-[var(--text-muted)]">
          Engagement velocity, asset conversion rates, and AI forecasts.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 surface-card p-6">
          <div className="font-bold text-[var(--text)]">Engagement Trend</div>
          <div className="h-64 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={engagement}>
                <XAxis dataKey="day" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="value" stroke="#0f9d7a" fill="#0f9d7a33" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-6">
          <div className="font-bold text-[var(--text)]">Conversion by Category</div>
          <div className="h-64 mt-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={conversions}>
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="value" fill="#ee6338" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-6 xl:col-span-3 space-y-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ai-accent)]">
            <Cpu size={13} /> Predictive Insights · {PRODUCT_NAME}
          </div>
          <p className="text-[var(--text-secondary)] text-sm">
            High conversion expected for waterfront villas in Ikoyi and smart duplexes in Lekki Phase 1 over the next 30 days. Allocate automated ad spend toward Victoria Island and Maitama cohorts.
          </p>
        </div>
      </div>
    </div>
  )
}
