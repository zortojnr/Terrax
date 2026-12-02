import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, TrendingUp, TrendingDown, Eye, Users, Download, Cpu, Target, Award, Clock, Wallet } from 'lucide-react'
import { useCurrency } from '../../contexts/CurrencyContext'
import { PRODUCT_NAME } from '../../shared/config'
import toast from 'react-hot-toast'

const baseData = {
  overview: {
    totalViews: 12847,
    viewsChange: 15.3,
    conversionRate: 3.2,
    conversionChange: -2.1,
    avgEngagement: 4.7,
    engagementChange: 8.9,
    revenueNGN: 245000000,
    revenueChange: 22.5,
  },
  propertyViews: [
    { month: 'Jan', views: 2400, leads: 78 },
    { month: 'Feb', views: 3200, leads: 95 },
    { month: 'Mar', views: 2800, leads: 82 },
    { month: 'Apr', views: 4100, leads: 125 },
    { month: 'May', views: 3800, leads: 118 },
    { month: 'Jun', views: 4500, leads: 142 },
  ],
  topProperties: [
    { name: 'Banana Island Waterfront Villa', views: 1250, leads: 45, conversion: 3.6 },
    { name: 'Eko Kuramo Sky Penthouse', views: 980, leads: 38, conversion: 3.9 },
    { name: 'Admiralty Modern Smart Duplex', views: 850, leads: 29, conversion: 3.4 },
    { name: 'Maitama Limestone Courtyard Villa', views: 720, leads: 25, conversion: 3.5 },
  ],
  insights: [
    {
      type: 'trend',
      title: 'Peak Viewing Hours',
      description: 'Smart duplexes in Lekki Phase 1 achieve 20% higher inquiry volume between 6–8 PM.',
      impact: 'high',
      action: 'Schedule social campaigns for evening peaks',
    },
    {
      type: 'opportunity',
      title: 'Pricing Elasticity',
      description: 'Listings with multi-currency equivalents convert 18% better with international buyers.',
      impact: 'medium',
      action: 'Highlight USD & GBP equivalents in brochures',
    },
    {
      type: 'success',
      title: 'Top Converting Feature',
      description: 'Properties with AI-drafted descriptions and virtual tours convert 45% faster.',
      impact: 'high',
      action: 'Enable AI copy on all new listings',
    },
  ],
}

