import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { useApp, isMasterAdminEmail } from './context/AppContext'
import { isVenueEnabled } from './types'
import { Shell } from './components/Shell'
import { ForceChangePasswordModal } from './components/ForceChangePasswordModal'
import { SectionTutorial } from './components/SectionTutorial'

const AuthPage = lazy(() => import('./pages/AuthPage').then((m) => ({ default: m.AuthPage })))
const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })))
const EventsPage = lazy(() => import('./pages/EventsPage').then((m) => ({ default: m.EventsPage })))
const NewEventPage = lazy(() => import('./pages/NewEventPage').then((m) => ({ default: m.NewEventPage })))
const EventDetailPage = lazy(() => import('./pages/EventDetailPage').then((m) => ({ default: m.EventDetailPage })))
const GatePage = lazy(() => import('./pages/GatePage').then((m) => ({ default: m.GatePage })))
const TeamPage = lazy(() => import('./pages/TeamPage').then((m) => ({ default: m.TeamPage })))
const RoleSelectionPage = lazy(() => import('./pages/RoleSelectionPage').then((m) => ({ default: m.RoleSelectionPage })))
const ManagerPage = lazy(() => import('./pages/ManagerPage').then((m) => ({ default: m.ManagerPage })))
const SellersPage = lazy(() => import('./pages/SellersPage').then((m) => ({ default: m.SellersPage })))
const RedeemersPage = lazy(() => import('./pages/RedeemersPage').then((m) => ({ default: m.RedeemersPage })))
const AccessTypesPage = lazy(() => import('./pages/AccessTypesPage').then((m) => ({ default: m.AccessTypesPage })))
const QrTypesPage = lazy(() => import('./pages/QrTypesPage').then((m) => ({ default: m.QrTypesPage })))
const NewQrPage = lazy(() => import('./pages/NewQrPage').then((m) => ({ default: m.NewQrPage })))
const StaffRolePage = lazy(() => import('./pages/StaffRolePage').then((m) => ({ default: m.StaffRolePage })))
const QrInfoPage = lazy(() => import('./pages/QrInfoPage').then((m) => ({ default: m.QrInfoPage })))
const QrGroupsPage = lazy(() => import('./pages/QrInfoPage').then((m) => ({ default: m.QrGroupsPage })))
const InactiveQrPage = lazy(() => import('./pages/QrInfoPage').then((m) => ({ default: m.InactiveQrPage })))
const SellerLimitationsPage = lazy(() => import('./pages/SellerLimitationsPage').then((m) => ({ default: m.SellerLimitationsPage })))
const NewSellerLimitationPage = lazy(() => import('./pages/SellerLimitationsPage').then((m) => ({ default: m.NewSellerLimitationPage })))
const EditSellerLimitationPage = lazy(() => import('./pages/SellerLimitationsPage').then((m) => ({ default: m.EditSellerLimitationPage })))
const EstablishmentSettingsPage = lazy(() => import('./pages/EstablishmentSettingsPage').then((m) => ({ default: m.EstablishmentSettingsPage })))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })))
const SellerEmitPage = lazy(() => import('./pages/SellerEmitPage').then((m) => ({ default: m.SellerEmitPage })))
const InformesPage = lazy(() => import('./pages/InformesPage').then((m) => ({ default: m.InformesPage })))
const InformeVentasPage = lazy(() => import('./pages/InformeVentasPage').then((m) => ({ default: m.InformeVentasPage })))
const InformeLecPage = lazy(() => import('./pages/InformeLecPage').then((m) => ({ default: m.InformeLecPage })))
const InformeCanjeoPage = lazy(() => import('./pages/InformeCanjeoPage').then((m) => ({ default: m.InformeCanjeoPage })))
const PublicLinksPage = lazy(() => import('./pages/PublicLinksPage').then((m) => ({ default: m.PublicLinksPage })))
const PublicInvitationPage = lazy(() => import('./pages/PublicInvitationPage').then((m) => ({ default: m.PublicInvitationPage })))
const BansPage = lazy(() => import('./pages/BansPage').then((m) => ({ default: m.BansPage })))


