import type { ClubEvent, Limitation, Ticket } from '../types'

export const SPANISH_DAY_NAMES = [
  'domingo',
  'lunes',
  'martes',
  'miércoles',
  'jueves',
  'viernes',
  'sábado',
]

export function getTodayDateString(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Retorna la fecha operativa actual en formato YYYY-MM-DD.
 * Regla de corte nocturno:
 * Si la hora actual es antes de las 06:00 AM (00:00:00 a 05:59:59),
 * la jornada operativa pertenece a la noche anterior (día - 1).
 * Aplica para cualquier día de la semana:
 * - Domingo 03:00 AM pertenece a la noche del Sábado.
 * - Lunes 04:30 AM pertenece a la noche del Domingo.
 * - Sábado 02:00 AM pertenece a la noche del Viernes.
 */
export function getOperationalDateString(now: Date = new Date()): string {
  const d = new Date(now)
  if (d.getHours() < 6) {
    d.setDate(d.getDate() - 1)
  }
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseDate(dateStr: string): Date {
  if (!dateStr) return new Date()
  const clean = String(dateStr).trim().split(/[T\s]/)[0]
  const parts = clean.split(/[-/]/).map(Number)
  if (parts.length >= 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    // Si viene como YYYY-MM-DD o YYYY/MM/DD
    if (parts[0] > 1000) {
      return new Date(parts[0], parts[1] - 1, parts[2])
    }
    // Si viene como DD-MM-YYYY o DD/MM/YYYY
    return new Date(parts[2], parts[1] - 1, parts[0])
  }
  const fallback = new Date(dateStr)
  return isNaN(fallback.getTime()) ? new Date() : fallback
}

export function parseDMY(dmyStr: string): Date {
  if (!dmyStr) return new Date()
  const clean = String(dmyStr).trim().split(/[T\s]/)[0]
  const parts = clean.split(/[-/]/).map(Number)
  if (parts.length >= 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    // If format is YYYY-MM-DD
    if (parts[0] > 1000) {
      return new Date(parts[0], parts[1] - 1, parts[2])
    }
    // Format is DD-MM-YYYY or DD/MM/YYYY
    return new Date(parts[2], parts[1] - 1, parts[0])
  }
  const fallback = new Date(dmyStr)
  return isNaN(fallback.getTime()) ? new Date() : fallback
}

export function formatDateLabel(dateStr: string): string {
  const d = parseDate(dateStr)
  const weekdays = ['dom', 'lun', 'mar', 'mie', 'jue', 'vie', 'sab']
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic']
  const w = weekdays[d.getDay()]
  const dayNum = d.getDate()
  const m = months[d.getMonth()]
  return `${w}, ${dayNum} ${m}`
}

export function formatDateDmy(dateStr: string): string {
  const d = parseDate(dateStr)
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}-${month}-${year}`
}

export function isSaturday(dateStr: string): boolean {
  const d = parseDate(dateStr)
  return d.getDay() === 6
}

export function getWeeklyDateRange(dateStr: string): { startStr: string; endStr: string; label: string } {
  const target = parseDate(dateStr)
  const dayOfWeek = target.getDay() // 0 = Sun, 6 = Sat

  // Calculate Sunday of the current week (or Monday depending on cycle)
  const sunday = new Date(target)
  sunday.setDate(target.getDate() - dayOfWeek)

  const saturday = new Date(sunday)
  saturday.setDate(sunday.getDate() + 6)

  const toIso = (d: Date) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  const startStr = toIso(sunday)
  const endStr = toIso(saturday)
  const label = `${formatDateDmy(startStr)} - ${formatDateDmy(endStr)}`

  return { startStr, endStr, label }
}

export const DAY_CODE_TO_INDEX: Record<string, number> = {
  D: 0,
  DOM: 0,
  DOMINGO: 0,
  L: 1,
  LUN: 1,
  LUNES: 1,
  M: 2,
  MAR: 2,
  MARTES: 2,
  X: 3,
  MIE: 3,
  MIERCOLES: 3,
  MIÉRCOLES: 3,
  J: 4,
  JUE: 4,
  JUEVES: 4,
  V: 5,
  VIE: 5,
  VIERNES: 5,
  S: 6,
  SAB: 6,
  SABADO: 6,
  SÁBADO: 6,
}

/**
 * Selecciona el evento activo más relevante para la jornada actual:
 * 1) Evento activo cuya fecha coincide con la noche operativa actual.
 * 2) Próximo evento activo futuro más cercano.
 * 3) Evento activo pasado más reciente (fallback).
 */
export function pickClosestActiveEvent(events: ClubEvent[], now: Date = new Date()): ClubEvent | undefined {
  if (!events || events.length === 0) return undefined
  const activeEvents = events.filter((e) => e.status === 'activo')
  const pool = activeEvents.length > 0 ? activeEvents : events
  if (pool.length === 1) return pool[0]

  const opToday = getOperationalDateString(now)
  const exactToday = pool.find((e) => e.date && String(e.date).split('T')[0].trim() === opToday)
  if (exactToday) return exactToday

  const todayMs = parseDate(opToday).getTime()
  const withTime = pool.map((e) => ({
    ev: e,
    time: e.date ? parseDate(e.date).getTime() : Number.MAX_SAFE_INTEGER,
  }))

  const upcoming = withTime
    .filter((item) => !isNaN(item.time) && item.time >= todayMs)
    .sort((a, b) => a.time - b.time)
  if (upcoming.length > 0) return upcoming[0].ev

  const past = withTime
    .filter((item) => !isNaN(item.time) && item.time < todayMs)
    .sort((a, b) => b.time - a.time)
  if (past.length > 0) return past[0].ev

  return pool[0]
}

export function getCouponBaseDate(event?: ClubEvent, coupon?: any, referenceDate: Date = new Date()): Date {
  // 0. Si el cupón/limitación tiene un período explícito (ej: "19/12/2026 - 19/12/2026" o rango semanal)
  if (coupon?.period && coupon.period !== 'Ilimitado' && String(coupon.period).includes('-')) {
    const parts = String(coupon.period).split('-').map((s: string) => s.trim())
    const start = parts[0] ? parseDate(parts[0]) : null
    const end = parts[1] ? parseDate(parts[1]) : start
    if (start && !isNaN(start.getTime()) && end && !isNaN(end.getTime())) {
      const startDay = new Date(start.getFullYear(), start.getMonth(), start.getDate())
      const endDay = new Date(end.getFullYear(), end.getMonth(), end.getDate())

      // Período de un solo día exacto (ej: 19/12/2026 - 19/12/2026)
      if (startDay.getTime() === endDay.getTime()) {
        return startDay
      }

      // Si tiene días específicos dentro de ese período, buscar el más cercano desde hoy operativo
      const rawDays: string[] = Array.isArray(coupon?.days) ? coupon.days : []
      const cleanPeriodDays = rawDays
        .map((d) => DAY_CODE_TO_INDEX[String(d).trim().toUpperCase()])
        .filter((d): d is number => typeof d === 'number' && !isNaN(d))

      if (cleanPeriodDays.length > 0 && cleanPeriodDays.length < 7) {
        const opNow = parseDate(getOperationalDateString(referenceDate))
        const searchStart = opNow.getTime() > startDay.getTime() && opNow.getTime() <= endDay.getTime()
          ? opNow
          : startDay
        const cursor = new Date(searchStart)
        let guard = 0
        while (cursor.getTime() <= endDay.getTime() && guard < 60) {
          if (cleanPeriodDays.includes(cursor.getDay())) {
            return new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate())
          }
          cursor.setDate(cursor.getDate() + 1)
          guard++
        }
      }
    }
  }

  // 1. Si el evento tiene una fecha definida y válida
  if (event?.date) {
    const parsed = parseDate(event.date)
    if (!isNaN(parsed.getTime())) {
      const rawDays: string[] = Array.isArray(coupon?.days) ? coupon.days : []
      if (rawDays.length === 0 || rawDays.length === 7) {
        return parsed
      }
      const eventDayIndex = parsed.getDay()
      const matchesEventDay = rawDays.some(
        (d) => DAY_CODE_TO_INDEX[String(d).trim().toUpperCase()] === eventDayIndex
      )
      if (matchesEventDay) {
        return parsed
      }
    }
  }

  // 2. Si el cupón especifica días de vigencia propios (ej: ['S'] para Sábado, ['V'] para Viernes)
  const days: string[] = Array.isArray(coupon?.days) ? coupon.days : []
  const cleanDays = days
    .map((d) => DAY_CODE_TO_INDEX[String(d).trim().toUpperCase()])
    .filter((d): d is number => typeof d === 'number' && !isNaN(d))

  if (cleanDays.length > 0 && cleanDays.length < 7) {
    const currentDay = referenceDate.getDay() // 0 = Sun, 6 = Sat
    const currentHour = referenceDate.getHours()

    // Manejo de madrugada en eventos nocturnos (00:00 a 06:00 hs):
    // La jornada operativa comenzó la noche anterior.
    // Ej: Domingo a las 03:00 hs corresponde a la noche de Sábado.
    if (currentHour < 6) {
      const prevDay = (currentDay - 1 + 7) % 7
      if (cleanDays.includes(prevDay)) {
        const prevTarget = new Date(referenceDate)
        prevTarget.setDate(referenceDate.getDate() - 1)
        return new Date(prevTarget.getFullYear(), prevTarget.getMonth(), prevTarget.getDate())
      }
    }

    // Si hoy coincide exactamente con el día de validez del cupón
    if (cleanDays.includes(currentDay)) {
      return new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
    }

    // Buscar el próximo día objetivo dentro de la semana
    let minDiff = 7
    for (const targetDay of cleanDays) {
      let diff = (targetDay - currentDay + 7) % 7
      if (diff === 0) diff = 7
      if (diff < minDiff) {
        minDiff = diff
      }
    }

    const target = new Date(referenceDate)
    target.setDate(referenceDate.getDate() + minDiff)
    return new Date(target.getFullYear(), target.getMonth(), target.getDate())
  }

  // 3. Si hay fecha de evento general
  if (event?.date) {
    const parsed = parseDate(event.date)
    if (!isNaN(parsed.getTime())) return parsed
  }

  return new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate())
}

export function getCouponEndDate(baseDate: Date, durationStr: string, fromStr: string): Date {
  const rawDuration = String(durationStr || '02:00').trim()
  const durMatch = rawDuration.match(/(\d{1,2}):(\d{2})/)
  const durH = durMatch ? Number(durMatch[1]) : 2
  const durM = durMatch ? Number(durMatch[2]) : 0

  const rawFrom = String(fromStr || '23:59').trim()
  const fromMatch = rawFrom.match(/(\d{1,2}):(\d{2})/)
  const fromH = fromMatch ? Number(fromMatch[1]) : 23
  const fromM = fromMatch ? Number(fromMatch[2]) : 59

  const isDurationNextDay =
    rawDuration.toLowerCase().includes('siguiente') ||
    durH < fromH ||
    (durH === fromH && durM < fromM) ||
    (fromH >= 18 && durH <= 14) ||
    (durH <= 12)

  return new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + (isDurationNextDay ? 1 : 0),
    durH,
    durM,
    59,
    999
  )
}

export function formatCouponSchedule(event?: ClubEvent, coupon?: any): string {
  if (!coupon) return 'Válido para el evento'

  const mode = coupon.scheduleMode || 'full'
  if (mode === 'hidden') {
    return 'Sin restricción horaria'
  }

  // Si tiene horarios diferenciados por género (Doble Horario: Caballeros y Damas)
  if (coupon.hasGenderSchedules) {
    const rawMen = String(coupon.menDuration || '01:30').trim()
    const menMatch = rawMen.match(/(\d{1,2}:\d{2})/)
    const cleanMen = menMatch ? menMatch[1] : '01:30'

    const rawWomen = String(coupon.womenDuration || '02:00').trim()
    const womenMatch = rawWomen.match(/(\d{1,2}:\d{2})/)
    const cleanWomen = womenMatch ? womenMatch[1] : '02:00'

    return `Caballeros hasta ${cleanMen} hs · Damas hasta ${cleanWomen} hs`
  }

  // 1. Obtener fecha base del cupón/evento (según sus días configurados)
  const baseDate = getCouponBaseDate(event, coupon)

  // 2. Extraer y limpiar horario de inicio ("from")
  const rawFrom = String(coupon.from || event?.doorsOpen || '23:59').trim()
  const fromMatch = rawFrom.match(/(\d{1,2}:\d{2})/)
  const cleanFrom = fromMatch ? fromMatch[1] : '23:59'
  const isFromNextDay = rawFrom.toLowerCase().includes('siguiente')

  const startDate = isFromNextDay ? new Date(baseDate.getTime() + 86400000) : new Date(baseDate)
  const startDay = String(startDate.getDate()).padStart(2, '0')
  const startMonth = String(startDate.getMonth() + 1).padStart(2, '0')
  const startDateStr = `${startDay}/${startMonth}`

  // 3. Extraer y limpiar horario de fin ("duration")
  const rawDuration = String(coupon.duration || '02:00').trim()
  const durMatch = rawDuration.match(/(\d{1,2}:\d{2})/)
  const cleanDuration = durMatch ? durMatch[1] : '02:00'

  if (mode === 'end') {
    return `Válido hasta las ${cleanDuration} hs`
  }

  // 4. Calcular si el horario de fin pasa al día siguiente
  const [fromH, fromM] = cleanFrom.split(':').map(Number)
  const [durH, durM] = cleanDuration.split(':').map(Number)

  const isDurationNextDay =
    rawDuration.toLowerCase().includes('siguiente') ||
    durH < fromH ||
    (durH === fromH && durM < fromM) ||
    (fromH >= 18 && durH <= 12)

  const endDate = isDurationNextDay ? new Date(startDate.getTime() + 86400000) : new Date(startDate)
  const endDay = String(endDate.getDate()).padStart(2, '0')
  const endMonth = String(endDate.getMonth() + 1).padStart(2, '0')
  const endDateStr = `${endDay}/${endMonth}`

  // Formato requerido: "Del 03/10 23:59 al 04/10 02:00"
  return `Del ${startDateStr} ${cleanFrom} al ${endDateStr} ${cleanDuration}`
}

/**
 * Retorna una línea limpia y elegante con los horarios del cupón para mostrar
 * directamente debajo de su nombre en el afiche/pase digital:
 * Ejemplos:
 * - "Entrada: 23:59 hs · Límite: 02:00 hs"
 * - "Caballeros hasta 01:30 hs · Damas hasta 02:00 hs" (solo si está expresamente habilitado)
 * - "Límite: 02:00 hs" (si el modo es sólo hora límite)
 * - "Sin restricción horaria" (si el horario está oculto)
 */
export function formatCouponTimeBadge(coupon?: any): string {
  if (!coupon) return ''
  if (coupon.scheduleMode === 'hidden') return 'Sin restricción horaria'

  // Doble horario diferenciado por género ÚNICAMENTE si está expresamente activado en el cupón
  if (coupon.hasGenderSchedules === true) {
    const rawMen = String(coupon.menDuration || '01:30').trim()
    const menMatch = rawMen.match(/(\d{1,2}:\d{2})/)
    const cleanMen = menMatch ? menMatch[1] : '01:30'

    const rawWomen = String(coupon.womenDuration || '02:00').trim()
    const womenMatch = rawWomen.match(/(\d{1,2}:\d{2})/)
    const cleanWomen = womenMatch ? womenMatch[1] : '02:00'

    return `Caballeros hasta ${cleanMen} hs · Damas hasta ${cleanWomen} hs`
  }

  // Horario explícito (from y/o duration) del cupón específico
  if (coupon.from || coupon.duration) {
    const rawFrom = String(coupon.from || '23:59').trim()
    const fromMatch = rawFrom.match(/(\d{1,2}:\d{2})/)
    const cleanFrom = fromMatch ? fromMatch[1] : '23:59'

    const rawDuration = String(coupon.duration || '02:00').trim()
    const durMatch = rawDuration.match(/(\d{1,2}:\d{2})/)
    const cleanDuration = durMatch ? durMatch[1] : '02:00'

    if (coupon.scheduleMode === 'end') {
      return `Límite: ${cleanDuration} hs`
    }
    return `Entrada: ${cleanFrom} hs · Límite: ${cleanDuration} hs`
  }

  // Si proviene de un ticket con schedule preformateado (ej: "Del 21/11 23:59 al 22/11 01:00")
  if (coupon.schedule && typeof coupon.schedule === 'string') {
    const sch = coupon.schedule.trim()
    if (sch.includes('Caballeros') || sch.includes('Damas')) {
      return sch
    }
    const delAlMatch = sch.match(/(\d{1,2}:\d{2}).*?al.*?\s+(\d{1,2}:\d{2})/)
    if (delAlMatch) {
      return `Entrada: ${delAlMatch[1]} hs · Límite: ${delAlMatch[2]} hs`
    }
    const hastaMatch = sch.match(/hasta\s+(?:las\s+)?(\d{1,2}:\d{2})/i)
    if (hastaMatch) {
      return `Entrada: 23:59 hs · Límite: ${hastaMatch[1]} hs`
    }
    if (sch.length > 0 && sch !== 'Válido para el evento') {
      return sch
    }
  }

  return 'Entrada: 23:59 hs · Límite: 02:00 hs'
}

export type ScheduleValidityResult =
  | {
    ok: true
    isMixed?: boolean
    menLimitTime?: string
    womenLimitTime?: string
  }
  | {
    ok: false
    reason: 'expired_schedule' | 'partial_schedule_expired'
    message: string
    limitTime: string
    isMixed?: boolean
    menExpired?: boolean
    womenExpired?: boolean
    menLimitTime?: string
    womenLimitTime?: string
  }

export function checkCouponScheduleValidity(
  event?: ClubEvent,
  coupon?: any,
  now: Date = new Date()
): ScheduleValidityResult {
  if (!coupon) return { ok: true }

  const mode = coupon.scheduleMode || 'full'
  if (mode === 'hidden') {
    return { ok: true }
  }

  const baseDate = getCouponBaseDate(event, coupon, now)
  const fromStr = String(coupon.from || event?.doorsOpen || '23:59')
  const scannedTimeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  // Caso: Cupón Mixto con doble horario (Caballeros y Damas)
  if (coupon.hasGenderSchedules) {
    const rawMen = String(coupon.menDuration || '01:30').trim()
    const menMatch = rawMen.match(/(\d{1,2}):(\d{2})/)
    const menH = menMatch ? Number(menMatch[1]) : 1
    const menM = menMatch ? Number(menMatch[2]) : 30
    const menLimitTime = `${String(menH).padStart(2, '0')}:${String(menM).padStart(2, '0')}`

    const rawWomen = String(coupon.womenDuration || '02:00').trim()
    const womenMatch = rawWomen.match(/(\d{1,2}):(\d{2})/)
    const womenH = womenMatch ? Number(womenMatch[1]) : 2
    const womenM = womenMatch ? Number(womenMatch[2]) : 0
    const womenLimitTime = `${String(womenH).padStart(2, '0')}:${String(womenM).padStart(2, '0')}`

    const endMenDate = getCouponEndDate(baseDate, rawMen, fromStr)
    const endWomenDate = getCouponEndDate(baseDate, rawWomen, fromStr)

    const menExpired = now.getTime() > endMenDate.getTime()
    const womenExpired = now.getTime() > endWomenDate.getTime()

    // 1. Ambos vencidos
    if (menExpired && womenExpired) {
      return {
        ok: false,
        reason: 'expired_schedule',
        message: `Los horarios para este cupón vencieron (Caballeros ${menLimitTime} hs y Damas ${womenLimitTime} hs).`,
        limitTime: `${menLimitTime} / ${womenLimitTime}`,
        isMixed: true,
        menExpired: true,
        womenExpired: true,
        menLimitTime,
        womenLimitTime,
      }
    }

    // 2. Venció Caballeros pero Damas sigue vigente
    if (menExpired && !womenExpired) {
      return {
        ok: false,
        reason: 'partial_schedule_expired',
        message: `Horario de Caballeros VENCIDO a las ${menLimitTime} hs. Horario de Damas VIGENTE hasta las ${womenLimitTime} hs (escaneado a las ${scannedTimeStr} hs).`,
        limitTime: `${menLimitTime} / ${womenLimitTime}`,
        isMixed: true,
        menExpired: true,
        womenExpired: false,
        menLimitTime,
        womenLimitTime,
      }
    }

    // 3. Venció Damas pero Caballeros sigue vigente
    if (!menExpired && womenExpired) {
      return {
        ok: false,
        reason: 'partial_schedule_expired',
        message: `Horario de Damas VENCIDO a las ${womenLimitTime} hs. Horario de Caballeros VIGENTE hasta las ${menLimitTime} hs (escaneado a las ${scannedTimeStr} hs).`,
        limitTime: `${menLimitTime} / ${womenLimitTime}`,
        isMixed: true,
        menExpired: false,
        womenExpired: true,
        menLimitTime,
        womenLimitTime,
      }
    }

    // 4. Ambos vigentes
    return {
      ok: true,
      isMixed: true,
      menLimitTime,
      womenLimitTime,
    }
  }

  // Caso normal (horario único general)
  const endDate = getCouponEndDate(baseDate, coupon.duration || '02:00', fromStr)
  const rawDuration = String(coupon.duration || '02:00').trim()
  const durMatch = rawDuration.match(/(\d{1,2}):(\d{2})/)
  const durH = durMatch ? Number(durMatch[1]) : 2
  const durM = durMatch ? Number(durMatch[2]) : 0
  const limitTimeStr = `${String(durH).padStart(2, '0')}:${String(durM).padStart(2, '0')}`

  if (now.getTime() > endDate.getTime()) {
    return {
      ok: false,
      reason: 'expired_schedule',
      message: `El horario límite para este cupón venció a las ${limitTimeStr} hs (escaneado a las ${scannedTimeStr} hs).`,
      limitTime: limitTimeStr,
    }
  }

  return { ok: true }
}


export function getTicketEventDate(
  ticket: Ticket,
  events?: ClubEvent[],
  qrCatalog?: any[]
): string {
  // 1. Si el ticket ya tiene su eventDate explícito grabado
  if ((ticket as any).eventDate) {
    const d = String((ticket as any).eventDate).split('T')[0].trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d
  }

  // 2. Buscar cupón y evento asociados
  const coupon = qrCatalog && ticket.couponId ? qrCatalog.find((q: any) => q.id === ticket.couponId) : undefined
  const event = events && ticket.eventId ? events.find((e: any) => e.id === ticket.eventId) : undefined

  // Verificar si el cupón tiene días específicos asignados (ej: solo Domingo ['D'], solo Sábado ['S'])
  const couponDays: string[] = Array.isArray(coupon?.days) ? coupon.days : []
  const hasSpecificDays = couponDays.length > 0 && couponDays.length < 7

  if (hasSpecificDays) {
    // Si el evento asignado coincide con uno de los días válidos del cupón, usar la fecha de ese evento
    if (event?.date) {
      const eventD = parseDate(event.date)
      const eventDayIndex = eventD.getDay()
      const matchesEvent = couponDays.some(
        (d) => DAY_CODE_TO_INDEX[String(d).trim().toUpperCase()] === eventDayIndex
      )
      if (matchesEvent) {
        const y = eventD.getFullYear()
        const m = String(eventD.getMonth() + 1).padStart(2, '0')
        const day = String(eventD.getDate()).padStart(2, '0')
        return `${y}-${m}-${day}`
      }
    }

    // De lo contrario, calcular la fecha destino del cupón relativa a la fecha de emisión
    const refDate = ticket.issuedAt ? parseDate(ticket.issuedAt) : new Date()
    const targetDate = getCouponBaseDate(undefined, coupon, refDate)
    const y = targetDate.getFullYear()
    const m = String(targetDate.getMonth() + 1).padStart(2, '0')
    const day = String(targetDate.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  // 3. Si tiene un evento asociado, usar la fecha del evento
  if (event?.date) {
    const eventD = parseDate(event.date)
    const y = eventD.getFullYear()
    const m = String(eventD.getMonth() + 1).padStart(2, '0')
    const day = String(eventD.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  // 4. Fallback: fecha de emisión del ticket aplicando jornada nocturna (hasta 06:00 AM pertenece a la noche anterior)
  if (ticket.issuedAt) {
    const d = new Date(ticket.issuedAt)
    if (!Number.isNaN(d.getTime())) {
      if (d.getHours() < 6) {
        d.setDate(d.getDate() - 1)
      }
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      return `${y}-${m}-${day}`
    }
    const raw = String(ticket.issuedAt).split('T')[0].trim()
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
  }

  return getTodayDateString()
}

export function getTicketActivitySummary(
  tickets: Ticket[],
  selectedDate: string,
  events?: ClubEvent[],
  qrCatalog?: any[]
) {
  const targetDateStr = selectedDate.split('T')[0]

  // Filtrar los tickets cuyo día de evento/cupón corresponda a la fecha seleccionada
  const dayIssued = tickets.filter((t) => {
    const ticketDate = getTicketEventDate(t, events, qrCatalog)
    return ticketDate === targetDateStr
  })

  // Canjeados correspondientes a este evento
  const dayRedeemed = dayIssued.filter((t) => Boolean(t.redeemedAt))

  const sales = dayIssued.reduce((sum, t) => sum + (Number((t as any).price) || 0), 0)
  const issuedCount = dayIssued.reduce(
    (sum, t) => sum + (typeof t.quantity === 'number' && t.quantity > 0 ? t.quantity : 1),
    0
  )
  const redeemedCount = dayRedeemed.reduce(
    (sum, t) => sum + (typeof t.quantity === 'number' && t.quantity > 0 ? t.quantity : 1),
    0
  )
  const pendingCount = Math.max(0, issuedCount - redeemedCount)

  return {
    isWeeklySummary: false,
    issuedTickets: dayIssued,
    redeemedTickets: dayRedeemed,
    sales,
    issuedCount,
    redeemedCount,
    pendingCount,
  }
}

/**
 * Calcula la fecha y hora de corte final de una limitación teniendo en cuenta
 * la regla de jornada nocturna (el evento continúa hasta las 06:00 AM del día siguiente).
 * - Si es sábado, finaliza el domingo a las 06:00:00 AM.
 * - Si es domingo, finaliza el lunes a las 06:00:00 AM.
 * - Para cualquier día D, finaliza el día (D+1) a las 06:00:00 AM.
 */
export function getLimitationCutoffDate(
  limitation: { period?: string; days?: string[] }
): Date | null {
  if (!limitation || !limitation.period || limitation.period === 'Ilimitado') return null

  const parts = limitation.period.split('-').map((s) => s.trim())
  const start = parseDMY(parts[0])
  const end = parseDMY(parts[1] || parts[0])
  if (isNaN(end.getTime())) return null

  // Si tiene días específicos asignados (ej: ['S'] para Sábado)
  const rawDays = limitation.days || []
  const cleanDays = rawDays
    .map((d) => DAY_CODE_TO_INDEX[String(d).trim().toUpperCase()])
    .filter((d): d is number => typeof d === 'number' && !isNaN(d))

  let lastActiveDate = new Date(end)

  if (cleanDays.length > 0 && cleanDays.length < 7 && !isNaN(start.getTime())) {
    // Buscar la última fecha dentro del rango [start, end] que coincida con alguno de los días asignados
    let curr = new Date(end)
    let found = false
    while (curr.getTime() >= start.getTime()) {
      if (cleanDays.includes(curr.getDay())) {
        lastActiveDate = new Date(curr)
        found = true
        break
      }
      curr.setDate(curr.getDate() - 1)
    }
    if (!found) {
      lastActiveDate = new Date(end)
    }
  }

  // Corte final a las 06:00:00 AM de la mañana siguiente al último día activo
  return new Date(
    lastActiveDate.getFullYear(),
    lastActiveDate.getMonth(),
    lastActiveDate.getDate() + 1,
    6,
    0,
    0,
    0
  )
}

/**
 * Comprueba si una limitación ya venció/expiró.
 * Retorna true si ya pasó el horario de corte de las 06:00 AM del día posterior al evento.
 */
export function isLimitationExpired(
  limitation: { period?: string; days?: string[] },
  now: Date = new Date()
): boolean {
  const cutoff = getLimitationCutoffDate(limitation)
  if (!cutoff) return false
  return now.getTime() >= cutoff.getTime()
}

/**
 * Comprueba si una limitación corresponde/aplica a una fecha específica de evento (ej: '2026-10-24').
 */
export function isLimitationMatchingDate(
  limitation: { period?: string; days?: string[] },
  dateStr: string
): boolean {
  if (!limitation) return false
  if (limitation.period === 'Ilimitado') return true

  const targetDate = parseDate(dateStr)
  if (isNaN(targetDate.getTime())) return true

  // 1. Verificar si coincide con los días asignados
  const rawDays = limitation.days || []
  const cleanDays = rawDays
    .map((d) => DAY_CODE_TO_INDEX[String(d).trim().toUpperCase()])
    .filter((d): d is number => typeof d === 'number' && !isNaN(d))

  if (cleanDays.length > 0 && cleanDays.length < 7) {
    if (!cleanDays.includes(targetDate.getDay())) {
      return false
    }
  }

  // 2. Verificar si cae dentro del rango [start, end]
  if (limitation.period && limitation.period.includes('-')) {
    const parts = limitation.period.split('-').map((s) => s.trim())
    const start = parseDMY(parts[0])
    const end = parseDMY(parts[1] || parts[0])
    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      const startTime = new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime()
      const endTime = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime()
      const t = new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate()).getTime()
      if (t < startTime || t > endTime) {
        return false
      }
    }
  }

  return true
}

/**
 * Comprueba si un ticket emitido corresponde a una limitación determinada,
 * garantizando que tickets de semanas pasadas no descuenten cupos de la nueva semana.
 */
export function isTicketForLimitation(
  ticket: Ticket,
  limitation: { period?: string; days?: string[]; couponId?: string },
  events?: ClubEvent[],
  qrCatalog?: any[]
): boolean {
  if (limitation.couponId) {
    const hasItems = Array.isArray(ticket.items) && ticket.items.length > 0
    if (hasItems) {
      if (!ticket.items!.some((it) => it.couponId === limitation.couponId)) {
        return false
      }
    } else if (ticket.couponId && ticket.couponId !== limitation.couponId) {
      return false
    }
  }

  if (!limitation.period || limitation.period === 'Ilimitado') {
    return true
  }

  const ticketDateStr = getTicketEventDate(ticket, events, qrCatalog)
  return isLimitationMatchingDate(limitation, ticketDateStr)
}

/**
 * Calcula el cupo total asignado, la cantidad emitida y los cupos disponibles
 * restantes para una limitación de vendedor.
 */
export function getLimitationUsage(
  limitation: Limitation,
  tickets: Ticket[],
  events?: ClubEvent[],
  qrCatalog: any[] = []
): { totalQuota: number; issuedCount: number; available: number } {
  const totalQuota = Number(limitation.quantity) || 0
  const issuedCount = tickets
    .filter((t) => {
      if (t.issuedBy !== limitation.personId) return false
      if (t.items && t.items.length > 0) {
        return t.items.some((it) => it.couponId === limitation.couponId) && isTicketForLimitation(t, limitation, events, qrCatalog)
      }
      if (t.couponId !== limitation.couponId && !(qrCatalog.length === 1 && !t.couponId)) return false
      return isTicketForLimitation(t, limitation, events, qrCatalog)
    })
    .reduce((sum, t) => {
      if (t.items && t.items.length > 0) {
        const matchedQty = t.items
          .filter((it) => it.couponId === limitation.couponId)
          .reduce((s, it) => s + (Number(it.quantity) || 0), 0)
        return sum + matchedQty
      }
      return sum + (typeof t.quantity === 'number' && t.quantity > 0 ? t.quantity : 1)
    }, 0)

  const available = Math.max(0, totalQuota - issuedCount)
  return { totalQuota, issuedCount, available }
}

export type TicketCouponBreakdownItem = {
  couponId: string
  couponName: string
  quantity: number
}

/**
 * Desglosa un ticket en sus cupones reales y cantidades de personas.
 * Si el ticket fue ajustado en puerta a una cantidad menor, respeta el total real de `ticket.quantity`.
 */
export function getTicketItemsBreakdown(
  ticket: Ticket,
  qrCatalog?: any[]
): TicketCouponBreakdownItem[] {
  const totalQty = typeof ticket.quantity === 'number' && ticket.quantity > 0 ? ticket.quantity : 1

  if (Array.isArray(ticket.items) && ticket.items.length > 0) {
    const rawSum = ticket.items.reduce((s, it) => s + (typeof it.quantity === 'number' && it.quantity > 0 ? it.quantity : 0), 0)
    if (rawSum <= 0) {
      const first = ticket.items[0]
      const cat = qrCatalog?.find((q: any) => q.id === (first.couponId || ticket.couponId))
      return [{
        couponId: first.couponId || ticket.couponId || 'general',
        couponName: first.couponName || cat?.name || 'INGRESO GENERAL',
        quantity: totalQty,
      }]
    }

    if (rawSum === totalQty) {
      return ticket.items
        .filter((it) => (it.quantity || 0) > 0)
        .map((it) => {
          const cat = qrCatalog?.find((q: any) => q.id === it.couponId)
          return {
            couponId: it.couponId || 'general',
            couponName: it.couponName || cat?.name || 'INGRESO GENERAL',
            quantity: it.quantity,
          }
        })
    }

    // Si en puerta se ajustó el total (ej: de 4 a 3 personas), distribuir proporcionalmente hasta totalQty
    let remaining = totalQty
    return ticket.items
      .filter((it) => (it.quantity || 0) > 0)
      .map((it, idx, arr) => {
        const cat = qrCatalog?.find((q: any) => q.id === it.couponId)
        let q = 0
        if (idx === arr.length - 1) {
          q = Math.max(0, remaining)
        } else {
          q = Math.min(remaining, Math.round((it.quantity / rawSum) * totalQty))
          remaining -= q
        }
        return {
          couponId: it.couponId || 'general',
          couponName: it.couponName || cat?.name || 'INGRESO GENERAL',
          quantity: q,
        }
      })
      .filter((it) => it.quantity > 0)
  }

  const cat = qrCatalog?.find((q: any) => q.id === ticket.couponId)
  return [{
    couponId: ticket.couponId || 'general',
    couponName: cat?.name || 'INGRESO GENERAL',
    quantity: totalQty,
  }]
}

export type CouponAforoRow = {
  couponId: string
  couponName: string
  qrsIssued: number
  qrsRedeemed: number
  personsIssued: number
  personsRedeemed: number
}

export type SellerAforoRow = {
  sellerId: string
  sellerName: string
  sellerAvatar?: string
  qrsIssued: number
  qrsRedeemed: number
  personsIssued: number
  personsRedeemed: number
  coupons: CouponAforoRow[]
}

export type EventAforoReport = {
  targetDate: string
  totalQrsIssued: number
  totalQrsRedeemed: number
  totalPersonsIssued: number
  totalPersonsRedeemed: number
  byCoupon: CouponAforoRow[]
  bySeller: SellerAforoRow[]
}

/**
 * Calcula el aforo detallado por evento/noche (23:59 a 06:00 AM):
 * total de personas ingresadas, desglose por tipo de cupón y detalle completo por vendedor.
 */
export function getDetailedEventAforo(
  tickets: Ticket[],
  users: any[],
  qrCatalog: any[],
  events: ClubEvent[],
  targetDate: string
): EventAforoReport {
  const cleanDate = (targetDate || getTodayDateString()).split('T')[0]

  const nightTickets = tickets.filter((t) => getTicketEventDate(t, events, qrCatalog) === cleanDate)

  let totalQrsIssued = 0
  let totalQrsRedeemed = 0
  let totalPersonsIssued = 0
  let totalPersonsRedeemed = 0

  const couponMap = new Map<string, CouponAforoRow>()
  const sellerMap = new Map<string, {
    sellerId: string
    sellerName: string
    sellerAvatar?: string
    qrsIssued: number
    qrsRedeemed: number
    personsIssued: number
    personsRedeemed: number
    couponMap: Map<string, CouponAforoRow>
  }>()

  for (const t of nightTickets) {
    const isRedeemed = Boolean(t.redeemedAt)
    const totalTicketPersons = typeof t.quantity === 'number' && t.quantity > 0 ? t.quantity : 1

    totalQrsIssued += 1
    totalPersonsIssued += totalTicketPersons
    if (isRedeemed) {
      totalQrsRedeemed += 1
      totalPersonsRedeemed += totalTicketPersons
    }

    const sellerId = t.issuedBy || 'sin-vendedor'
    const sellerObj = users.find((u: any) => u.id === sellerId)
    const sellerName =
      (t as any).sellerName ||
      sellerObj?.name ||
      sellerObj?.email?.split('@')[0] ||
      'Vendedor / Link Público'
    const sellerAvatar = sellerObj?.avatar || ''

    if (!sellerMap.has(sellerId)) {
      sellerMap.set(sellerId, {
        sellerId,
        sellerName,
        sellerAvatar,
        qrsIssued: 0,
        qrsRedeemed: 0,
        personsIssued: 0,
        personsRedeemed: 0,
        couponMap: new Map(),
      })
    }
    const sEntry = sellerMap.get(sellerId)!
    sEntry.qrsIssued += 1
    sEntry.personsIssued += totalTicketPersons
    if (isRedeemed) {
      sEntry.qrsRedeemed += 1
      sEntry.personsRedeemed += totalTicketPersons
    }

    const breakdown = getTicketItemsBreakdown(t, qrCatalog)
    for (const item of breakdown) {
      // Global por tipo de cupón
      const cGlobal = couponMap.get(item.couponId) || {
        couponId: item.couponId,
        couponName: item.couponName,
        qrsIssued: 0,
        qrsRedeemed: 0,
        personsIssued: 0,
        personsRedeemed: 0,
      }
      cGlobal.qrsIssued += 1
      cGlobal.personsIssued += item.quantity
      if (isRedeemed) {
        cGlobal.qrsRedeemed += 1
        cGlobal.personsRedeemed += item.quantity
      }
      couponMap.set(item.couponId, cGlobal)

      // Por vendedor + tipo de cupón
      const cSeller = sEntry.couponMap.get(item.couponId) || {
        couponId: item.couponId,
        couponName: item.couponName,
        qrsIssued: 0,
        qrsRedeemed: 0,
        personsIssued: 0,
        personsRedeemed: 0,
      }
      cSeller.qrsIssued += 1
      cSeller.personsIssued += item.quantity
      if (isRedeemed) {
        cSeller.qrsRedeemed += 1
        cSeller.personsRedeemed += item.quantity
      }
      sEntry.couponMap.set(item.couponId, cSeller)
    }
  }

  const byCoupon = Array.from(couponMap.values()).sort(
    (a, b) => b.personsRedeemed - a.personsRedeemed || b.personsIssued - a.personsIssued
  )

  const bySeller: SellerAforoRow[] = Array.from(sellerMap.values())
    .map((s) => ({
      sellerId: s.sellerId,
      sellerName: s.sellerName,
      sellerAvatar: s.sellerAvatar,
      qrsIssued: s.qrsIssued,
      qrsRedeemed: s.qrsRedeemed,
      personsIssued: s.personsIssued,
      personsRedeemed: s.personsRedeemed,
      coupons: Array.from(s.couponMap.values()).sort(
        (a, b) => b.personsRedeemed - a.personsRedeemed || b.personsIssued - a.personsIssued
      ),
    }))
    .sort((a, b) => b.personsRedeemed - a.personsRedeemed || b.personsIssued - a.personsIssued)

  return {
    targetDate: cleanDate,
    totalQrsIssued,
    totalQrsRedeemed,
    totalPersonsIssued,
    totalPersonsRedeemed,
    byCoupon,
    bySeller,
  }
}

/**
 * Devuelve las fechas (YYYY-MM-DD) de los eventos activos en el momento actual.
 * Un evento que comienza a las 23:59 de su fecha y termina a las 06:00 del día siguiente
 * se considera activo desde las 08:00 de su fecha hasta las 08:00 del día posterior (margen de 2 hs).
 */
export function getActiveNightDates(events: ClubEvent[] = [], now: Date = new Date()): string[] {
  const formatLocalIso = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

  const activeSet = new Set<string>()

  // Noche operativa base: entre 00:00 y 07:59 pertenece a la fecha de ayer; desde las 08:00 pertenece a hoy
  const baseNight = new Date(now)
  if (baseNight.getHours() < 8) {
    baseNight.setDate(baseNight.getDate() - 1)
  }
  activeSet.add(formatLocalIso(baseNight))

  const nowMs = now.getTime()
  for (const ev of events) {
    if (!ev?.date) continue
    if (ev.status === 'cerrado') continue
    const clean = String(ev.date).split('T')[0].trim()
    if (!/^\d{4}-\d{2}-\d{2}$/.test(clean)) continue
    const [y, m, d] = clean.split('-').map(Number)
    const startMs = new Date(y, m - 1, d, 8, 0, 0, 0).getTime()
    const endMs = new Date(y, m - 1, d + 1, 8, 0, 0, 0).getTime()
    if (nowMs >= startMs && nowMs <= endMs) {
      activeSet.add(clean)
    }
  }

  return Array.from(activeSet).slice(0, 10)
}