export default function AgentAnalytics() {
  const { formatPrice, currencyMeta } = useCurrency()
  const [timeFilter, setTimeFilter] = useState<'7d' | '30d' | '90d'>('30d')
  const [selectedMetric, setSelectedMetric] = useState<'views' | 'leads'>('views')

  const scale = timeFilter === '7d' ? 0.25 : timeFilter === '90d' ? 2.6 : 1

  const cards = [
    {
      title: 'Total Views',
      value: Math.round(baseData.overview.totalViews * scale).toLocaleString(),
      change: baseData.overview.viewsChange,
      icon: Eye,
      badgeBg: 'bg-emerald-500/15 text-emerald-500',
    },
    {
      title: 'Conversion Rate',
      value: `${baseData.overview.conversionRate}%`,
      change: baseData.overview.conversionChange,
      icon: Target,
      badgeBg: 'bg-blue-500/15 text-blue-500',
    },
    {
      title: 'Avg Engagement',
      value: `${baseData.overview.avgEngagement}/5`,
      change: baseData.overview.engagementChange,
      icon: Users,
      badgeBg: 'bg-purple-500/15 text-purple-500',
    },
    {
      title: `Revenue (${currencyMeta.code})`,
      value: formatPrice(Math.round(baseData.overview.revenueNGN * scale), { compact: true }),
      change: baseData.overview.revenueChange,
      icon: Wallet,
      badgeBg: 'bg-[var(--accent-soft)] text-[var(--accent)]',
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)] flex items-center gap-2">
            <BarChart3 className="text-[var(--accent)]" size={26} />
            Analytics
          </h1>
          <p className="text-sm text-[var(--text-muted)]">Track listing engagement and AI conversion insights.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={timeFilter}
            onChange={(e) => setTimeFilter(e.target.value as '7d' | '30d' | '90d')}
            aria-label="Select time range"
            className="h-10 px-3.5 rounded-full bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)]"
          >
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 3 Months</option>
          </select>
          <button
            type="button"
            onClick={() => {
              try {
                window.print()
              } catch {
                // ignore
              }
              toast.success('Analytics report ready for export')
            }}
            className="btn-primary text-xs px-4 min-h-[40px]"
          >
            <Download size={14} /> Export
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((metric) => (
          <div key={metric.title} className="surface-card p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className={`p-2.5 rounded-xl ${metric.badgeBg}`}>
                <metric.icon size={20} />
              </div>
              <span
                className={`inline-flex items-center gap-1 text-xs font-semibold ${
                  metric.change >= 0 ? 'text-[var(--ai-accent)]' : 'text-red-500'
                }`}
              >
                {metric.change >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {Math.abs(metric.change)}%
              </span>
            </div>
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-[var(--text)]">{metric.value}</div>
              <div className="text-xs text-[var(--text-muted)]">{metric.title}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-[var(--text)]">Property Views Trend</h2>
            <div className="inline-flex rounded-full border border-[var(--border)] bg-[var(--surface-muted)] p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setSelectedMetric('views')}
                className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${selectedMetric === 'views' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'}`}
              >
                Views
              </button>
              <button
                type="button"
                onClick={() => setSelectedMetric('leads')}
                className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${selectedMetric === 'leads' ? 'bg-[var(--accent)] text-white' : 'text-[var(--text-muted)]'}`}
              >
                Leads
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {baseData.propertyViews.map((data) => {
              const raw = selectedMetric === 'views' ? data.views : data.leads
              const max = selectedMetric === 'views' ? 4500 : 150
              const pct = Math.min(100, Math.round((raw / max) * 100))
              return (
                <div key={data.month} className="flex items-center gap-3">
                  <div className="w-8 text-xs font-semibold text-[var(--text-muted)]">{data.month}</div>
                  <div className="flex-1 h-7 rounded-lg bg-[var(--surface-muted)] overflow-hidden relative">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      className="h-full bg-[var(--accent)] rounded-lg"
                    />
                  </div>
                  <div className="w-12 text-right text-xs font-bold tabular-nums text-[var(--text)]">
                    {Math.round(raw * scale)}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="surface-card p-6 space-y-4">
          <h2 className="font-bold text-[var(--text)]">Top Performing Listings</h2>
          <div className="space-y-3">
            {baseData.topProperties.map((property, index) => (
              <div
                key={property.name}
                className="flex items-center justify-between p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-7 h-7 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center font-bold text-xs shrink-0">
                    {index + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[var(--text)] truncate">{property.name}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {property.views} views · {property.leads} leads
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-extrabold text-[var(--ai-accent)]">{property.conversion}%</div>
                  <div className="text-[11px] text-[var(--text-muted)]">conv.</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Predictive Insights */}
      <div className="surface-card p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Cpu className="text-[var(--ai-accent)]" size={18} />
          <h2 className="font-bold text-[var(--text)]">AI Predictive Insights</h2>
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] text-xs font-semibold">
            {PRODUCT_NAME} Intelligence
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {baseData.insights.map((insight) => (
            <div key={insight.title} className="p-4 rounded-2xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-sm text-[var(--text)]">{insight.title}</span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[var(--accent-soft)] text-[var(--accent)] uppercase">
                  {insight.impact}
                </span>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{insight.description}</p>
              <div className="text-xs font-semibold text-[var(--ai-accent)]">Next: {insight.action}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="surface-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Award className="text-[var(--accent)]" size={22} />
          <div>
            <div className="font-bold text-[var(--text)]">Advisor Performance Grade: A+</div>
            <div className="text-xs text-[var(--text-muted)]">Top 10% of advisors · 85% monthly target achieved</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
          <Clock size={14} /> Updated live
        </div>
      </div>
    </div>
  )
}
