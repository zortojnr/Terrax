# Terrax — Complete Project Description & Architecture Guide

**Terrax** (by **Terrax Technologies**) is a modular, white-label, AI-powered real estate operating system built in React, TypeScript, and Vite inside `demo/`. It unifies public property discovery, an interactive AI advisory assistant, agent listing & legal document workflows, and executive portfolio analytics behind role-based portals.

---

## 1. Core Capabilities

1. **AI Property Discovery & Matching**: Natural-language quick tags, multi-dimensional search (purpose, property type, multi-currency budget brackets, Nigerian metro corridors), match scoring, and persistent bookmarking.
2. **24/7 Intelligent Concierge (`Terrax AI`)**: Dedicated `/chat` studio and contextual assistant workflows that shortlist listings, explain capabilities, and convert inquiries into scheduled viewings.
3. **Multi-Currency Valuation Engine**: Instant price conversion across **NGN (`₦`)**, **USD (`$`)**, and **GBP (`£`)**, persisted across reloads and synchronized across property cards, detail pages, dashboards, and analytics.
4. **Agent Workspace & Document Automation Suite**: End-to-end listing CRUD, lead CRM, AI marketing copy generator, conversion analytics, and a full digital document suite (`DocumentsHome`, `NewDocument`, `TemplateLibrary`, `DocumentViewer`, `AIDrafting`, `ESignature`, `VersionComparison`, and PDF export).
5. **Admin Executive Control**: KPI telemetry with charts (`Recharts`), user and role management (`/admin/users`, `EditRegistration`), campaign coordination, document template validation, and system settings.

---

## 2. Technology Stack

| Layer | Libraries & Tooling |
| :--- | :--- |
| UI Framework | React 19 (`react@^19.1.1`, `react-dom@^19.1.1`), TypeScript (`~5.9.3`) |
| Build & Bundling | Vite (`vite`), `@vitejs/plugin-react-swc` |
| Routing | `react-router-dom@^7.9.4` with lazy-loaded route splitting |
| Styling & Theme | Tailwind CSS (`@tailwindcss/postcss`, `tailwindcss@^4.1.16`) + CSS custom properties |
| Motion & Charts | `framer-motion@^12.23.24` (`useReducedMotion` aware), `recharts@^3.3.0` |
| Icons & Notifications | `lucide-react@^0.548.0`, bespoke architectural `<TerraxLogo />`, `react-hot-toast@^2.6.0` |
| Document Processing | `jspdf@^4.2.1`, `html2canvas@^1.4.1`, `react-signature-canvas` |
| Quality & Testing | ESLint (`eslint .` with `typescript-eslint`, `react-x`, `react-dom`), Playwright (`@playwright/test@^1.56.1`) |

---

## 3. Visual System & Branding

- **Brand Identity**: Centralized in `demo/src/shared/config.ts` (`PRODUCT_NAME`, `AI_ASSISTANT_NAME`, `COMPANY_NAME`, `TAGLINE`) focused on Nigerian luxury and commercial markets (default currency `NGN`, with `USD` & `GBP` equivalents).
- **Emblem & Favicon**: Custom geometric architectural portal mark (`demo/src/components/ui/TerraxLogo.tsx` and `demo/public/terrax-mark.svg`) used across headers, footers, sidebars, auth cards, and browser tabs.
- **Color Palette (`demo/src/index.css`)**:
  - **Light Mode (Warm Editorial)**: `#F6F4EE` alabaster canvas (`--bg`), `#FFFFFF` crisp surfaces (`--surface`), `#111315` ink text (`--text`), `#EE6338` terracotta coral accent (`--accent`), `#0F9D7A` AI emerald (`--ai-accent`).
  - **Dark Mode**: `#0B0F14` obsidian background, `#131A24` / `#18202C` elevated surfaces, balanced border tokens.
- **Typography**: `Barlow Condensed` (uppercase display headings), `Plus Jakarta Sans`, and `Inter` loaded cleanly in `demo/index.html`.

---

## 4. Application Structure (`demo/src/`)

