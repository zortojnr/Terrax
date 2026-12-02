import { motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import {
  Home,
  Users,
  TrendingUp,
  Calendar,
  Plus,
  UserPlus,
  Wand2,
  BarChart3,
  ChevronRight,
  Wallet,
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../../contexts/AuthContext'
import { useCurrency } from '../../contexts/CurrencyContext'

const propertyViewsData = [
  { name: 'Mon', views: 45 },
  { name: 'Tue', views: 52 },
  { name: 'Wed', views: 38 },
  { name: 'Thu', views: 67 },
  { name: 'Fri', views: 84 },
  { name: 'Sat', views: 91 },
  { name: 'Sun', views: 73 },
]

const recentActivity = [
  { action: 'New property listing published', time: '2 hours ago', status: 'Active', icon: Home },
  { action: 'Client viewing confirmed', time: '4 hours ago', status: 'Confirmed', icon: Users },
  { action: 'AI marketing campaign launched', time: '6 hours ago', status: 'Live', icon: Wand2 },
  { action: 'Purchase agreement exported to PDF', time: '1 day ago', status: 'Complete', icon: Calendar },
]

const quickActions = [
  { title: 'Manage Properties', description: 'Add or edit property listings', icon: Plus, to: '/agent/properties' },
  { title: 'Client Pipeline', description: 'Review leads & viewings', icon: UserPlus, to: '/agent/clients' },
  { title: 'Generate AI Ad', description: 'Create social & web copy', icon: Wand2, to: '/agent/marketing' },
  { title: 'View Analytics', description: 'Check performance metrics', icon: BarChart3, to: '/agent/analytics' },
]

const marketInsights = [
  {
    title: 'Property Market Trend',
    change: '+5.2%',
    description: 'Average listing valuations rose 5.2% this month across top metro corridors.',
  },
  {
    title: 'Rental Demand',
    change: '+12%',
    description: 'Smart-home duplex inquiries climbed 12% among remote-work buyers.',
  },
  {
    title: 'Pipeline Velocity',
    change: 'Strong',
    description: 'Listings with AI-generated descriptions & virtual tours convert 45% faster.',
  },
]

export default function AgentDashboard() {
  const { user } = useAuth()
  const { formatPrice, currencyMeta } = useCurrency()
  const navigate = useNavigate()

  const stats = [
    { title: 'Total Properties', value: '24', change: '+12%', icon: Home },
    { title: 'Active Clients', value: '156', change: '+8%', icon: Users },
    { title: 'Monthly Leads', value: '89', change: '+23%', icon: TrendingUp },
    {
      title: `Pipeline Value (${currencyMeta.code})`,
      value: formatPrice(245000000, { compact: true }),
      change: '+14%',
      icon: Wallet,
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
      >
        <div>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-[var(--text)]">
            Welcome back, {user?.firstName || 'Advisor'}
          </h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)] mt-1">
            Here is your live portfolio, lead activity, and AI workspace overview.
          </p>
        </div>
        <Link to="/agent/properties" className="btn-primary text-xs px-5 self-start sm:self-auto">
          <Plus size={15} /> Manage Listings
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            className="surface-card p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center">
                <stat.icon size={19} />
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)]">
                {stat.change}
              </span>
            </div>
            <div>
              <div className="text-2xl font-extrabold tabular-nums text-[var(--text)]">{stat.value}</div>
              <div className="text-xs text-[var(--text-muted)] mt-0.5">{stat.title}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Activity + Quick Actions */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 surface-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[var(--text)]">Recent Activity</h2>
            <Link to="/agent/documents" className="text-xs font-semibold text-[var(--accent)] hover:underline">
              Open Documents
            </Link>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div
                key={activity.action}
                className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]"
              >
                <div className="p-2.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                  <activity.icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[var(--text)] truncate">{activity.action}</div>
                  <div className="text-xs text-[var(--text-muted)]">{activity.time}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)] shrink-0">
                  {activity.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[var(--text)]">Quick Actions</h2>
          <div className="space-y-2.5">
            {quickActions.map((action) => (
              <button
                key={action.title}
                type="button"
                onClick={() => void navigate(action.to)}
                className="w-full flex items-center gap-3 p-3.5 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] hover:border-[var(--accent)] transition-colors text-left cursor-pointer group"
              >
                <div className="p-2.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent)] shrink-0">
                  <action.icon size={17} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">
                    {action.title}
                  </div>
                  <div className="text-xs text-[var(--text-muted)] truncate">{action.description}</div>
                </div>
                <ChevronRight size={16} className="text-[var(--text-muted)] group-hover:text-[var(--accent)] shrink-0" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chart + Market Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="surface-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[var(--text)]">Weekly Listing Views</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={propertyViewsData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} />
                <Tooltip />
                <Line type="monotone" dataKey="views" stroke="#ee6338" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-[var(--text)]">AI Market Insights</h2>
          <div className="space-y-3">
            {marketInsights.map((insight) => (
              <div key={insight.title} className="p-4 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] space-y-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-[var(--text)]">{insight.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[var(--ai-accent-soft)] text-[var(--ai-accent)]">
                    {insight.change}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">{insight.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
