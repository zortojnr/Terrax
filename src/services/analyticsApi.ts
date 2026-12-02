export type DateRange = '7d' | '30d' | 'year'

export type Summary = {
  totalProperties: number
  activeUsers: number
  revenueNaira: number
  newDealsThisMonth: number
}

export type RevenuePoint = { month: string; value: number }
export type ListingsPoint = { month: string; count: number }
export type UserGrowthPoint = { month: string; agents: number; clients: number }
export type EngagementSlice = { stage: 'Leads' | 'Clients' | 'Closed Deals'; value: number }

export type ChartsData = {
  revenueMonthly: RevenuePoint[]
  listingsMonthly: ListingsPoint[]
  userGrowth: UserGrowthPoint[]
  engagement: EngagementSlice[]
}

export type AiInsight = { id: string; text: string }

export type AgentPerformance = {
  name: string
  propertiesSold: number
  revenue: number
  conversionRate: number
  status: 'Active' | 'Inactive'
}

export type RecentProperty = {
  id: string
  property: string
  location: string
  type: string
  price: number
  status: 'Available' | 'Sold' | 'Pending'
}

const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export async function getSummary(range: DateRange = '30d'): Promise<Summary> {
  const multiplier = range === '7d' ? 0.25 : range === '30d' ? 1 : 12
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        totalProperties: Math.round(128 * multiplier),
        activeUsers: Math.round(432 * multiplier),
        revenueNaira: Math.round(58750000 * multiplier),
        newDealsThisMonth: range === 'year' ? 250 : range === '30d' ? 25 : 6,
      })
    }, 200)
  })
}

export async function getCharts(range: DateRange = '30d'): Promise<ChartsData> {
  const len = range === '7d' ? 7 : 12
  const monthsPick = months.slice(0, len)
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        revenueMonthly: monthsPick.map((m, i) => ({
          month: m,
          value: 3200000 + i * 480000 + rand(-200000, 300000),
        })),
        listingsMonthly: monthsPick.map((m, i) => ({
          month: m,
          count: 12 + i + rand(0, 6),
        })),
        userGrowth: monthsPick.map((m, i) => ({
          month: m,
          agents: 120 + i * 6 + rand(0, 8),
          clients: 240 + i * 10 + rand(4, 12),
        })),
        engagement: [
          { stage: 'Leads', value: 420 },
          { stage: 'Clients', value: 190 },
          { stage: 'Closed Deals', value: 62 },
        ],
      })
    }, 220)
  })
}

export async function getAiInsights(): Promise<AiInsight[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: 'i1', text: 'Verified luxury listings increased by 18% across top metro corridors this quarter.' },
        { id: 'i2', text: 'Pipeline conversion velocity outperformed last month’s forecast by 14.2%.' },
        { id: 'i3', text: 'Top performing advisor: Elena Vance — 12 closed properties with 63% conversion.' },
      ])
    }, 280)
  })
}

export async function getTopAgents(): Promise<AgentPerformance[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { name: 'Elena Vance', propertiesSold: 12, revenue: 18500000, conversionRate: 63, status: 'Active' },
        { name: 'Amara Okafor', propertiesSold: 10, revenue: 12000000, conversionRate: 57, status: 'Active' },
        { name: 'Marcus Sterling', propertiesSold: 7, revenue: 8400000, conversionRate: 49, status: 'Active' },
        { name: 'Nadia Chen', propertiesSold: 5, revenue: 5100000, conversionRate: 42, status: 'Inactive' },
      ])
    }, 220)
  })
}

export async function getRecentProperties(): Promise<RecentProperty[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([
        { id: '1', property: 'Banana Island Waterfront Villa', location: 'Ikoyi, Lagos', type: 'Villa', price: 245000000, status: 'Available' },
        { id: '2', property: 'Admiralty Modern Smart Duplex', location: 'Lekki Phase 1, Lagos', type: 'Duplex', price: 165000000, status: 'Sold' },
        { id: '3', property: 'Eko Kuramo Sky Penthouse', location: 'Victoria Island, Lagos', type: 'Penthouse', price: 215000000, status: 'Pending' },
        { id: '4', property: 'Maitama Limestone Courtyard Villa', location: 'Maitama, Abuja', type: 'Residence', price: 190000000, status: 'Available' },
      ])
    }, 200)
  })
}

export async function exportAnalyticsAsPdf(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(() => {
      try {
        window.print()
      } catch {
        // ignore print errors
      }
      resolve()
    }, 100)
  })
}
