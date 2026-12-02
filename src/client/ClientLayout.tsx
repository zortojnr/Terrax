import { Outlet, useNavigate, useLocation } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import Navbar from '../shared/Navbar'
import Breadcrumbs from '../components/ui/Breadcrumbs'
import Footer from '../shared/Footer'
import ClientChatAssistant from './ClientChatAssistant'

export default function ClientLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const onHome = location.pathname === '/'

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <Navbar />
      <main className="flex-1 pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {!onHome && (
            <div className="flex items-center gap-2.5 pt-4 pb-2">
              <button
                type="button"
                aria-label="Go back"
                onClick={() => void navigate(-1)}
                className="inline-flex items-center justify-center h-9 w-9 rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <ChevronLeft size={18} />
              </button>
              <Breadcrumbs baseLabel="Home" />
            </div>
          )}
          <Outlet />
        </div>
      </main>
      <Footer />
      <ClientChatAssistant />
    </div>
  )
}
