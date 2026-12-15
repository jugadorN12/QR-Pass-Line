import { useState, useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useApp, isEntityForVenue } from '../context/AppContext'
import { UserAvatar } from '../components/UserAvatar'
import type { VenueVisibleButtons } from '../types'
import {
  getTodayDateString,
  formatDateLabel,
  getTicketActivitySummary,
} from '../lib/dateUtils'

type ManagerTile = {
  key: keyof VenueVisibleButtons
  label: string
  icon: string
  to: string
  external?: boolean
}

const tiles: ManagerTile[] = [
  { key: 'staff', label: 'STAFF', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" stroke-opacity="0.5"/></svg>', to: '/equipo' },
  { key: 'accesos', label: 'ACCESOS', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="14" x="2" y="5" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>', to: '/accesos' },
  { key: 'informes', label: 'INFORMES', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>', to: '/informes' },
  { key: 'fechas', label: 'FECHAS', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/><path d="M16 18h.01"/></svg>', to: '/fechas' },
  { key: 'linksPublicos', label: 'LINK PUBLICOS', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>', to: '/links-publicos' },
  { key: 'baneos', label: 'BANEOS', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>', to: '/baneos' },
  { key: 'soporte', label: 'SOPORTE', icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2z"/><circle cx="12" cy="14" r="2"/></svg>', to: 'https://api.whatsapp.com/send?phone=5491131245112&text=Hola%2C%20necesito%20soporte%20con%20QR%20Pass%20Line', external: true },
]

export function ManagerPage() {
  const { tickets, events, qrCatalog, currentUser, logout, updateName, updateUserPassword, activeVenue, venues } = useApp()
  const [staffOpen, setStaffOpen] = useState(false)
  const [accessOpen, setAccessOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const [profileDialog, setProfileDialog] = useState<'name' | 'password' | null>(null)
  const [profileValue, setProfileValue] = useState('')
  const [profileError, setProfileError] = useState('')
  const navigate = useNavigate()

  // Always initialize to the current day in real time
  const [selectedDate, setSelectedDate] = useState<string>(getTodayDateString)

  function shiftDate(days: number) {
    const parts = selectedDate.split('-').map(Number)
    const base = new Date(parts[0], parts[1] - 1, parts[2])
    base.setDate(base.getDate() + days)
    const y = base.getFullYear()
    const m = String(base.getMonth() + 1).padStart(2, '0')
    const d = String(base.getDate()).padStart(2, '0')
    setSelectedDate(`${y}-${m}-${d}`)
  }

  function resetToToday() {
    setSelectedDate(getTodayDateString())
  }

  // Actividad diaria por fecha de evento filtrada por el establecimiento activo
  const targetVenueId = activeVenue?.id || currentUser?.venueId
  const venueTickets = useMemo(() => {
    if (currentUser?.role === 'admin' && !currentUser.venueId && !targetVenueId) return tickets
    return tickets.filter(t => isEntityForVenue(t.venueId, targetVenueId, venues))
  }, [tickets, currentUser, targetVenueId, venues])

  const summary = useMemo(() => {
    return getTicketActivitySummary(venueTickets, selectedDate, events, qrCatalog)
  }, [venueTickets, selectedDate, events, qrCatalog])

  const dateLabel = formatDateLabel(selectedDate)

  // Permisos de botones del establecimiento activo (si no está definido, se muestran todos por defecto)
  const buttonsConfig: Required<VenueVisibleButtons> = useMemo(() => {
    return {
      staff: activeVenue?.visibleButtons?.staff ?? true,
      staffVendedores: activeVenue?.visibleButtons?.staffVendedores ?? true,
      staffCanjeadores: activeVenue?.visibleButtons?.staffCanjeadores ?? true,
      staffSupervisores: activeVenue?.visibleButtons?.staffSupervisores ?? true,
      accesos: activeVenue?.visibleButtons?.accesos ?? true,
      informes: activeVenue?.visibleButtons?.informes ?? true,
      informesLec: activeVenue?.visibleButtons?.informesLec ?? true,
      informesCanjeo: activeVenue?.visibleButtons?.informesCanjeo ?? true,
      informesCanjeables: activeVenue?.visibleButtons?.informesCanjeables ?? true,
      informesEscaneo: activeVenue?.visibleButtons?.informesEscaneo ?? true,
      informesAforo: activeVenue?.visibleButtons?.informesAforo ?? true,
      fechas: activeVenue?.visibleButtons?.fechas ?? true,
      linksPublicos: activeVenue?.visibleButtons?.linksPublicos ?? true,
      baneos: activeVenue?.visibleButtons?.baneos ?? true,
      soporte: activeVenue?.visibleButtons?.soporte ?? true,
    }
  }, [activeVenue?.visibleButtons])

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      if (profileDialog === 'name') await updateName(profileValue)
      if (profileDialog === 'password') await updateUserPassword(profileValue)
      setProfileDialog(null)
      setProfileValue('')
      setProfileError('')
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : 'No se pudo actualizar el perfil.')
    }
  }

  return (
    <div className="manager-screen">
      <header className="manager-header">
        <div className="manager-brand"><img src={localStorage.getItem('qr-pass-line.logo') || '/app-icon.png'} alt="Logo Nexo Software" /><strong>QR Pass Line</strong></div>
        <button className="manager-profile-trigger" type="button" onClick={() => setProfileOpen(true)} aria-label="Abrir perfil">
          <UserAvatar
            userId={currentUser?.id}
            name={currentUser?.name || ''}
            email={currentUser?.email}
            avatar={currentUser?.avatar}
            size={36}
            canEdit={false}
          />
        </button>
      </header>
      <main className="manager-page">
      <div className="manager-datebar">
        <button type="button" className="date-arrow" onClick={() => shiftDate(-1)} aria-label="Fecha anterior">‹</button>
        <button type="button" className="manager-date-pill" onClick={resetToToday} title="Clic para volver al día de hoy">
          {dateLabel}
        </button>
        <button type="button" className="date-arrow" onClick={() => shiftDate(1)} aria-label="Fecha siguiente">›</button>
      </div>
      <button type="button" className="manager-refresh" onClick={resetToToday} aria-label="Actualizar a hoy" title="Actualizar a hoy">↻</button>

      <section className="manager-heading">
        <div>
          <h1>{activeVenue?.name || currentUser?.name || 'QR Pass Line'}</h1>
          <span className="manager-heading-actions"><Link to="/encargado/configuracion" aria-label="Configurar establecimiento">⚙</Link><span>◉</span></span>
        </div>
      </section>

      {/* 4 Botones KPI Interactivos */}
      <section className="manager-kpis">
        <article
          className="manager-kpi manager-kpi-sales manager-kpi-interactive"
          onClick={() => navigate(`/informeventa?dia=${selectedDate}`)}
          role="button"
          tabIndex={0}
          title="Ver Informe de Ventas"
        >
          <span className="manager-kpi-icon">$</span>
          <div>
            <strong>${summary.sales}</strong>
            <small>VENTAS</small>
          </div>
        </article>

        <article
          className="manager-kpi manager-kpi-issued manager-kpi-interactive"
          onClick={() => navigate(`/informelec?ver=si&dia=${selectedDate}`)}
          role="button"
          tabIndex={0}
          title="Ver Limitados Emitidos Canjeados (Emitidos)"
        >
          <span className="manager-kpi-icon">▣</span>
          <div>
            <strong>{summary.issuedCount}</strong>
            <small>EMITIDOS</small>
          </div>
        </article>

        <article
          className="manager-kpi manager-kpi-redeemed manager-kpi-interactive"
          onClick={() => navigate(`/informecanjeo?dia=${selectedDate}`)}
          role="button"
          tabIndex={0}
          title="Ver Informe de Canjeo"
        >
          <span className="manager-kpi-icon">✓</span>
          <div>
            <strong>{summary.redeemedCount}</strong>
            <small>CANJEADOS</small>
          </div>
        </article>

        <article
          className="manager-kpi manager-kpi-pending manager-kpi-interactive"
          onClick={() => navigate(`/informelec?ver=no&dia=${selectedDate}`)}
          role="button"
          tabIndex={0}
          title="Ver Por Canjear"
        >
          <span className="manager-kpi-icon">⌛</span>
          <div>
            <strong>{summary.pendingCount}</strong>
            <small>POR CANJEAR</small>
          </div>
        </article>
      </section>

      <p className="manager-section-label">Accesos Principales</p>
      <section className={`manager-tiles ${staffOpen ? 'staff-is-open' : ''}`}>
        {buttonsConfig.staff && (
          staffOpen ? (
            <div className="staff-subtiles">
              {buttonsConfig.staffVendedores && (
                <Link className="staff-subtile" to="/vendedores"><span>♙</span><strong>VENDEDORES</strong></Link>
              )}
              {buttonsConfig.staffCanjeadores && (
                <Link className="staff-subtile" to="/canjeadores"><span>⌗</span><strong>CANJEADORES</strong></Link>
              )}
              {buttonsConfig.staffSupervisores && (
                <Link className="staff-subtile" to="/supervisores"><span>▣</span><strong>SUPERVISORES</strong></Link>
              )}
            </div>
          ) : (
            <button className="manager-tile manager-tile-button" type="button" onClick={() => setStaffOpen(true)}>
              <span className="manager-tile-icon" dangerouslySetInnerHTML={{ __html: tiles[0].icon }} />
              <strong>STAFF</strong>
            </button>
          )
        )}
        {buttonsConfig.accesos && (
          accessOpen ? (
            <button className="manager-tile manager-tile-button" type="button" onClick={() => navigate('/qr')}>
              <span className="manager-tile-icon" dangerouslySetInnerHTML={{ __html: tiles[1].icon }} />
              <strong>QR</strong>
            </button>
          ) : (
            <button className="manager-tile manager-tile-button" type="button" onClick={() => setAccessOpen(true)}>
              <span className="manager-tile-icon" dangerouslySetInnerHTML={{ __html: tiles[1].icon }} />
              <strong>ACCESOS</strong>
            </button>
          )
        )}
        {tiles.slice(2).filter((tile) => buttonsConfig[tile.key]).map((tile) => (
          tile.external ? (
            <a className="manager-tile" href={tile.to} target="_blank" rel="noopener noreferrer" key={tile.label}>
              <span className="manager-tile-icon" dangerouslySetInnerHTML={{ __html: tile.icon }} />
              <strong>{tile.label}</strong>
            </a>
          ) : (
            <Link className="manager-tile" to={tile.to} key={tile.label}>
              <span className="manager-tile-icon" dangerouslySetInnerHTML={{ __html: tile.icon }} />
              <strong>{tile.label}</strong>
            </Link>
          )
        ))}
      </section>
      </main>
      {profileOpen ? (
        <div className="profile-drawer-backdrop">
          <button className="profile-drawer-dismiss" type="button" aria-label="Cerrar perfil" onClick={() => setProfileOpen(false)} />
          <aside className="profile-drawer">
            <button className="profile-drawer-close" type="button" onClick={() => setProfileOpen(false)}>×</button>
            <div className="profile-card">
              <UserAvatar
                userId={currentUser?.id}
                name={currentUser?.name || ''}
                email={currentUser?.email}
                avatar={currentUser?.avatar}
                size={54}
                showBadge={true}
                canEdit={true}
              />
              <div>
                <strong>{currentUser?.name ?? 'Usuario'}</strong>
                <small>{currentUser?.email ?? ''}</small>
              </div>
            </div>
            <div className="profile-actions">
              <button type="button" onClick={() => navigate('/seleccionar-rol')}>♙<strong>Cambiar<br />rol</strong></button>
              <button type="button">▣<strong>Cupones<br />comprados</strong></button>
              <button type="button" onClick={() => window.open('https://api.whatsapp.com/send?phone=5491131245112&text=Hola%2C%20necesito%20soporte%20con%20QR%20Pass%20Line', '_blank')}>?<strong>Ayuda</strong></button>
            </div>
            <div className="profile-links">
              <button type="button" onClick={() => { setProfileDialog('name'); setProfileValue(currentUser?.name ?? ''); setProfileError('') }}>♧ &nbsp; Cambiar nombre</button>
              <button type="button" onClick={() => { setProfileDialog('password'); setProfileValue(''); setProfileError('') }}>⚿ &nbsp; Cambiar contraseña</button>
              <button className="profile-logout" type="button" onClick={async () => { await logout(); navigate('/ingresar', { replace: true }) }}>Cerrar sesión</button>
            </div>
          </aside>
        </div>
      ) : null}
      {profileDialog ? <div className="profile-dialog-backdrop"><form className="profile-dialog" onSubmit={saveProfile}><button className="profile-dialog-close" type="button" onClick={() => setProfileDialog(null)}>×</button><h2>{profileDialog === 'name' ? 'Cambiar nombre' : 'Cambiar contraseña'}</h2><label>{profileDialog === 'name' ? 'Nuevo nombre' : 'Nueva contraseña'}<input autoFocus type={profileDialog === 'password' ? 'password' : 'text'} value={profileValue} onChange={(event) => setProfileValue(event.target.value)} minLength={profileDialog === 'password' ? 6 : undefined} required /></label>{profileError ? <p className="error">{profileError}</p> : null}<button className="btn btn-primary" type="submit">Guardar</button></form></div> : null}
    </div>
  )
}
