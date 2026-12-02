export type ListingCategory = 'Residence' | 'Villa' | 'Penthouse' | 'Duplex' | 'House' | 'Estate'
export type ListingPurpose = 'Buy' | 'Rent' | 'Lease' | 'Shortlet'
export type ListingStatus = 'Available' | 'Under Offer' | 'Sold'

export interface PropertyListing {
  id: string
  name: string
  type: ListingCategory
  purpose: ListingPurpose
  location: string
  region: string
  address: string
  /** Base price stored in NGN so NGN/USD/GBP equivalents convert consistently */
  priceNGN: number
  /** Optional monthly rate in NGN when purpose is Rent/Shortlet */
  monthlyNGN?: number
  status: ListingStatus
  bedrooms: number
  bathrooms: number
  areaSqFt: number
  aiMatchScore: number
  featured?: boolean
  image: string
  overview: string
  highlights: string[]
  agentName: string
  dateAdded: string
}

export const PROPERTY_CATALOG: PropertyListing[] = [
  {
    id: '1',
    name: 'Banana Island Waterfront Villa',
    type: 'Villa',
    purpose: 'Buy',
    location: 'Ikoyi, Lagos',
    region: 'Lagos',
    address: 'Plot 14 Lagoon Crest, Banana Island, Ikoyi, Lagos',
    priceNGN: 245000000,
    monthlyNGN: 6800000,
    status: 'Available',
    bedrooms: 5,
    bathrooms: 5,
    areaSqFt: 5200,
    aiMatchScore: 98,
    featured: true,
    image: '/images/properties/ikoyi-waterfront-villa.jpg',
    overview:
      'Tropical-modern Ikoyi waterfront residence featuring cantilevered concrete roof slabs, perforated bronze brise-soleil screens, floor-to-ceiling low-E glass, and an infinity lagoon pool deck.',
    highlights: ['Infinity Pool', 'Brise-Soleil Privacy', 'Solar Hybrid Array', 'Waterfront Deck'],
    agentName: 'Elena Vance',
    dateAdded: '2026-11-18',
  },
  {
    id: '2',
    name: 'Admiralty Modern Smart Duplex',
    type: 'Duplex',
    purpose: 'Buy',
    location: 'Lekki Phase 1, Lagos',
    region: 'Lagos',
    address: '28 Admiralty Road Extension, Lekki Phase 1, Lagos',
    priceNGN: 165000000,
    monthlyNGN: 4500000,
    status: 'Available',
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 3850,
    aiMatchScore: 96,
    featured: true,
    image: '/images/properties/lekki-smart-duplex.jpg',
    overview:
      'Futuristic minimalist detached duplex set on an elevated granite podium with warm teak timber soffits, recessed linear LED accents, cantilevered balconies, and automated coastal security.',
    highlights: ['Elevated Podium', 'Smart Home AI', 'Teak Soffit Trim', 'Automated Gate'],
    agentName: 'Amara Okafor',
    dateAdded: '2026-11-22',
  },
  {
    id: '3',
    name: 'Eko Kuramo Sky Penthouse',
    type: 'Penthouse',
    purpose: 'Buy',
    location: 'Victoria Island, Lagos',
    region: 'Lagos',
    address: '92 Adeola Odeku Way, Victoria Island, Lagos',
    priceNGN: 215000000,
    monthlyNGN: 6200000,
    status: 'Available',
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 4100,
    aiMatchScore: 97,
    featured: true,
    image: '/images/properties/victoria-island-penthouse.jpg',
    overview:
      'Sculpted high-rise concrete and tinted low-E glass penthouse in Victoria Island with wrap-around biophilic sky terraces, acoustic glazing, and panoramic Atlantic & lagoon views.',
    highlights: ['Biophilic Sky Terrace', 'Biometric Elevator', 'Lagoon Horizon', 'Concierge Desk'],
    agentName: 'Amara Okafor',
    dateAdded: '2026-11-25',
  },
  {
    id: '4',
    name: 'Maitama Limestone Courtyard Villa',
    type: 'Residence',
    purpose: 'Rent',
    location: 'Maitama, Abuja',
    region: 'Abuja',
    address: '15 Gana Street, Maitama District, Abuja',
    priceNGN: 190000000,
    monthlyNGN: 4950000,
    status: 'Available',
    bedrooms: 5,
    bathrooms: 5,
    areaSqFt: 4600,
    aiMatchScore: 95,
    featured: true,
    image: '/images/properties/maitama-courtyard-residence.jpg',
    overview:
      'Executive Abuja residence anchored by natural stacked limestone piers, crisp cream stucco volumes, wide shaded verandas, and an interlocking stone motor court.',
    highlights: ['Natural Stone Piers', 'Shaded Veranda', 'Guest Chalet', '24/7 Power Microgrid'],
    agentName: 'Marcus Sterling',
    dateAdded: '2026-11-27',
  },
  {
    id: '5',
    name: 'Asokoro Diplomatic Estate',
    type: 'Estate',
    purpose: 'Buy',
    location: 'Asokoro, Abuja',
    region: 'Abuja',
    address: '8 Yakubu Gowon Crescent, Asokoro, Abuja',
    priceNGN: 280000000,
    monthlyNGN: 7900000,
    status: 'Available',
    bedrooms: 6,
    bathrooms: 6,
    areaSqFt: 5900,
    aiMatchScore: 96,
    featured: true,
    image: '/images/properties/asokoro-executive-mansion.jpg',
    overview:
      'Expansive Asokoro estate clad in sandy travertine and vertical cedar sun louvers, opening onto a sheltered courtyard pool pavilion and landscaped stone garden wall.',
    highlights: ['Travertine Cladding', 'Cedar Sun Louvers', 'Courtyard Pool', 'Staff Quarters'],
    agentName: 'Elena Vance',
    dateAdded: '2026-11-29',
  },
  {
    id: '6',
    name: 'Guzape Hillside Smart Terrace',
    type: 'House',
    purpose: 'Rent',
    location: 'Guzape, Abuja',
    region: 'Abuja',
    address: '41 Diplomatic Ridge, Guzape, Abuja',
    priceNGN: 135000000,
    monthlyNGN: 3450000,
    status: 'Under Offer',
    bedrooms: 4,
    bathrooms: 4,
    areaSqFt: 3500,
    aiMatchScore: 93,
    featured: true,
    image: '/images/properties/guzape-hillside-terrace.jpg',
    overview:
      'Contemporary stepped luxury home built along the Guzape rocky ridge featuring asymmetrical concrete cantilevers, corner low-E glazing, stone retaining walls, and a rooftop pergola lounge.',
    highlights: ['Hillside Panorama', 'Rooftop Pergola', 'Double-Height Atrium', 'Smart Security'],
    agentName: 'Marcus Sterling',
    dateAdded: '2026-12-01',
  },
]