function PendingApprovalScreen() {
  const { currentUser, logout } = useApp()
  return (
    <main className="role-screen" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#f8fafc', padding: 16 }}>
      <div className="role-card" style={{ maxWidth: 420, width: '100%', padding: '32px 24px', textAlign: 'center', background: '#fff', borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.06)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#eff6ff', border: '2px solid #bfdbfe', display: 'grid', placeItems: 'center', fontSize: 30, margin: '0 auto 16px' }}>
          ⏳
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: '#0f172a', margin: '0 0 12px' }}>
          ¡Cuenta registrada!
        </h2>
        <div style={{ background: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 16, padding: '16px 18px', margin: '16px 0', textAlign: 'center' }}>
          <p style={{ fontSize: 15, fontWeight: 800, color: '#166534', margin: '0 0 8px', lineHeight: 1.4 }}>
            Avisale al encargado que ya te registraste y pasale tu email para que te asigne tu rol.
          </p>
          <div style={{ display: 'inline-block', background: '#fff', padding: '6px 14px', borderRadius: 8, border: '1px solid #bbf7d0', fontWeight: 900, color: '#14532d', fontSize: 14 }}>
            {currentUser?.email}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 20 }}>
          <button className="btn btn-primary btn-block" type="button" onClick={() => window.location.reload()} style={{ height: 48, borderRadius: 12, fontWeight: 800, background: '#1e3a8a' }}>
            ↻ Ya me asignaron rol (Actualizar)
          </button>
          <button className="btn btn-secondary btn-block" type="button" onClick={() => void logout()} style={{ height: 44, borderRadius: 12 }}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </main>
  )
}

function VenueSuspendedScreen() {
  const { activeVenue, logout } = useApp()
  return (
    <main className="role-screen" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#f8fafc', padding: 16 }}>
      <div className="role-card" style={{ maxWidth: 420, width: '100%', padding: '32px 24px', textAlign: 'center', background: '#fff', borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fef2f2', border: '2px solid #fecaca', display: 'grid', placeItems: 'center', fontSize: 30, margin: '0 auto 16px' }}>
          ⏸️
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: '#991b1b', margin: '0 0 10px' }}>
          Servicio desactivado
        </h2>
        <p style={{ fontSize: 14, color: '#475569', margin: '0 0 20px', lineHeight: 1.5 }}>
          El acceso para <strong>{activeVenue?.name || 'este establecimiento'}</strong> se encuentra pausado o pendiente de habilitación. Contactá con administración para reactivarlo.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button className="btn btn-primary btn-block" type="button" onClick={() => window.location.reload()} style={{ height: 46, borderRadius: 12, fontWeight: 800 }}>
            ↻ Verificar estado
          </button>
          <button className="btn btn-secondary btn-block" type="button" onClick={() => void logout()} style={{ height: 44, borderRadius: 12 }}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </main>
  )
}

function ProtectedRoutes() {
  const { currentUser, activeVenue, loading } = useApp()
  if (loading) return <main className="app-shell"><div className="page"><div className="card">Cargando QR Pass Line…</div></div></main>
  if (!currentUser) return <Navigate to="/ingresar" replace />
  if (currentUser.role === 'pendiente' || !currentUser.role) {
    return <PendingApprovalScreen />
  }
  const isMaster = isMasterAdminEmail(currentUser.email) || currentUser.role === 'admin' || Boolean(currentUser.roles?.includes('admin'))
  if (!isMaster && activeVenue && !isVenueEnabled(activeVenue)) {
    return <VenueSuspendedScreen />
  }
  return (
    <Shell />
  )
}

