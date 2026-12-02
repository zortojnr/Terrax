export interface ViewingAppointment {
  id: string
  propertyId?: string
  propertyName: string
  name: string
  email: string
  date: string
  notes: string
  status: 'Confirmed' | 'Pending'
  createdAt: string
}

const SAVED_KEY = 'terrax_saved_properties'
const VIEWINGS_KEY = 'terrax_viewings'

export function getSavedPropertyIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter((x): x is string => typeof x === 'string')
    }
  } catch {
    // ignore corrupted storage
  }
  return []
}

export function toggleSavedPropertyId(id: string): string[] {
  const current = getSavedPropertyIds()
  const next = current.includes(id) ? current.filter((x) => x !== id) : [...current, id]
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  return next
}

export function getViewings(): ViewingAppointment[] {
  try {
    const raw = localStorage.getItem(VIEWINGS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is ViewingAppointment =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as ViewingAppointment).id === 'string' &&
          typeof (item as ViewingAppointment).propertyName === 'string' &&
          typeof (item as ViewingAppointment).date === 'string'
      )
    }
  } catch {
    // ignore corrupted storage
  }
  return []
}

export function addViewing(
  input: Omit<ViewingAppointment, 'id' | 'status' | 'createdAt'>
): ViewingAppointment {
  const record: ViewingAppointment = {
    ...input,
    id: `vw-${Date.now()}`,
    status: 'Confirmed',
    createdAt: new Date().toISOString(),
  }
  const existing = getViewings()
  try {
    localStorage.setItem(VIEWINGS_KEY, JSON.stringify([record, ...existing]))
  } catch {
    // ignore storage errors
  }
  return record
}
