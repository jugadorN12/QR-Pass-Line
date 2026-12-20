export type Role = 'organizador' | 'vendedor' | 'canjeador' | 'supervisor' | 'admin' | 'pendiente' | ''

export type EventStatus = 'borrador' | 'activo' | 'cerrado'

export type TicketKind = 'qr' | 'dni'

export type User = {
  id: string
  name: string
  email: string
  role: Role
  roles?: Role[]
  venueId?: string
  avatar?: string
  mustChangePassword?: boolean
  tempPassword?: string
  createdAt: string
}

export type VenueVisibleButtons = {
  staff?: boolean
  staffVendedores?: boolean
  staffCanjeadores?: boolean
  staffSupervisores?: boolean
  accesos?: boolean
  informes?: boolean
  informesLec?: boolean
  informesCanjeo?: boolean
  informesCanjeables?: boolean
  informesEscaneo?: boolean
  informesAforo?: boolean
  fechas?: boolean
  linksPublicos?: boolean
  baneos?: boolean
  soporte?: boolean
}

export const defaultVenueVisibleButtons: Required<VenueVisibleButtons> = {
  staff: true,
  staffVendedores: true,
  staffCanjeadores: true,
  staffSupervisores: true,
  accesos: true,
  informes: true,
  informesLec: true,
  informesCanjeo: true,
  informesCanjeables: true,
  informesEscaneo: true,
  informesAforo: true,
  fechas: true,
  linksPublicos: true,
  baneos: true,
  soporte: true,
}

export type VenueServiceType = 'BASICO' | 'ESTANDAR' | 'FULL' | 'MIXTO' | 'OTRO'

export type Venue = {
  id: string
  name: string
  address: string
  crossStreets?: string
  latitude: number
  longitude: number
  radius: number // en metros
  isActive?: boolean
  isDemo?: boolean
  serviceType?: VenueServiceType
  serviceNotes?: string
  monthlyFee?: number
  lastPaidAt?: string
  nextDueAt?: string
  nextDueAtMs?: number
  logo?: string
  qrBackground?: string
  minAgeMen?: string
  minAgeWomen?: string
  visibleDays?: string
  couponTemplate?: CouponTemplateConfig
  visibleButtons?: VenueVisibleButtons
  primaryColor?: string
  brandStrongColor?: string
  backgroundColor?: string
  redirectUrl?: string
  freeLocation?: boolean
  freeEventDate?: boolean
  freeSchedule?: boolean
  createdAt: string
}

export function isVenueEnabled(venue?: Venue | null): boolean {
  if (!venue) return true
  if (venue.isActive === false) return false
  if (venue.nextDueAtMs && venue.nextDueAtMs > 0) {
    return Date.now() <= venue.nextDueAtMs
  }
  if (venue.nextDueAt && venue.nextDueAt.trim() !== '') {
    const dueMs = new Date(venue.nextDueAt).getTime()
    if (!Number.isNaN(dueMs) && Date.now() > dueMs) return false
  }
  return true
}

export type ClubEvent = {
  id: string
  name: string
  venue: string
  venueId?: string
  date: string
  doorsOpen: string
  status: EventStatus
  notes: string
  createdBy: string
  createdAt: string
}

export interface TicketItem {
  couponId: string
  couponName: string
  quantity: number
  schedule?: string
  from?: string
  duration?: string
  scheduleMode?: 'full' | 'end' | 'hidden'
  hasGenderSchedules?: boolean
  menDuration?: string
  womenDuration?: string
}

export type Ticket = {
  id: string
  eventId: string
  venueId?: string
  couponId?: string
  kind: TicketKind
  code: string
  holderName: string
  dni: string
  phone?: string
  sellerName?: string
  schedule?: string
  quantity?: number
  menQuantity?: number
  womenQuantity?: number
  items?: TicketItem[]
  issuedBy: string
  issuedAt: string
  eventDate?: string
  redeemedAt: string | null
  redeemedBy: string | null
  isException?: boolean
  exceptionBy?: string | null
  exceptionAt?: string | null
  originalQuantity?: number
  adjustedBy?: string | null
  adjustedAt?: string | null
}

export type Session = {
  userId: string
}

export type QrCatalogItem = {
  id: string
  venueId?: string
  name: string
  description: string
  kind: 'viral' | 'consumible'
  from: string
  duration: string
  icon?: string
  publicAccess?: boolean
  active?: boolean
  days?: string[]
  scheduleMode?: 'full' | 'end' | 'hidden'
  schedule?: string
  backgroundImage?: string
  hasGenderSchedules?: boolean
  menDuration?: string
  womenDuration?: string
}

export type Limitation = {
  id: string
  venueId?: string
  personId: string
  couponId: string
  quantity: number
  period: string
  days?: string[]
}

export type CouponTemplateConfig = {
  qrY: number
  qrSize: number
  qrRadius: number
  tableY?: number
  brightness: number
  shadow: boolean
  bgZoom?: number
  bgPosX?: number
  bgPosY?: number
}

export const defaultCouponTemplate: CouponTemplateConfig = {
  qrY: 155,
  qrSize: 180,
  qrRadius: 24,
  brightness: 1,
  shadow: true,
  bgZoom: 100,
  bgPosX: 0,
  bgPosY: 0,
}

export type AppData = {
  users: User[]
  events: ClubEvent[]
  tickets: Ticket[]
  qrCatalog: QrCatalogItem[]
  limitations: Limitation[]
  venues: Venue[]
  couponTemplate?: CouponTemplateConfig
  session: Session | null
}
