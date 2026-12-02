import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts'
import { Link } from 'react-router-dom'
import { CalendarDays, Download, RefreshCcw, Bot, Cpu } from 'lucide-react'
import { formatNumber } from '../utils/format'
import { useCurrency } from '../contexts/CurrencyContext'
import { PRODUCT_NAME } from '../shared/config'
import {
  getSummary,
  getCharts,
  getAiInsights,
  getTopAgents,
  getRecentProperties,
  exportAnalyticsAsPdf,
} from '../services/analyticsApi'
import type {
  DateRange,
  Summary,
  ChartsData,
  AiInsight,
  AgentPerformance,
  RecentProperty,
} from '../services/analyticsApi'

function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(0)
  useEffect(() => {
    const duration = 500
    const startTime = performance.now()
    let raf = 0
    const step = (t: number) => {
      const p = Math.min(1, (t - startTime) / duration)
      const eased = 1 - Math.pow(1 - p, 3)
      setDisplay(Math.round(value * eased))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value])
  return <span>{display.toLocaleString('en-US')}</span>
}

export default function Dashboard() {
  const { formatPrice, currencyMeta } = useCurrency()
  const [range, setRange] = useState<DateRange>('30d')
  const [summary, setSummary] = useState<Summary | null>(null)
  const [charts, setCharts] = useState<ChartsData | null>(null)
  const [insights, setInsights] = useState<AiInsight[]>([])
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [agents, setAgents] = useState<AgentPerformance[]>([])
  const [recentProps, setRecentProps] = useState<RecentProperty[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchAll = async (r: DateRange) => {
    setIsLoading(true)
    setError(null)
    try {
      const [s, c, a, rp] = await Promise.all([
        getSummary(r),
        getCharts(r),
        getTopAgents(),
        getRecentProperties(),
      ])
      setSummary(s)
      setCharts(c)
      setAgents(a)
      setRecentProps(rp)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load dashboard data')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void fetchAll(range)
  }, [range])

  const regenInsights = async () => {
    setLoadingInsights(true)
    const res = await getAiInsights()
    setInsights(res)
    setLoadingInsights(false)
  }

  useEffect(() => {
    void regenInsights()
  }, [])

  const pieColors = ['#0f9d7a', '#ee6338', '#d4a64a']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--ai-accent)] mb-1">
            <Cpu size={13} /> {PRODUCT_NAME} Intelligence Suite
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Admin Overview
          </h1>
          <div className="mt-1 inline-flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <CalendarDays size={14} className="text-[var(--accent)]" />
            <span>{PRODUCT_NAME} Executive Telemetry · {currencyMeta.label}</span>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/" className="btn-outline text-xs px-4 py-2 min-h-[38px]">
            Client Site
          </Link>
          <button
            type="button"
            onClick={() => void fetchAll(range)}
            className="btn-outline text-xs px-4 py-2 min-h-[38px] cursor-pointer"
          >
            <RefreshCcw size={14} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => void exportAnalyticsAsPdf()}
            className="btn-primary text-xs px-4 py-2 min-h-[38px]"
          >
            <Download size={14} /> Export PDF
          </button>
        </div>
      </div>

      {isLoading && (
        <div className="surface-card p-4 text-sm text-[var(--text-muted)]">Refreshing metrics...</div>
      )}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-500">{error}</div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="surface-card p-5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Total Properties Listed</div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text)]">
            {summary ? <CountUp value={summary.totalProperties} /> : '—'}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="surface-card p-5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Active Platform Users</div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--text)]">
            {summary ? <CountUp value={summary.activeUsers} /> : '—'}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="surface-card p-5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">
            Revenue ({currencyMeta.code})
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--accent)]">
            {summary ? formatPrice(summary.revenueNaira, { compact: true }) : '—'}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="surface-card p-5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Closed Deals</div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold tabular-nums text-[var(--ai-accent)]">
            {summary ? <CountUp value={summary.newDealsThisMonth} /> : '—'}
          </div>
        </motion.div>
      </div>

      {/* Range Filter */}
      <div className="flex flex-wrap items-center gap-2">
        {(['7d', '30d', 'year'] as DateRange[]).map((r) => (
          <button
            key={r}
            type="button"
            onClick={() => setRange(r)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              range === r
                ? 'bg-[var(--accent)] text-white'
                : 'bg-[var(--surface)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text)]'
            }`}
          >
            {r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : 'This Year'}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[var(--text)]">Revenue Trend</h2>
            <span className="text-xs text-[var(--text-muted)]">Monthly trajectory</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={charts?.revenueMonthly || []}>
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#ee6338" strokeWidth={3} dot={false} />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[var(--text)]">Property Listings Growth</h2>
            <span className="text-xs text-[var(--text-muted)]">Monthly additions</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.listingsMonthly || []}>
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#0f9d7a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[var(--text)]">User Growth</h2>
            <span className="text-xs text-[var(--text-muted)]">Advisors + Clients</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts?.userGrowth || []}>
                <XAxis dataKey="month" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip />
                <Area type="monotone" dataKey="agents" stroke="#0f9d7a" fill="#0f9d7a33" />
                <Area type="monotone" dataKey="clients" stroke="#ee6338" fill="#ee633833" />
                <Legend />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold text-[var(--text)]">Engagement Funnel</h2>
            <span className="text-xs text-[var(--text-muted)]">Leads → Clients → Closed</span>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.engagement || []}
                  dataKey="value"
                  nameKey="stage"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                >
                  {(charts?.engagement || []).map((entry, i) => (
                    <Cell key={entry.stage} fill={pieColors[i % pieColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* AI Insights */}
      <div className="surface-card p-6 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-bold text-[var(--text)]">
            <Bot size={18} className="text-[var(--ai-accent)]" />
            <span>AI Executive Insights</span>
          </div>
          <button
            type="button"
            onClick={() => void regenInsights()}
            className="btn-outline text-xs px-4 py-2 min-h-[36px]"
          >
            <Cpu size={14} /> Regenerate Insights
          </button>
        </div>
        {loadingInsights ? (
          <div className="text-xs text-[var(--text-muted)]">Analyzing portfolio trends...</div>
        ) : (
          <ul className="space-y-1.5 text-sm text-[var(--text-secondary)]">
            {insights.map((i) => (
              <li key={i.id}>• {i.text}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Tables */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="surface-card p-5 sm:p-6">
          <h2 className="font-bold text-[var(--text)] mb-3">Top Performing Advisors</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-[var(--text-muted)] border-b border-[var(--border)]">
                  <th className="p-3">Advisor</th>
                  <th className="p-3">Sold</th>
                  <th className="p-3">Revenue</th>
                  <th className="p-3">Conv.</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((a) => (
                  <tr key={a.name} className="border-t border-[var(--border)]">
                    <td className="p-3 font-semibold text-[var(--text)] whitespace-nowrap">{a.name}</td>
                    <td className="p-3 text-[var(--text-muted)] tabular-nums">{formatNumber(a.propertiesSold)}</td>
                    <td className="p-3 text-[var(--text)] font-semibold tabular-nums whitespace-nowrap">
                      {formatPrice(a.revenue, { compact: true })}
                    </td>
                    <td className="p-3 text-[var(--ai-accent)] font-bold tabular-nums">{a.conversionRate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="surface-card p-5 sm:p-6">
          <h2 className="font-bold text-[var(--text)] mb-3">Recently Added Properties</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase text-[var(--text-muted)] border-b border-[var(--border)]">
                  <th className="p-3">Property</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentProps.map((p) => (
                  <tr key={p.id} className="border-t border-[var(--border)]">
                    <td className="p-3 font-semibold text-[var(--text)] whitespace-nowrap">{p.property}</td>
                    <td className="p-3 text-[var(--text-muted)] whitespace-nowrap">{p.location}</td>
                    <td className="p-3 text-[var(--text)] font-semibold tabular-nums whitespace-nowrap">
                      {formatPrice(p.price, { compact: true })}
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text)]">
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