```text
demo/
├── index.html                  # App shell, fonts, referrer meta, favicon (/terrax-mark.svg)
├── public/images/properties/   # Architectural photography of Nigerian properties
├── tests/ui.spec.ts            # Playwright responsive & navigation E2E suite
└── src/
    ├── App.tsx                 # Top-level providers (CurrencyProvider, AuthProvider) & router
    ├── index.css               # Tailwind v4 @theme & light/dark CSS tokens
    ├── shared/
    │   ├── config.ts           # White-label identity, currencies, formatting & route helpers
    │   ├── motion.ts           # Reusable Framer Motion animation primitives
    │   ├── Navbar.tsx          # Public fixed navigation bar + mobile drawer
    │   └── Footer.tsx          # Footer links + inline Privacy & Terms modal
    ├── contexts/
    │   ├── AuthContext.tsx     # Role-based auth, demo credentials, RBAC permissions, timeout
    │   └── CurrencyContext.tsx # Live NGN / USD / GBP state synced to localStorage
    ├── data/
    │   └── properties.ts       # Curated Nigerian residential & luxury property catalog
    ├── utils/
    │   └── clientStore.ts      # Client shortlist & viewing appointment localStorage store
    ├── components/
    │   ├── ProtectedRoute.tsx  # Role guards (`ProtectedRoute`, `AdminRoute`, `ClientRoute`, `PublicRoute`)
    │   └── ui/                 # TerraxLogo, CurrencySwitcher, ThemeToggle, Breadcrumbs, ProfileMenu,
    │                           # NotificationDropdown, ChatbotWidget, PageSkeleton
    ├── layouts/AppLayout.tsx   # Admin portal shell (`z-50` responsive drawer, breadcrumbs, menus)
    ├── client/                 # Public & Client portal (`ClientLayout`, `Landing` scroll stack,
    │                           # `PropertyDetails`, `Dashboard`, `Book`, `Chat`, `Support`)
    ├── agent/                  # Agent portal (`AgentLayout`, `Dashboard`, `Properties`, `Clients`,
    │                           # `Marketing`, `Analytics`, `Settings`, `documents/*`)
    ├── pages/                  # Admin portal (`Dashboard`, `Properties`, `Clients`, `AdminUsers`,
    │                           # `Marketing`, `Chatbot`, `Documents`, `Analytics`, `Settings`, `Profile`) & auth/
    └── services/               # Mocked API services (`authApi.ts`, `analyticsApi.ts`)
```

---

## 5. Nigerian Property Catalog (`demo/src/data/properties.ts`)

All featured showcase residences reflect contemporary Nigerian residential architecture across Lagos and Abuja prime districts, stored with local assets in `demo/public/images/properties/`:

1. **Banana Island Waterfront Villa** — *Ikoyi, Lagos* (`Villa`, Buy): Cantilevered concrete slabs, perforated bronze *brise-soleil* screens, low-E glass, and lagoon infinity pool (`/images/properties/ikoyi-waterfront-villa.jpg`).
2. **Admiralty Modern Smart Duplex** — *Lekki Phase 1, Lagos* (`Duplex`, Buy): Elevated granite podium, matte charcoal & off-white volumes, teak timber soffits, and cantilevered glass balconies (`/images/properties/lekki-smart-duplex.jpg`).
3. **Eko Kuramo Sky Penthouse** — *Victoria Island, Lagos* (`Penthouse`, Buy): Sculpted coastal concrete-and-glass tower penthouse with wrap-around biophilic terraces (`/images/properties/victoria-island-penthouse.jpg`).
4. **Maitama Limestone Courtyard Villa** — *Maitama, Abuja* (`Residence`, Rent): Natural stacked limestone piers, cream stucco volumes, wide shaded veranda, and interlocking stone motor court (`/images/properties/maitama-courtyard-residence.jpg`).
5. **Asokoro Diplomatic Estate** — *Asokoro, Abuja* (`Estate`, Buy): Sandy travertine cladding, vertical cedar sun louvers, sheltered courtyard pool pavilion, and stone perimeter walls (`/images/properties/asokoro-executive-mansion.jpg`).
6. **Guzape Hillside Smart Terrace** — *Guzape, Abuja* (`House`, Rent): Stepped ridge-side cantilevered residence with double-height corner glazing, stone retaining walls, and rooftop pergola (`/images/properties/guzape-hillside-terrace.jpg`).

---

## 6. Routing & Authentication Model

### Public & Client Routes
- `/` (`Landing` with sticky scroll-stacking sharp-edged Nigerian collection), `/property/:id` (`PropertyDetails`), `/chat` (`ClientChat`), `/support` (`ClientSupport`). (`/properties`, `/about`, and `/contact` routes are paused.)
- Protected client routes (`ClientRoute`): `/client/dashboard`, `/client/book`, `/client/profile`.

### Authentication & Role Access (`demo/src/contexts/AuthContext.tsx`)
- Public auth routes (`PublicRoute`): `/login`, `/register`, `/forgot-password`.
- Demo quick-fill credentials supported on `/login`:
  - **Admin**: `admin@demo.com` -> `/admin/dashboard`
  - **Agent**: `agent@demo.com` -> `/agent/dashboard`
  - **Client**: `client@demo.com` -> `/client/dashboard`
- **Security Controls**:
  - Public registration (`/register`) restricts self-signup roles strictly to `'client' | 'agent'` (`admin` accounts cannot be self-provisioned).
  - Plaintext credential logging removed from auth context and auth APIs.
  - Safe internal redirect validation (`getSafeRedirect` blocks external/protocol-relative redirects).
  - Defensive `localStorage` parsing in `AuthContext.tsx`, `CurrencyContext.tsx`, and `clientStore.ts`.
  - Document upload type and file size enforcement (`5 MB` limit, `.pdf`, `.docx`, `.txt`, `.md`) in Admin `Documents.tsx`.
  - `<meta name="referrer" content="strict-origin-when-cross-origin" />` configured in `demo/index.html`.

### Agent & Admin Routes
- **Agent Portal** (`/agent/*`, roles `['agent', 'admin']`): `dashboard`, `properties`, `clients`, `marketing`, `documents/*` (`index`, `new`, `library`, `:id`), `analytics`, `settings`, `profile`.
- **Admin Portal** (`/admin/*`, `AdminRoute`): `dashboard`, `properties`, `clients`, `users`, `users/new`, `users/edit/:id`, `marketing`, `chatbot`, `documents`, `analytics`, `settings`, `profile`.

---

## 7. Running & Verifying (`demo/`)

```bash
cd demo
npm install
npm run dev       # Local development server (http://localhost:5173)
npm run build     # Type-check (tsc -b) + production bundle (vite build)
npm run preview   # Serve production dist bundle (http://localhost:4173)
npm run lint      # ESLint type-checked verification
npx playwright test --project=Chromium   # End-to-end UI & responsiveness tests
```