function AdminGate({ children }: { children: ReactNode }) {
  const { currentUser, loading, logout } = useApp()
  if (loading) return <main className="role-screen"><div className="role-main"><div className="role-card">Cargando QR Pass Line…</div></div></main>
  if (!currentUser) return <Navigate to="/ingresar" replace />
  const isAdm = currentUser.role === 'admin' || Boolean(currentUser.roles?.includes('admin')) || isMasterAdminEmail(currentUser.email)
  if (!isAdm) {
    return (
      <main className="role-screen" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#f8fafc', padding: 16 }}>
        <div className="role-card" style={{ maxWidth: 420, width: '100%', padding: '32px 24px', textAlign: 'center', background: '#fff', borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#fef2f2', border: '2px solid #fecaca', display: 'grid', placeItems: 'center', fontSize: 28, margin: '0 auto 16px' }}>
            🔒
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: '#0f172a', margin: '0 0 10px' }}>
            Acceso solo para Super Admin
          </h2>
          <p style={{ fontSize: 14, color: '#475569', margin: '0 0 18px', lineHeight: 1.5 }}>
            Estás conectado con <strong>{currentUser.email}</strong>, que no tiene permisos de Super Admin.
          </p>
          <button
            className="btn btn-primary btn-block"
            type="button"
            style={{ height: 48, borderRadius: 12, fontWeight: 800, background: '#1e3a8a', marginBottom: 10 }}
            onClick={() => void logout()}
          >
            Cerrar sesión e ingresar como Super Admin
          </button>
          <a href="/seleccionar-rol" className="btn btn-secondary btn-block" style={{ height: 44, borderRadius: 12, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
            Volver a mi panel
          </a>
        </div>
      </main>
    )
  }
  return <>{children}</>
}

function ProtectedRoutesNoShell({ children }: { children: ReactNode }) {
  const { currentUser, activeVenue, loading } = useApp()
  if (loading) return <main className="role-screen"><div className="role-main"><div className="role-card">Cargando QR Pass Line…</div></div></main>
  if (!currentUser) return <Navigate to="/ingresar" replace />
  if (currentUser.role === 'pendiente' || !currentUser.role) {
    return <PendingApprovalScreen />
  }
  const isMaster = isMasterAdminEmail(currentUser.email) || currentUser.role === 'admin' || Boolean(currentUser.roles?.includes('admin'))
  if (!isMaster && activeVenue && !isVenueEnabled(activeVenue)) {
    return <VenueSuspendedScreen />
  }
  return <>{children}</>
}

function RoleGate({ children }: { children?: ReactNode }) {
  const { currentUser, loading } = useApp()
  if (loading) return <main className="role-screen"><div className="role-main"><div className="role-card">Cargando QR Pass Line…</div></div></main>
  if (!currentUser) return <Navigate to="/ingresar" replace />
  if (currentUser.role === 'pendiente' || !currentUser.role) {
    return <PendingApprovalScreen />
  }
  return children ?? <RoleSelectionPage />
}

function ManagerGate({ children }: { children: ReactNode }) {
  const { currentUser, loading } = useApp()
  if (loading) return <main className="role-screen"><div className="role-main"><div className="role-card">Cargando QR Pass Line…</div></div></main>
  if (!currentUser) return <Navigate to="/ingresar" replace />
  if (currentUser.role === 'pendiente' || !currentUser.role) {
    return <PendingApprovalScreen />
  }
  const userRoles = currentUser.roles && currentUser.roles.length ? currentUser.roles : [currentUser.role]
  const isManager = userRoles.includes('organizador') || userRoles.includes('admin')
  if (!isManager) {
    return <Navigate to="/seleccionar-rol" replace />
  }
  return <>{children}</>
}

function HomeRedirect() {
  const { currentUser, loading } = useApp()
  if (loading) return <main className="role-screen"><div className="role-main"><div className="role-card">Cargando QR Pass Line…</div></div></main>
  if (!currentUser) return <Navigate to="/ingresar" replace />
  if (currentUser.role === 'admin') return <Navigate to="/admin" replace />
  return <Navigate to="/seleccionar-rol" replace />
}

function VenueRedirectScreen({ venueName, targetUrl }: { venueName: string; targetUrl: string }) {
  const [secondsLeft, setSecondsLeft] = useState(4)

  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((prev) => (prev > 1 ? prev - 1 : 0))
    }, 1000)
    const timer = setTimeout(() => {
      window.location.replace(targetUrl)
    }, 4000)
    return () => {
      clearInterval(interval)
      clearTimeout(timer)
    }
  }, [targetUrl])

  return (
    <main className="role-screen" style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#f8fafc', padding: 16 }}>
      <div className="role-card" style={{ maxWidth: 440, width: '100%', padding: '32px 24px', textAlign: 'center', background: '#fff', borderRadius: 24, boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#eff6ff', border: '2px solid #bfdbfe', display: 'grid', placeItems: 'center', fontSize: 30, margin: '0 auto 16px' }}>
          🚀
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 900, color: '#0f172a', margin: '0 0 10px' }}>
          Actualizamos el panel de {venueName}
        </h2>
        <p style={{ fontSize: 14, color: '#475569', margin: '0 0 14px', lineHeight: 1.5 }}>
          Te estamos llevando automáticamente a la nueva dirección exclusiva de <strong>{venueName}</strong>.
        </p>
        <div style={{ background: '#fffbeb', border: '1.5px solid #fcd34d', borderRadius: 14, padding: '14px 16px', margin: '0 0 20px', textAlign: 'left' }}>
          <p style={{ fontSize: 14, fontWeight: 800, color: '#92400e', margin: 0, lineHeight: 1.45 }}>
            Importante: solo por esta única vez, vas a tener que volver a ingresar tu mismo correo y contraseña.
          </p>
        </div>
        <a
          href={targetUrl}
          className="btn btn-primary btn-block"
          style={{ height: 48, borderRadius: 12, fontWeight: 800, background: '#1e3a8a', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', color: '#fff', width: '100%' }}
        >
          Ir ahora a mi nuevo panel →
        </a>
        <p style={{ fontSize: 12, color: '#64748b', marginTop: 12 }}>
          Redirigiendo automáticamente en {secondsLeft}s…
        </p>
      </div>
    </main>
  )
}

function VenueRedirectGuard({ children }: { children: ReactNode }) {
  const { currentUser, activeVenue } = useApp()

  if (
    typeof window !== 'undefined' &&
    (window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/ingresar'))
  ) {
    return <>{children}</>
  }

  if (currentUser && activeVenue?.redirectUrl) {
    const isMaster =
      isMasterAdminEmail(currentUser.email) ||
      currentUser.role === 'admin' ||
      Boolean(currentUser.roles?.includes('admin'))

    if (!isMaster) {
      const rawTarget = activeVenue.redirectUrl.trim()
      try {
        const targetOrigin = new URL(rawTarget).origin
        if (typeof window !== 'undefined' && targetOrigin !== window.location.origin) {
          return <VenueRedirectScreen venueName={activeVenue.name || 'tu local'} targetUrl={rawTarget} />
        }
      } catch {
        // Ignorar URL inválida
      }
    }
  }

  return <>{children}</>
}

export default function App() {
  return (
    <BrowserRouter>
      <VenueRedirectGuard>
        <ForceChangePasswordModal />
        <SectionTutorial />
        <Suspense fallback={<main className="role-screen"><div className="role-main"><div className="role-card">Cargando...</div></div></main>}>
          <Routes>
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/ingresar" element={<AuthPage />} />
          <Route path="/seleccionar-rol" element={<RoleGate />} />
          <Route path="/admin" element={<AdminGate><AdminDashboardPage /></AdminGate>} />
          <Route path="/encargado" element={<ManagerGate><ManagerPage /></ManagerGate>} />
          <Route path="/encargado/configuracion" element={<ManagerGate><EstablishmentSettingsPage /></ManagerGate>} />
          <Route path="/vendedor" element={<RoleGate><SellerEmitPage /></RoleGate>} />
          <Route path="/puerta" element={<RoleGate><GatePage /></RoleGate>} />
          <Route path="/vendedores" element={<ManagerGate><SellersPage /></ManagerGate>} />
          <Route path="/vendedores/:sellerId/limitaciones" element={<ManagerGate><SellerLimitationsPage /></ManagerGate>} />
          <Route path="/vendedores/:sellerId/limitaciones/nueva" element={<ManagerGate><NewSellerLimitationPage /></ManagerGate>} />
          <Route path="/vendedores/:sellerId/limitaciones/:limitId/editar" element={<ManagerGate><EditSellerLimitationPage /></ManagerGate>} />
          <Route path="/canjeadores" element={<ManagerGate><RedeemersPage /></ManagerGate>} />
          <Route path="/canjeadores/:redeemerId/limitaciones/nueva" element={<ManagerGate><NewSellerLimitationPage /></ManagerGate>} />
          <Route path="/canjeadores/:redeemerId/limitaciones" element={<ManagerGate><SellerLimitationsPage /></ManagerGate>} />
          <Route path="/canjeadores/:redeemerId/limitaciones/:limitId/editar" element={<ManagerGate><EditSellerLimitationPage /></ManagerGate>} />
          <Route path="/accesos" element={<ManagerGate><AccessTypesPage /></ManagerGate>} />
          <Route path="/qr" element={<ManagerGate><QrTypesPage /></ManagerGate>} />
          <Route path="/qr/nuevo" element={<ManagerGate><NewQrPage /></ManagerGate>} />
          <Route path="/qr/informacion" element={<ManagerGate><QrInfoPage /></ManagerGate>} />
          <Route path="/qr/grupos" element={<ManagerGate><QrGroupsPage /></ManagerGate>} />
          <Route path="/qr/inactivos" element={<ManagerGate><InactiveQrPage /></ManagerGate>} />
          <Route path="/supervisores" element={<ManagerGate><StaffRolePage role="supervisor" title="Supervisores" /></ManagerGate>} />
          <Route path="/validadores" element={<Navigate to="/canjeadores" replace />} />
          <Route path="/informes" element={<ManagerGate><InformesPage /></ManagerGate>} />
          <Route path="/informeventa" element={<ManagerGate><InformeVentasPage /></ManagerGate>} />
          <Route path="/informelec" element={<InformeLecPage />} />
          <Route path="/informecanjeo" element={<ManagerGate><InformeCanjeoPage /></ManagerGate>} />
          <Route path="/fechas" element={<ManagerGate><EventsPage /></ManagerGate>} />
          <Route path="/fechas/nueva" element={<ManagerGate><NewEventPage /></ManagerGate>} />
          <Route path="/fechas/:eventId" element={<ManagerGate><EventDetailPage /></ManagerGate>} />
          <Route path="/links-publicos" element={<ManagerGate><PublicLinksPage /></ManagerGate>} />
          <Route path="/publiclink" element={<ManagerGate><PublicLinksPage /></ManagerGate>} />
          <Route path="/baneos" element={<ManagerGate><BansPage /></ManagerGate>} />
          <Route path="/informebaneos" element={<ManagerGate><BansPage /></ManagerGate>} />

          {/* Rutas Públicas de Invitación y Autogestión de Pases QR */}
          <Route path="/invitacion" element={<PublicInvitationPage />} />
          <Route path="/invitacion/:eventId" element={<PublicInvitationPage />} />
          {/* La pantalla principal del Organizador (HomePage) ahora va por fuera del Shell para verse a pantalla completa */}
          <Route path="/resumen" element={<ProtectedRoutesNoShell><HomePage /></ProtectedRoutesNoShell>} />

          <Route element={<ProtectedRoutes />}>
            <Route path="/equipo" element={<TeamPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </VenueRedirectGuard>
    </BrowserRouter>
  )
}
