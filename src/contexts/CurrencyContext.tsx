import { createContext, use, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  CURRENCIES,
  DEFAULT_CURRENCY,
  formatCurrency as formatCurrencyValue,
} from '../shared/config'
import type { CurrencyCode, CurrencyMeta } from '../shared/config'

interface CurrencyContextValue {
  currency: CurrencyCode
  currencyMeta: CurrencyMeta
  setCurrency: (code: CurrencyCode) => void
  formatPrice: (
    valueInNGN: number,
    options?: { compact?: boolean; maximumFractionDigits?: number }
  ) => string
}

const CurrencyContext = createContext<CurrencyContextValue | undefined>(undefined)

const STORAGE_KEY = 'terrax_currency'

function readStoredCurrency(): CurrencyCode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved === 'NGN' || saved === 'USD' || saved === 'GBP') {
      return saved
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_CURRENCY
}

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>(readStoredCurrency)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, currency)
    } catch {
      // ignore storage errors
    }
  }, [currency])

  const setCurrency = (code: CurrencyCode) => {
    setCurrencyState(code)
  }

  const value = useMemo<CurrencyContextValue>(() => {
    return {
      currency,
      currencyMeta: CURRENCIES[currency],
      setCurrency,
      formatPrice: (valueInNGN, options) => formatCurrencyValue(valueInNGN, currency, options),
    }
  }, [currency])

  return <CurrencyContext value={value}>{children}</CurrencyContext>
}

export function useCurrency() {
  const ctx = use(CurrencyContext)
  if (!ctx) {
    throw new Error('useCurrency must be used within a CurrencyProvider')
  }
  return ctx
}
