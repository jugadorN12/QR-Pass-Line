export type TutorialStep = {
  title: string
  description: string
  selector?: string
}

export type SectionTutorialConfig = {
  key: string
  sectionTitle: string
  steps: TutorialStep[]
}

const TUTORIALS: Record<string, SectionTutorialConfig> = {
  '/seleccionar-rol': {
    key: 'role-selection',
    sectionTitle: 'Elegir tu Rol',
    steps: [
      {
        title: '¿Para qué sirve esta pantalla?',
        description: 'Acá elegís con qué perfil querés trabajar hoy según los permisos que te asignó el encargado de tu local.',
      },
      {
        title: 'Encargado / Organizador',
        description: 'Sirve para administrar el local: crear fechas, armar cupones, cargar vendedores/canjeadores, poner límites y ver los informes.',
      },
      {
        title: 'Vendedor / RR.PP y Puerta',
        description: 'Como Vendedor podés emitir pases QR para tus clientes y mandarlos por WhatsApp. Como Canjeador (Puerta) escaneás las entradas en el ingreso.',
      },
    ],
  },
  '/encargado': {
    key: 'manager-home',
    sectionTitle: 'Panel del Encargado',
    steps: [
      {
        title: 'Centro de control del local',
        description: 'Desde este panel manejás todo el funcionamiento de tu establecimiento en un solo lugar.',
        selector: '.manager-grid',
      },
      {
        title: 'Staff, Accesos y Fechas',
        description: 'En "Staff" agregás vendedores y canjeadores. En "Accesos" creás tus cupones (Free, VIP, etc.) y en "Fechas" abrís o cerrás cada noche.',
      },
      {
        title: 'Informes, Links y Configuración',
        description: 'En "Informes" ves cuántos QR se emitieron y canjearon en tiempo real. En "Links Públicos" sacás enlaces para Instagram/WhatsApp, y en "Establecimiento" editás tu logo y plantilla.',
      },
    ],
  },
  '/equipo': {
    key: 'team',
    sectionTitle: 'Equipo y Roles',
    steps: [
      {
        title: 'Administrá tu personal',
        description: 'Acá agregás a las personas de tu equipo con su nombre, correo y contraseña inicial.',
      },
      {
        title: 'Múltiples roles por persona',
        description: 'Podés tocar los botones de rol debajo de cada integrante para darle uno o varios permisos (por ejemplo, que alguien sea Vendedor y Canjeador a la vez).',
      },
    ],
  },
  '/vendedores': {
    key: 'sellers',
    sectionTitle: 'Vendedores (RR.PP)',
    steps: [
      {
        title: 'Tus RR.PP y promotores',
        description: 'Acá ves la lista de todos los vendedores habilitados en tu local y podés sumar nuevos en segundos.',
      },
      {
        title: 'Asignar Limitaciones (Cupos)',
        description: 'Tocá "Limitaciones" en cualquier vendedor para definir qué cupones puede emitir, cuántas unidades tiene disponibles y en qué horarios.',
      },
    ],
  },
  '/canjeadores': {
    key: 'redeemers',
    sectionTitle: 'Canjeadores (Puerta)',
    steps: [
      {
        title: 'Personal de puerta',
        description: 'Acá gestionás a las personas encargadas de escanear y validar los códigos QR en el ingreso.',
      },
      {
        title: 'Control de zona y seguridad',
        description: 'Si tu local tiene dirección y GPS configurado, los canjeadores solo podrán validar entradas estando en la puerta del establecimiento.',
      },
    ],
  },
  '/limitaciones': {
    key: 'limitations',
    sectionTitle: 'Limitaciones de Cupones',
    steps: [
      {
        title: '¿Qué es una limitación?',
        description: 'Es el cupo que le das a un vendedor: qué tipo de pase puede entregar, cuántas entradas tiene en total y qué días/fechas está habilitado.',
      },
      {
        title: 'Actualización en vivo',
        description: 'Cuando creás, editás o eliminás una limitación, el vendedor la ve reflejada al instante en su celular.',
      },
    ],
  },
  '/accesos': {
    key: 'access-types',
    sectionTitle: 'Tipos de Acceso y Cupones',
    steps: [
      {
        title: 'Creá tus pases y promociones',
        description: 'Desde "Tipos de QR" administrás todos los cupones de tu local (Free Damas, Free Caballeros, VIP, Descuentos, etc.).',
      },
      {
        title: 'Horarios y afiches personalizados',
        description: 'En cada cupón podés configurar su horario límite de ingreso (incluso diferenciado entre hombres y mujeres) y subir el afiche del evento.',
      },
    ],
  },
  '/fechas': {
    key: 'events',
    sectionTitle: 'Fechas / Eventos',
    steps: [
      {
        title: 'Abrí y cerrá tus noches',
        description: 'Creá cada fecha o evento con su nombre y día. Para que los vendedores puedan emitir entradas, la fecha debe estar en estado ACTIVO.',
      },
      {
        title: 'Cerrar fecha',
        description: 'Cuando termina la noche podés cerrar la fecha para frenar emisiones y dejar prolijos tus informes.',
      },
    ],
  },
  '/vendedor': {
    key: 'seller-emit',
    sectionTitle: 'Emitir Cupones (Vendedor)',
    steps: [
      {
        title: 'Tu panel de emisión',
        description: 'Acá ves únicamente los cupones que el encargado te asignó junto con la cantidad disponible que te queda para emitir.',
      },
      {
        title: 'Elegí el cupón y sumá personas',
        description: 'Tocá + para elegir cuántas personas entran con ese QR. Podés combinar varios cupones (ej: Damas + Caballeros) en un mismo pase.',
        selector: '.seller-coupon-card',
      },
      {
        title: 'Generá y enviá por WhatsApp',
        description: 'Al tocar "Generar QR", se arma la foto lista con el afiche y los horarios. Tocá "Enviar QR" para mandársela directo a tu cliente por WhatsApp.',
      },
    ],
  },
  '/puerta': {
    key: 'gate-scanner',
    sectionTitle: 'Escáner en Puerta',
    steps: [
      {
        title: 'Apuntá la cámara al QR',
        description: 'Enfocá el código QR del cliente dentro del recuadro. Si no tiene buena luz o el celular está roto, podés escribir el código a mano abajo.',
        selector: '.scanner-card',
      },
      {
        title: 'Ajustar personas o Excepciones',
        description: 'Si llegaron menos personas de las que figuran en el pase, o si el horario límite ya venció pero querés autorizar el ingreso igual, usá el botón de "Excepción / Ajustar" en la tarjeta del resultado.',
      },
      {
        title: 'Historial y control de horario',
        description: 'La app te avisa al instante si el QR es válido, si ya fue usado antes o si corresponde a otro local.',
      },
    ],
  },
  '/informes': {
    key: 'reports',
    sectionTitle: 'Informes en Tiempo Real',
    steps: [
      {
        title: 'Seguimiento completo de la noche',
        description: 'Acá podés ver las ventas/emisiones por RR.PP, los canjes realizados en puerta y el detalle hora por hora.',
      },
      {
        title: '¿Qué significa L · E · C · N?',
        description: 'L = Limitados (cupo asignado), E = Emitidos (QR creados), C = Canjeados (entraron por puerta), N = No cargados / disponibles.',
      },
    ],
  },
  '/links-publicos': {
    key: 'public-links',
    sectionTitle: 'Links Públicos',
    steps: [
      {
        title: 'Entradas automáticas para redes',
        description: 'Creá links directos para poner en la bio de Instagram o estados de WhatsApp, así el público genera su propio QR con su nombre.',
      },
      {
        title: 'Configuración por día o cupón',
        description: 'Podés elegir qué cupón entrega el link (o armar un link para Sábado y Domingo) y copiarlo en 1 toque.',
      },
    ],
  },
  '/encargado/configuracion': {
    key: 'venue-settings',
    sectionTitle: 'Configuración del Local',
    steps: [
      {
        title: 'Identidad de tu establecimiento',
        description: 'Subí tu logo y personalizá los colores de tu panel para que toda la app lleve la marca de tu boliche.',
      },
      {
        title: 'Editor visual del cupón',
        description: 'Ajustá el tamaño y posición del código QR sobre tu afiche en tiempo real, y descargá la guía de medidas exactas para tu diseñador.',
      },
    ],
  },
  '/baneos': {
    key: 'bans',
    sectionTitle: 'Baneos / Lista Negra',
    steps: [
      {
        title: 'Control de admisión',
        description: 'Registrá personas no admitidas para llevar un control interno claro entre el equipo de organización y puerta.',
      },
    ],
  },
}

export function getTutorialForPath(pathname: string): SectionTutorialConfig | null {
  const path = (pathname || '').toLowerCase()
  if (path === '/seleccionar-rol') return TUTORIALS['/seleccionar-rol']
  if (path === '/encargado') return TUTORIALS['/encargado']
  if (path === '/encargado/configuracion') return TUTORIALS['/encargado/configuracion']
  if (path === '/equipo' || path.startsWith('/staff')) return TUTORIALS['/equipo']
  if (path.includes('/limitaciones')) return TUTORIALS['/limitaciones']
  if (path === '/vendedores') return TUTORIALS['/vendedores']
  if (path === '/canjeadores') return TUTORIALS['/canjeadores']
  if (path.startsWith('/accesos')) return TUTORIALS['/accesos']
  if (path.startsWith('/fechas') || path.startsWith('/eventos')) return TUTORIALS['/fechas']
  if (path === '/vendedor') return TUTORIALS['/vendedor']
  if (path === '/puerta') return TUTORIALS['/puerta']
  if (path.startsWith('/informes')) return TUTORIALS['/informes']
  if (path === '/links-publicos') return TUTORIALS['/links-publicos']
  if (path === '/baneos') return TUTORIALS['/baneos']
  return null
}
