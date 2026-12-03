import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { Suspense, lazy, useEffect, useLayoutEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import AppLayout from './layouts/AppLayout'
import ClientLayout from './client/ClientLayout'
import AgentLayout from './agent/AgentLayout'
import PageSkeleton from './components/ui/PageSkeleton'
import TerraxIntroSplash from './components/ui/TerraxIntroSplash'
import ProtectedRoute, { AdminRoute, ClientRoute, PublicRoute } from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthContext'
import { CurrencyProvider } from './contexts/CurrencyContext'

const Landing = lazy(() => import('./client/pages/Landing'))
const Login = lazy(() => import('./pages/auth/Login'))
const Register = lazy(() => import('./pages/auth/Register'))
const EditRegistration = lazy(() => import('./pages/auth/EditRegistration'))
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Properties = lazy(() => import('./pages/Properties'))
const Clients = lazy(() => import('./pages/Clients'))
const Marketing = lazy(() => import('./pages/Marketing'))
const ChatbotPage = lazy(() => import('./pages/Chatbot'))
const ClientChat = lazy(() => import('./client/pages/Chat'))
const Documents = lazy(() => import('./pages/Documents'))
const Analytics = lazy(() => import('./pages/Analytics'))
const Settings = lazy(() => import('./pages/Settings'))
const Profile = lazy(() => import('./pages/Profile'))
const AdminUsers = lazy(() => import('./pages/AdminUsers'))
const PropertyDetails = lazy(() => import('./client/pages/PropertyDetails'))
const ClientDashboard = lazy(() => import('./client/pages/Dashboard'))
const ClientBook = lazy(() => import('./client/pages/Book'))
const ClientSupport = lazy(() => import('./client/pages/Support'))

// Agent Dashboard Pages
const AgentDashboard = lazy(() => import('./agent/pages/Dashboard'))
const AgentProperties = lazy(() => import('./agent/pages/Properties'))
const AgentClients = lazy(() => import('./agent/pages/Clients'))
const AgentMarketing = lazy(() => import('./agent/pages/Marketing'))
const AgentDocumentsRouter = lazy(() => import('./agent/pages/documents/index'))
const AgentAnalytics = lazy(() => import('./agent/pages/Analytics'))
const AgentSettings = lazy(() => import('./agent/pages/Settings'))

function ScrollToTop() {
  const { pathname, hash } = useLocation()

  useLayoutEffect(() => {
    if (hash) {
      const id = hash.slice(1)
      const timer = window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
      }, 60)
      return () => window.clearTimeout(timer)
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    const raf = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    })
    return () => window.cancelAnimationFrame(raf)
  }, [pathname, hash])

  return null
}

function App() {
  useEffect(() => {
    const root = document.documentElement
    try {
      const saved = localStorage.getItem('theme')
      if (saved === 'dark') {
        root.classList.add('dark')
      } else {
        root.classList.remove('dark')
      }
    } catch {
      root.classList.remove('dark')
    }
  }, [])

  return (
    <CurrencyProvider>
      <AuthProvider>
        <BrowserRouter>
          <TerraxIntroSplash />
          <ScrollToTop />
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: 'var(--surface)',
                color: 'var(--text)',
                border: '1px solid var(--border)',
                borderRadius: '14px',
                fontSize: '13px',
              },
            }}
          />
          <Suspense fallback={<PageSkeleton />}>
            <Routes>
              {/* Public auth routes */}
              <Route
                path="/login"
                element={
                  <PublicRoute>
                    <Login />
                  </PublicRoute>
                }
              />
              <Route
                path="/register"
                element={
                  <PublicRoute>
                    <Register />
                  </PublicRoute>
                }
              />
              <Route
                path="/forgot-password"
                element={
                  <PublicRoute>
                    <ForgotPassword />
                  </PublicRoute>
                }
              />

              {/* Client protected routes */}
              <Route
                path="/client/*"
                element={
                  <ClientRoute>
                    <ClientLayout />
                  </ClientRoute>
                }
              >
                <Route path="dashboard" element={<ClientDashboard />} />
                <Route path="book" element={<ClientBook />} />
                <Route path="profile" element={<Profile />} />
                <Route path="*" element={<Navigate to="/client/dashboard" replace />} />
              </Route>

              {/* Public client routes */}
              <Route element={<ClientLayout />}>
                <Route path="/" element={<Landing />} />
                <Route path="/property/:id" element={<PropertyDetails />} />
                <Route path="/support" element={<ClientSupport />} />
                <Route path="/chat" element={<ClientChat />} />
              </Route>

              {/* Agent Dashboard Routes */}
              <Route
                path="/agent/*"
                element={
                  <ProtectedRoute requiredRoles={['agent', 'admin']}>
                    <AgentLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/agent/dashboard" replace />} />
                <Route path="dashboard" element={<AgentDashboard />} />
                <Route path="properties" element={<AgentProperties />} />
                <Route path="clients" element={<AgentClients />} />
                <Route path="marketing" element={<AgentMarketing />} />
                <Route path="documents/*" element={<AgentDocumentsRouter />} />
                <Route path="analytics" element={<AgentAnalytics />} />
                <Route path="settings" element={<AgentSettings />} />
                <Route path="profile" element={<Profile />} />
                <Route path="*" element={<Navigate to="/agent/dashboard" replace />} />
              </Route>

              {/* Admin Dashboard Routes */}
              <Route
                path="/admin/*"
                element={
                  <AdminRoute>
                    <AppLayout />
                  </AdminRoute>
                }
              >
                <Route index element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="properties" element={<Properties />} />
                <Route path="clients" element={<Clients />} />
                <Route path="marketing" element={<Marketing />} />
                <Route path="chatbot" element={<ChatbotPage />} />
                <Route path="documents" element={<Documents />} />
                <Route path="analytics" element={<Analytics />} />
                <Route path="settings" element={<Settings />} />
                <Route path="profile" element={<Profile />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="users/new" element={<EditRegistration />} />
                <Route path="users/edit/:id" element={<EditRegistration />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Route>

              {/* Legacy /app redirect & top-level fallback */}
              <Route path="/app/*" element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </CurrencyProvider>
  )
}

export default App
