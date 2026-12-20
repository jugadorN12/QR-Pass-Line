import { useEffect, useState } from 'react'
import { onAuthStateChanged } from 'firebase/auth'
import {
  REMOTE_CLIENTS,
  connectRemoteClient,
  disconnectRemoteClient,
  fetchRemoteVenues,
  getRemoteClientHandles,
  updateRemoteVenue,
  type RemoteClientConfig,
} from '../lib/remoteClients'
import { isVenueEnabled, type Venue } from '../types'

export type RemoteActionContext = {
  client: RemoteClientConfig
  venue: Venue
  refresh: () => Promise<void>
}

type Props = {
  masterEmail: string
  onMessage?: (msg: string) => void
  onEditVenue?: (ctx: RemoteActionContext) => void
  onPayByDate?: (ctx: RemoteActionContext) => void
  onEditButtons?: (ctx: RemoteActionContext) => void
}

function formatDueDate(v: Venue): { label: string; isOverdue: boolean } | null {
  if (v.nextDueAtMs && v.nextDueAtMs > 0) {
    const d = new Date(v.nextDueAtMs)
    if (!Number.isNaN(d.getTime())) {
      return {
        label: d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' hs',
        isOverdue: Date.now() > v.nextDueAtMs,
      }
    }
  }
  if (v.nextDueAt && v.nextDueAt.trim() !== '') {
    const d = new Date(v.nextDueAt)
    if (!Number.isNaN(d.getTime())) {
      return {
        label: d.toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + ' hs',
        isOverdue: Date.now() > d.getTime(),
      }
    }
  }
  return null
}

