export type Role = 'admin' | 'agent' | 'client'

export type CurrencyCode = 'NGN' | 'USD' | 'GBP'

export interface CurrencyMeta {
  code: CurrencyCode
  symbol: string
  locale: string
  label: string
  /** Multiplier relative to base NGN value */
  rateFromNGN: number
}

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  NGN: {
    code: 'NGN',
    symbol: '₦',
    locale: 'en-NG',
    label: 'NGN (₦)',
    rateFromNGN: 1,
  },
  USD: {
    code: 'USD',
    symbol: '$',
    locale: 'en-US',
    label: 'USD ($)',
    rateFromNGN: 1 / 1600,
  },
  GBP: {
    code: 'GBP',
    symbol: '£',
    locale: 'en-GB',
    label: 'GBP (£)',
    rateFromNGN: 1 / 2020,
  },
}

// Branding & Product Identity
export const PRODUCT_NAME = 'Terrax'
export const AI_ASSISTANT_NAME = 'Terrax AI'
export const COMPANY_NAME = 'Terrax Nigeria'
export const TAGLINE = 'Curated Nigerian Real Estate Intelligence'

// Nigerian Corporate & Advisory Contact Details
export const COMPANY_ADDRESS = '14 Adeola Odeku Street, Victoria Island, Lagos'
export const COMPANY_PHONES = ['+234 800 837 7290', '+234 902 450 8800']
export const COMPANY_EMAILS = ['concierge@terrax.ng', 'advisory@terrax.ng']
export const COVERAGE_HUBS = [
  'Ikoyi & Banana Island',
  'Lekki Phase 1',
  'Victoria Island',
  'Maitama & Asokoro',
  'Guzape, Abuja',
]

// Localization Defaults (Primary NGN with USD & GBP equivalents)
export const DEFAULT_CURRENCY: CurrencyCode = 'NGN'
export const CURRENCY_SYMBOL = CURRENCIES[DEFAULT_CURRENCY].symbol
export const LOCALE = CURRENCIES[DEFAULT_CURRENCY].locale
export const CURRENCY_CODE = CURRENCIES[DEFAULT_CURRENCY].code

export function convertFromNGN(amountNGN: number, currency: CurrencyCode = DEFAULT_CURRENCY): number {
  const meta = CURRENCIES[currency] || CURRENCIES.USD
  return amountNGN * meta.rateFromNGN
}

export function formatCurrency(
  valueInNGN: number,
  currency: CurrencyCode = DEFAULT_CURRENCY,
  options?: { compact?: boolean; maximumFractionDigits?: number }
): string {
  const meta = CURRENCIES[currency] || CURRENCIES.USD
  const converted = convertFromNGN(valueInNGN, currency)
  const { compact = false, maximumFractionDigits = 0 } = options || {}

  if (compact) {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency: meta.code,
      notation: 'compact',
      compactDisplay: 'short',
      maximumFractionDigits: maximumFractionDigits || 1,
    }).format(converted)
  }

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    maximumFractionDigits,
  }).format(converted)
}

export function formatCurrencyRaw(
  rawAmount: number,
  currency: CurrencyCode = DEFAULT_CURRENCY,
  maximumFractionDigits = 0
): string {
  const meta = CURRENCIES[currency] || CURRENCIES.USD
  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    maximumFractionDigits,
  }).format(rawAmount)
}

// Meta & SEO
export const META_TITLE = `${PRODUCT_NAME} – ${TAGLINE}`
export const META_DESCRIPTION = `${PRODUCT_NAME} connects buyers, diaspora investors, and agencies across Lagos and Abuja with verified property discovery, smart documentation, and live market analytics.`

export const CURRENT_YEAR = new Date().getFullYear()

export function getAssignedRoute(role: Role): string {
  switch (role) {
    case 'admin':
      return '/admin/dashboard'
    case 'agent':
      return '/agent/dashboard'
    case 'client':
    default:
      return '/client/dashboard'
  }
}