function RemoteClientCard({
  client,
  masterEmail,
  onMessage,
  onEditVenue,
  onPayByDate,
  onEditButtons,
}: {
  client: RemoteClientConfig
  masterEmail: string
  onMessage?: (msg: string) => void
  onEditVenue?: (ctx: RemoteActionContext) => void
  onPayByDate?: (ctx: RemoteActionContext) => void
  onEditButtons?: (ctx: RemoteActionContext) => void
}) {
  const [connectedEmail, setConnectedEmail] = useState<string | null>(null)
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [password, setPassword] = useState('')
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState('')
  const [savingId, setSavingId] = useState<string | null>(null)

  async function refreshVenues() {
    setLoading(true)
    setError('')
    try {
      const list = await fetchRemoteVenues(client)
      setVenues(list)
    } catch (err: any) {
      setError(err?.message || 'No se pudieron leer los datos del cliente.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const { auth } = getRemoteClientHandles(client)
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user?.email) {
        setConnectedEmail(user.email)
        void refreshVenues()
      } else {
        setConnectedEmail(null)
        setVenues([])
        setLoading(false)
      }
    })
    return () => unsub()
  }, [client.slug])

  async function handleConnect(e: React.FormEvent) {
    e.preventDefault()
    if (!password) return
    setConnecting(true)
    setError('')
    try {
      await connectRemoteClient(client, masterEmail, password)
      setPassword('')
    } catch (err: any) {
      setError(err?.code === 'auth/invalid-credential' ? 'Contraseña incorrecta.' : (err?.message || 'No se pudo conectar.'))
    } finally {
      setConnecting(false)
    }
  }

  async function handleToggle(v: Venue, field: 'isActive' | 'freeLocation' | 'freeEventDate' | 'freeSchedule', label: string) {
    const currentVal = field === 'isActive' ? (v.isActive ?? true) : Boolean(v[field])
    const nextVal = !currentVal
    const msg =
      field === 'isActive'
        ? (nextVal ? `¿Activar el local "${v.name}"?` : `¿DESACTIVAR (bloquear) el local "${v.name}"?`)
        : (nextVal ? `¿Liberar "${label}" en "${v.name}"?` : `¿Volver a exigir "${label}" en "${v.name}"?`)
    if (!window.confirm(msg)) return

    setSavingId(`${v.id}:${field}`)
    try {
      await updateRemoteVenue(client, v.id, { [field]: nextVal })
      setVenues((prev) => prev.map((item) => (item.id === v.id ? { ...item, [field]: nextVal } : item)))
      onMessage?.(`✅ ${client.label}: "${label}" actualizado en vivo.`)
    } catch (err: any) {
      setError(err?.message || `No se pudo actualizar ${label}.`)
    } finally {
      setSavingId(null)
    }
  }

  async function handleAdd30Days(v: Venue) {
    if (!window.confirm(`¿Registrar pago (+30 días) y activar "${v.name}" en ${client.label}?`)) return
    const now = new Date()
    const nextDue = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
    setSavingId(`${v.id}:pay`)
    try {
      const updates: Partial<Venue> = {
        isActive: true,
        isDemo: false,
        lastPaidAt: now.toISOString(),
        nextDueAt: nextDue.toISOString(),
        nextDueAtMs: nextDue.getTime(),
      }
      await updateRemoteVenue(client, v.id, updates)
      setVenues((prev) => prev.map((item) => (item.id === v.id ? { ...item, ...updates } : item)))
      onMessage?.(`💰 ${client.label}: pago (+30d) registrado correctamente.`)
    } catch (err: any) {
      setError(err?.message || 'No se pudo registrar el pago.')
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div style={{ background: '#fff', border: '1.5px solid #cbd5e1', borderRadius: 14, padding: 16, marginTop: 12 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 16, fontWeight: 900, color: '#0f172a' }}>
            🌐 {client.label} <span style={{ fontSize: 11, fontWeight: 700, color: '#0284c7', background: '#e0f2fe', padding: '2px 8px', borderRadius: 999, marginLeft: 6 }}>Proyecto independiente</span>
          </div>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            {client.firebaseConfig.projectId} · <a href={client.hostingUrl} target="_blank" rel="noopener noreferrer" style={{ color: '#2563eb' }}>{client.hostingUrl}</a>
          </div>
        </div>
        {connectedEmail && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button type="button" className="admin-btn-reset" style={{ background: '#f1f5f9', color: '#334155', fontWeight: 700 }} onClick={() => void refreshVenues()}>
              ↻ Actualizar
            </button>
            <button type="button" className="admin-btn-reset" style={{ background: '#fee2e2', color: '#991b1b', fontWeight: 700 }} onClick={() => void disconnectRemoteClient(client)}>
              Desconectar
            </button>
          </div>
        )}
      </div>

      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#991b1b', borderRadius: 8, padding: '8px 12px', fontSize: 12, marginBottom: 10 }}>
          {error}
        </div>
      )}

      {!connectedEmail ? (
        <form onSubmit={handleConnect} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', background: '#f8fafc', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: 12, color: '#334155', flex: '1 1 220px' }}>
            Conectá <strong>{masterEmail}</strong> por única vez en este dispositivo para controlar a <strong>{client.label}</strong> desde acá:
          </span>
          <input
            type="password"
            placeholder="Tu contraseña Super Admin"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: 13, minWidth: 190 }}
            required
          />
          <button type="submit" disabled={connecting} className="admin-btn-reset" style={{ background: '#1e3a8a', color: '#fff', fontWeight: 800, padding: '8px 14px' }}>
            {connecting ? 'Conectando...' : 'Conectar'}
          </button>
        </form>
      ) : loading ? (
        <div style={{ fontSize: 13, color: '#64748b', padding: 8 }}>Cargando estado de {client.label}...</div>
      ) : venues.length === 0 ? (
        <div style={{ fontSize: 13, color: '#64748b', padding: 8 }}>No se encontraron locales en {client.firebaseConfig.projectId}.</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {venues.map((v) => {
            const enabled = isVenueEnabled(v)
            const hasGeo = Boolean(v.address && v.address.trim() && v.latitude && v.longitude)
            const hasEmergency = Boolean(v.freeLocation || v.freeEventDate || v.freeSchedule)
            const due = formatDueDate(v)
            const ctx: RemoteActionContext = { client, venue: v, refresh: refreshVenues }

            return (
              <div key={v.id} style={{ border: hasEmergency ? '1.5px solid #ea580c' : '1px solid #e2e8f0', background: hasEmergency ? '#fff7ed' : '#f8fafc', borderRadius: 12, padding: 14 }}>
                <div style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                    <strong style={{ fontSize: 15, color: '#0f172a' }}>{v.name}</strong>
                    <span style={{ fontSize: 11, fontWeight: 800, color: enabled ? '#166534' : '#991b1b', background: enabled ? '#dcfce7' : '#fee2e2', padding: '2px 8px', borderRadius: 999 }}>
                      {enabled ? 'ACTIVO' : 'DESACTIVADO'}
                    </span>
                    {v.isDemo && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#6b21a8', background: '#f3e8ff', padding: '2px 8px', borderRadius: 999 }}>
                        🧪 DEMO
                      </span>
                    )}
                    {v.serviceType && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#1e3a8a', background: '#dbeafe', padding: '2px 8px', borderRadius: 999 }}>
                        📦 {v.serviceType}
                      </span>
                    )}
                    {hasEmergency && (
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#9a3412', background: '#fed7aa', padding: '2px 8px', borderRadius: 999 }}>
                        ⚠️ MODO EMERGENCIA ACTIVO
                      </span>
                    )}
                  </div>
                  {v.address && <div style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>📍 {v.address}{v.crossStreets ? ` (entre ${v.crossStreets})` : ''}</div>}
                  <div className="admin-venue-meta" style={{ marginTop: 6 }}>
                    {due && (
                      <span
                        className="admin-venue-tag"
                        style={{
                          background: due.isOverdue ? '#fee2e2' : '#fef9c3',
                          color: due.isOverdue ? '#b91c1c' : '#854d0e',
                          fontWeight: 700,
                        }}
                      >
                        {due.isOverdue ? '⚠️ Venció: ' : '💳 Vence: '}{due.label}
                      </span>
                    )}
                    {hasGeo && !v.freeLocation ? (
                      <span className="admin-venue-tag" style={{ background: '#f0fdf4', color: '#166534' }}>
                        🎯 Radio: {v.radius || 50}m · 🌐 GPS Activo
                      </span>
                    ) : (
                      <span className="admin-venue-tag" style={{ background: '#ffedd5', color: '#9a3412' }}>
                        🔓 Canje libre (sin límite de zona)
                      </span>
                    )}
                  </div>
                </div>

                <div className="admin-user-card-actions" style={{ flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    disabled={savingId === `${v.id}:isActive`}
                    className="admin-btn-reset"
                    style={{ background: (v.isActive ?? true) ? '#dc2626' : '#16a34a', color: '#fff', fontWeight: 800 }}
                    onClick={() => void handleToggle(v, 'isActive', 'Estado del local')}
                  >
                    {(v.isActive ?? true) ? '⏸️ Desactivar' : '▶️ Activar'}
                  </button>
                  <button
                    type="button"
                    className="admin-btn-reset"
                    style={{ background: '#f59e0b', color: '#fff', fontWeight: 700 }}
                    onClick={() => onEditVenue?.(ctx)}
                  >
                    ✏️ Editar Local / Dirección / Plan
                  </button>
                  <button
                    type="button"
                    disabled={savingId === `${v.id}:pay`}
                    className="admin-btn-reset"
                    style={{ background: '#15803d', color: '#fff', fontWeight: 700 }}
                    onClick={() => void handleAdd30Days(v)}
                  >
                    💰 Pago (+30d)
                  </button>
                  <button
                    type="button"
                    className="admin-btn-reset"
                    style={{ background: '#7c3aed', color: '#fff', fontWeight: 700 }}
                    onClick={() => onPayByDate?.(ctx)}
                  >
                    📅 Paga por fecha
                  </button>
                  <a
                    href={`${client.hostingUrl}/encargado`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="admin-btn-reset"
                    style={{ background: '#1e3a8a', color: '#fff', fontWeight: 700, textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}
                  >
                    👁️ Ver Panel ↗
                  </a>
                  <button
                    type="button"
                    className="admin-btn-reset"
                    style={{ background: '#0284c7', color: '#fff', fontWeight: 700 }}
                    onClick={() => onEditButtons?.(ctx)}
                  >
                    🎛️ Botones
                  </button>
                  <button
                    type="button"
                    disabled={savingId === `${v.id}:freeLocation`}
                    className="admin-btn-reset"
                    style={{ background: v.freeLocation ? '#ea580c' : '#e2e8f0', color: v.freeLocation ? '#fff' : '#334155', fontWeight: 800 }}
                    onClick={() => void handleToggle(v, 'freeLocation', 'GPS / Dirección')}
                  >
                    {v.freeLocation ? '⚠️ GPS Libre ON' : '📍 GPS Libre'}
                  </button>
                  <button
                    type="button"
                    disabled={savingId === `${v.id}:freeEventDate`}
                    className="admin-btn-reset"
                    style={{ background: v.freeEventDate ? '#ea580c' : '#e2e8f0', color: v.freeEventDate ? '#fff' : '#334155', fontWeight: 800 }}
                    onClick={() => void handleToggle(v, 'freeEventDate', 'Fecha de Evento')}
                  >
                    {v.freeEventDate ? '⚠️ Fecha Libre ON' : '📅 Fecha Libre'}
                  </button>
                  <button
                    type="button"
                    disabled={savingId === `${v.id}:freeSchedule`}
                    className="admin-btn-reset"
                    style={{ background: v.freeSchedule ? '#ea580c' : '#e2e8f0', color: v.freeSchedule ? '#fff' : '#334155', fontWeight: 800 }}
                    onClick={() => void handleToggle(v, 'freeSchedule', 'Horarios Límite')}
                  >
                    {v.freeSchedule ? '⚠️ Horario Libre ON' : '🕐 Horario Libre'}
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export function RemoteClientsAdminSection({ masterEmail, onMessage, onEditVenue, onPayByDate, onEditButtons }: Props) {
  const currentProjectId = import.meta.env.VITE_FIREBASE_PROJECT_ID || 'qr-pass-line'
  if (currentProjectId !== 'qr-pass-line' || REMOTE_CLIENTS.length === 0) {
    return null
  }

  return (
    <section style={{ marginTop: 22, padding: 18, background: '#f0f9ff', border: '1.5px solid #bae6fd', borderRadius: 16 }}>
      <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 900, color: '#0c4a6e' }}>
        🌐 Clientes Independientes (Control Central)
      </h2>
      <p style={{ margin: '0 0 8px', fontSize: 13, color: '#0369a1' }}>
        Cada cliente tiene su propio Firebase aislado, pero los controlás todos con los mismos botones desde este único panel Super Admin.
      </p>
      {REMOTE_CLIENTS.map((client) => (
        <RemoteClientCard
          key={client.slug}
          client={client}
          masterEmail={masterEmail}
          onMessage={onMessage}
          onEditVenue={onEditVenue}
          onPayByDate={onPayByDate}
          onEditButtons={onEditButtons}
        />
      ))}
    </section>
  )
}
