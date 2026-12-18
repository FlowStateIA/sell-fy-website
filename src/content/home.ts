/**
 * Contenido de la página principal (orgánica).
 *
 * Todo el copy vive acá para poder revisarlo y editarlo de corrido, sin tocar
 * JSX — el Hero y los capítulos lo tenían hardcodeado en sus componentes, así
 * que un cambio de mensaje había que buscarlo en cinco archivos.
 *
 * Reglas de marca que cumple este archivo (docs/marca/guia-marca-y-copy.md del
 * repo de la app, rama develop):
 *  - Voz de tú, verbos concretos, nunca juzgar personas.
 *  - Venta (lo acordado) y cobro (lo que entró) no se mezclan nunca.
 *  - Un solo CTA en toda la página: agendar demo. Decidido por David el 2026-11-13.
 *  - Ninguna cifra sin decir qué se midió y en qué período.
 *  - Sin prueba social en esta página: decisión de David del 2026-11-14.
 *  - El lema cierra la página, no la abre: el competidor usa un titular casi
 *    idéntico arriba, y abrir con el nuestro nos haría parecer la copia.
 *  - Posicionamiento (decisión del dueño, 2026-12-17): ya no solo «CRM por
 *    llamada», sino todo el negocio de infoproductos en un solo lugar, del
 *    anuncio al cobro. Anuncios y tracking, formularios, páginas, webinars y
 *    Calend-Fy van en la misma oferta que el resto.
 *  - De anuncios, solo Meta: no nombrar Google Ads ni TikTok Ads. No escribir
 *    «ROAS según Meta»: el retorno se calcula con lo cobrado en SellNode.
 *  - Que Webinars no crea la página de inscripción ni envía WhatsApp: no
 *    afirmarlo (Mapa del producto, 15-dic).
 *  - Orden de la home (decisión del dueño, 2026-12-18): «una sola herramienta»
 *    sube al primer capítulo y sale «Dónde se pierde la respuesta». Tampoco hay
 *    rótulos de «vistas de ejemplo»: la ventana ya lleva la marca «Demo».
 *  - La página es corta a propósito (decisión del dueño, 2026-12-17): cada
 *    capítulo dice una cosa. Si hay que sumar algo, primero se busca qué quitar.
 */

import { ctaDiagnostic } from './shared'

/** El único CTA de la página. Si cambia, cambia en un solo lugar. */
export const CTA_LABEL = 'Agendar demo'

/** Rótulo de la cinta de herramientas que cruza la página debajo del hero. */
export const integrationsLabel = 'Se conecta con lo que ya usas'

export const nav = {
  modulos: 'Módulos',
  como: 'Cómo funciona',
  entrar: 'Entrar',
}

/**
 * Hero. El titular dice qué es SellNode (decisión del dueño, 2026-12-17) y la
 * parte en tinta plena es lo que lo distingue; el resto queda un tono abajo.
 */
export const hero = {
  eyebrow: 'Del anuncio al pago, todo atribuido',
  headline: 'Todo tu negocio de infoproductos en un solo lugar',
  /** La parte del titular que va en tinta plena; el resto queda un tono abajo. */
  headlineEmphasis: 'Todo tu negocio de infoproductos',
  subheadline:
    'Anuncios, formularios, webinars, agenda, llamadas, cobros y comisiones, en la misma base. Cada venta queda atribuida al anuncio que la trajo y al pago que entró.',
  ctaSub: 'Implementación acompañada. Tu equipo registrando su operación en menos de 8 días.',
}

/**
 * Las pestañas del hero: un módulo cada una, con su escena animada
 * (components/ModuleScenes.tsx, datos en modulePanels.ts). Cada pestaña trae el
 * aviso de lo que «acaba de pasar» ahí; `at` es el milisegundo en que aparece,
 * para que coincida con el momento de la animación que lo causa.
 *
 * Las direcciones son rutas reales de la app.
 */
export type HeroModuleId = 'agendas' | 'crm' | 'webinars' | 'anuncios' | 'finanzas' | 'llamadas' | 'auditorias' | 'equipo' | 'cobros' | 'comisiones'

export const heroModules = {
  badge: 'Demo',
  /**
   * Las vistas navegables (`interactive` en su pestaña) traen este interruptor:
   * el recorrido avanza solo hasta que el visitante toca algo.
   */
  modes: {
    guided: 'Recorrido guiado',
    free: 'Navega tú',
    freeHint: 'Toca las pestañas, las secciones y los filtros de la ventana.',
  },
  tabs: [
    {
      id: 'agendas' as HeroModuleId,
      label: 'Agendas',
      url: 'app.sell-node.com/calenfy/reparto',
      blurb: 'Calend-Fy: tu agenda propia, con reparto automático entre closers.',
      toast: { title: 'Llamada agendada', body: 'Carla P. con Laura M.', at: 2400 },
      interactive: true,
    },
    {
      id: 'crm' as HeroModuleId,
      // «CRM HT» es el nombre que usa el dueño (2026-12-18); antes decía «CRM alto ticket».
      label: 'CRM HT',
      url: 'app.sell-node.com/ventas/cobros',
      blurb: 'Llamadas, ventas y cobros: lo acordado y lo que entró, en dos números.',
      toast: { title: 'Cuota cobrada', body: 'Carla P. pagó Mentoría', amount: '+$800', at: 1900 },
      interactive: true,
    },
    {
      id: 'webinars' as HeroModuleId,
      label: 'Webinars',
      url: 'app.sell-node.com/marketing/webinars',
      blurb: 'El lanzamiento entero: captación, asistencia y ventas por día.',
      // El aviso entra cuando el recorrido guiado llega a «Clases».
      toast: { title: 'Clase 1', body: 'Entraron 388 personas', at: 4700 },
      interactive: true,
    },
    {
      id: 'anuncios' as HeroModuleId,
      label: 'Anuncios',
      url: 'app.sell-node.com/atribucion/anuncios',
      blurb: 'Qué anuncio trajo registros y cuánto dinero cobraste de cada uno.',
      toast: { title: 'Nuevo registro', body: 'Vino de «Escalar sin caos» · Calificado', at: 1500 },
      interactive: true,
    },
    {
      id: 'finanzas' as HeroModuleId,
      label: 'Finanzas',
      url: 'app.sell-node.com/finanzas',
      blurb: 'Entradas, salidas, nómina y proyección de caja del período.',
      toast: { title: 'Pago registrado', body: 'Stripe · Mentoría', amount: '+$800', at: 1900 },
      interactive: true,
    },
  ],
  /**
   * Vistas que no están en el hero de la home, solo en su página por área
   * (content/modulePages.ts las pide por `id`). Mismas reglas que `tabs`.
   */
  pageTabs: [
    {
      id: 'llamadas' as HeroModuleId,
      label: 'Llamadas',
      url: 'app.sell-node.com/llamadas',
      blurb: 'Cada llamada queda con su resultado: venta, seguimiento o venta perdida.',
      // El aviso entra cuando el recorrido guiado termina de registrar la venta.
      toast: { title: 'Venta registrada', body: 'Carla P. · Mentoría', amount: '+$4,000', at: 6200 },
      interactive: true,
    },
    {
      id: 'auditorias' as HeroModuleId,
      label: 'Auditorías',
      url: 'app.sell-node.com/auditorias',
      blurb: 'Jarvis evalúa cada llamada en siete fases y dice qué conviene revisar.',
      toast: { title: 'Auditoría lista', body: 'Carla P. · score 78', at: 1300 },
      interactive: true,
    },
    {
      id: 'equipo' as HeroModuleId,
      label: 'Equipo',
      url: 'app.sell-node.com/equipo',
      blurb: 'Show up, cierre, ingresos y cobrado de cada closer y de cada setter.',
      toast: { title: 'Venta cerrada', body: 'Laura M. lleva 12 este mes', at: 1600 },
      interactive: true,
    },
    {
      id: 'cobros' as HeroModuleId,
      label: 'Cobros',
      url: 'app.sell-node.com/ventas/cobros',
      blurb: 'Cartera, cuotas y mora: qué falta por entrar, de quién y desde cuándo.',
      // El aviso entra cuando el recorrido guiado termina de registrar el pago.
      toast: { title: 'Cuota cobrada', body: 'Diego F. · cuota 2 de 3', amount: '+$1,500', at: 6000 },
      interactive: true,
    },
    {
      id: 'comisiones' as HeroModuleId,
      label: 'Comisiones',
      url: 'app.sell-node.com/ventas/comisiones',
      blurb: 'Lo ganado, lo liquidado y lo bloqueado de cada closer y de cada setter.',
      toast: { title: 'Comisión liberada', body: 'Laura M. · por la cuota de Diego F.', at: 1800 },
      interactive: true,
    },
  ],
} as const

/**
 * Lo que hay dentro de cada módulo: el panel de detalle que se abre al tocar
 * su bloque en «Qué incluye». Es el copy con los datos verificados contra el
 * código de la app (17-dic-2026); no afirmar nada que no esté acá.
 */
export type ModuleDetail = {
  title: string
  /** Una línea: lo que se lee en las páginas por área, antes de abrir el detalle. */
  short: string
  body: string
  specs: { label: string; value: string }[]
}

export const moduleDetails: Record<string, ModuleDetail> = {
  'Anuncios y creativos': {
    title: 'Anuncios y creativos',
    short: 'Cada anuncio de Meta, medido por registros o por ventas.',
    body:
      'La pauta de Meta entra sola y se cruza con los registros de tus formularios y con las ventas de SellNode. Puedes medir cada anuncio por registros, mientras captas, o por ventas, cuando ya cobraste.',
    specs: [
      { label: 'Por anuncio', value: 'Inversión, registros, CPL, % de calificados y costo por calificado' },
      { label: 'Desgloses', value: 'Cuenta, campaña, conjunto, anuncio y ángulo (la página a la que lleva)' },
      { label: 'Creativos', value: 'Una tarjeta por pieza, con su miniatura y sus métricas de video' },
      { label: 'Video', value: 'Hook rate, retención al 25, 50 y 75 %, ThruPlay y frecuencia' },
      { label: 'Actualización', value: 'Cada 3 horas desde Meta, o al momento con «Sincronizar ahora»' },
      { label: 'Moneda', value: 'En la moneda de tu cuenta y en dólares, sin mezclar las dos' },
    ],
  },
  'Tracking': {
    title: 'Tracking',
    short: 'Cada registro guarda su anuncio, y Meta se entera de quién compra.',
    body:
      'Cada registro guarda de qué anuncio y de qué página llegó. Cuando esa persona califica, agenda o compra, SellNode se lo avisa a Meta, para que tus campañas aprendan de quien sí compra y no solo de quien llena el formulario.',
    specs: [
      { label: 'Origen', value: 'Anuncio, conjunto, campaña y página de cada registro' },
      { label: 'Eventos a Meta', value: 'Registro, calificado, agenda y compra, por el píxel y la API de conversiones' },
      { label: 'Un píxel por formulario', value: 'Cada lanzamiento o embudo le avisa a su propio píxel' },
      { label: 'Sin anuncio', value: 'Los registros sin anuncio identificado dicen por qué, y no se reparten' },
      { label: 'Hasta el cobro', value: 'El origen sigue en la agenda, en la venta y en cada pago' },
    ],
  },
  'Tablero del lanzamiento': {
    title: 'Tablero del lanzamiento',
    short: 'El lanzamiento entero en una pestaña, con los números de tus formularios y tu pauta.',
    body:
      'Una sola pestaña cuenta el lanzamiento entero, con los mismos números de tus formularios y de tu pauta. Si un dato todavía no se midió, dice «—» y no un cero.',
    specs: [
      { label: 'Captación', value: 'Inversión, % del presupuesto, registros, CPL contra el objetivo y calificados' },
      { label: 'Por ángulo', value: 'Inversión, registros y costo por calificado de cada página' },
      { label: 'Recorrido', value: 'Registrados, terminaron la encuesta, entraron al grupo de WhatsApp' },
      { label: 'Correo de bienvenida', value: 'Enviados, abiertos, clics y rebotes' },
      { label: 'Ventas por día', value: 'Vendido, cobrado, inversión y retorno del día y acumulado' },
      { label: 'Plan y seguimiento', value: 'Presupuesto por etapa, CPL objetivo, semáforo y proyección' },
    ],
  },
  'Asistencia a las clases': {
    title: 'Asistencia a las clases',
    short: 'Quién entró a cada clase, cuánto se quedó y quién compró.',
    body:
      'La asistencia de cada clase llega sola desde Zoom o desde tu sala propia en SellNode, y se cruza con los registros: sabes qué parte de los inscritos asistió, cuánto se quedó y quién de ellos compró.',
    specs: [
      { label: 'Zoom', value: 'Con la app de SellNode para Zoom: quién entró y cuándo salió' },
      { label: 'Sala propia', value: 'Tu live de YouTube dentro de SellNode: minutos por persona, si estaba en la oferta, y chat' },
      { label: 'Por clase', value: 'Asistentes, qué parte de los registrados son y el pico' },
      { label: 'Informe', value: 'El cierre del lanzamiento, para comparar con el siguiente' },
    ],
  },
  'Formularios': {
    title: 'Formularios',
    short: 'Califican cada respuesta y guardan de qué anuncio y página llegó.',
    body:
      'Un formulario de varios pasos que pegas en cualquier página. Cada respuesta queda con su anuncio, su página y su nivel, y ves en qué paso se queda la gente y qué respondió.',
    specs: [
      { label: 'Calificación', value: 'Por puntos y por respuestas: calificado, por madurar o descartado' },
      { label: 'Antes de cambiar una regla', value: 'Te dice cuántos registros cambiarían de nivel' },
      { label: 'WhatsApp', value: 'Reparto en grupos con tope; con Funnelchat, quién entró de verdad' },
      { label: 'Correo de bienvenida', value: 'Con tu marca, y sus aperturas y clics' },
      { label: 'Respuestas', value: 'Costo por registro, avance por paso y respuestas por pregunta' },
    ],
  },
  'Páginas': {
    title: 'Páginas',
    short: 'Tu landing publicada, con HTTPS y tu formulario adentro.',
    body:
      'Sube tu landing y queda publicada, con HTTPS y con tu formulario adentro. Con el conector de SellNode, la editas y la publicas conversando con tu propio Claude. Cada página es un ángulo: su inversión y sus registros se miden por separado.',
    specs: [
      { label: 'Publicación', value: 'En un subdominio de SellNode, con versiones y vista previa' },
      { label: 'Edición', value: 'Desde tu Claude: páginas, formularios y grupos' },
      { label: 'Para anuncios', value: 'Los enlaces con sus UTM, listos para pegar en la campaña' },
      { label: 'Medición', value: 'Cada página es un ángulo en Anuncios y en Webinars' },
    ],
  },
  'Email': {
    title: 'Email',
    short: 'Secuencias que arrancan al registrarse y paran cuando la persona agenda o compra.',
    body:
      'Secuencias que arrancan cuando alguien llena el formulario y se detienen cuando agenda o compra, y campañas a segmentos de tus registros. Cada correo dice cuántos lo abrieron, hicieron clic y después agendaron o compraron.',
    specs: [
      { label: 'Secuencias', value: 'Entran al registrarse; salen al agendar, comprar o darse de baja' },
      { label: 'Segmentos', value: 'Por respuestas, por si agendó o compró, por si abrió o hizo clic' },
      { label: 'Métricas', value: 'Entregas, aperturas, clics y rebotes' },
      { label: 'Cupo', value: 'Hasta 2.000 correos al mes, a contactos que dieron permiso' },
    ],
  },
  'Reparto automático': {
    title: 'Reparto automático',
    short: 'Cada llamada se asigna sola, según la regla que elijas.',
    body:
      'En un evento de equipo, cada llamada se asigna sola según la regla que elijas, y la app explica por qué le tocó a cada closer. Al lead solo se le muestran horas en las que de verdad hay alguien libre.',
    specs: [
      { label: 'Por disponibilidad', value: 'Desempata por prioridad y por quién lleva más tiempo sin recibir' },
      { label: 'Equitativo', value: 'Nadie se adelanta más de 3 llamadas a los demás' },
      { label: 'Tope diario', value: 'Un máximo de llamadas por closer y por día' },
      { label: 'Cliente que vuelve', value: 'Se queda con su closer, también al reprogramar' },
      { label: 'Horarios libres', value: 'El horario del closer menos su Google Calendar y sus agendas' },
    ],
  },
  'Avisos y recordatorios': {
    title: 'Avisos y recordatorios',
    short: 'Confirmación y recordatorios al lead, sin mandarlos a mano.',
    body:
      'El lead recibe la confirmación y los recordatorios sin que nadie los mande a mano, y puede cambiar la hora o cancelar desde su enlace. Cada llamada entra a SellNode como una agenda más, con su embudo, su setter y sus UTM.',
    specs: [
      { label: 'Al lead', value: 'Confirmación por WhatsApp y correo; recordatorio 24 h y 1 h antes' },
      { label: 'Al equipo', value: 'Aviso al closer y al setter en la app, y por WhatsApp o correo' },
      { label: 'Reserva', value: 'Página pública, preguntas propias y enlace por setter' },
      { label: 'Videollamada', value: 'Google Meet, creada desde el Google del closer' },
    ],
  },
  'Perfil del cliente': {
    title: 'Perfil del cliente',
    short: 'El dolor, la aspiración y la urgencia que tu cliente dice en la llamada.',
    body:
      'Cada llamada de ventas contiene lo que tu cliente dice en voz alta: el problema que lo trajo, el resultado que espera, su disposición y su urgencia. Jarvis lo extrae y lo agrupa por oferta.',
    specs: [
      { label: 'Dolor dominante', value: 'El problema que tu cliente nombra primero en la llamada' },
      { label: 'Aspiración principal', value: 'Qué resultado espera obtener con tu solución' },
      { label: 'Disposición', value: 'Cómo llega al momento de la oferta' },
      { label: 'Urgencia', value: 'Qué tan cerca está de decidir' },
    ],
  },
  'Patrones de compra': {
    title: 'Patrones de compra',
    short: 'Las objeciones y las señales de cierre que se repiten entre llamadas.',
    body:
      'SellNode agrupa las objeciones y las señales de cierre que se repiten entre llamadas, para que sepas qué objeción aparece antes de la oferta y en qué etapa se cae.',
    specs: [
      { label: 'Objeciones frecuentes', value: 'Las razones que más se repiten cuando no cierran' },
      { label: 'Bloqueador principal', value: 'El patrón que aparece en más ventas perdidas' },
      { label: 'Señales de cierre', value: 'Lo que dicen las llamadas que terminaron en venta' },
      { label: 'Segmentación', value: 'Filtro por oferta para comparar patrones entre productos' },
    ],
  },
  'Score por fase': {
    title: 'Score por fase',
    short: 'Cada llamada evaluada en siete fases, con un score de 0 a 100.',
    body:
      'Jarvis evalúa cada llamada en siete fases: apertura, descubrimiento, presentación, objeciones, cierre, control y evaluación de la oferta. Cada fase recibe su puntaje y la llamada un score general de 0 a 100.',
    specs: [
      { label: 'Fases', value: '7 fases evaluadas en cada llamada' },
      { label: 'Mapa de la llamada', value: 'Marcas de tiempo con el puntaje de cada tramo' },
      { label: 'Momento a revisar', value: 'El punto donde la venta se puso en riesgo' },
      { label: 'Criterios', value: 'Configurables por organización' },
    ],
  },
  'Seguimiento por closer': {
    title: 'Seguimiento por closer',
    short: 'Qué le funciona a cada closer y qué conviene revisar.',
    body:
      'Cada closer tiene un perfil armado con sus auditorías: qué le funciona, qué conviene revisar y cómo se mueve su score entre períodos. El plan de mejora sale de sus propias llamadas, no de una plantilla.',
    specs: [
      { label: 'Fortalezas', value: 'Lo que se repite en sus llamadas cerradas' },
      { label: 'Puntos a revisar', value: 'Los tramos donde pierde control de la conversación' },
      { label: 'Plan de mejora', value: '3 acciones concretas, ordenadas por impacto' },
      { label: 'Consistencia', value: 'Score promedio por período, con su denominador' },
    ],
  },
  'Ventas y cobros': {
    title: 'Ventas y cobros',
    short: 'Lo acordado y lo que entró, cada uno en su fecha.',
    body:
      'La venta guarda lo acordado; los pagos guardan lo que entró, cada uno en su fecha. Así la cartera es la diferencia entre los dos, y no una estimación.',
    specs: [
      { label: 'Estados de venta', value: 'Cobrada, en cuotas, pendiente, caída, reembolsada' },
      { label: 'Avisos', value: 'Al equipo, por WhatsApp: pagos, cuotas y seguimientos' },
      { label: 'Cartera', value: 'Pendiente de cobro por closer y por período' },
      { label: 'Recurrencia', value: 'Renovaciones y pagos periódicos' },
    ],
  },
  'Comisiones': {
    title: 'Comisiones',
    short: 'Se calculan con cada venta y se liberan con cada pago.',
    body:
      'Cada venta genera la comisión del closer y la del setter al registrarse. Una comisión puede liquidarse en partes, y queda el registro de cuánto se pagó en cada liquidación.',
    specs: [
      { label: 'Cálculo', value: 'Al registrar la venta, según el porcentaje configurado' },
      { label: 'Liquidaciones', value: 'Parciales o totales, con PDF descargable' },
      { label: 'Estados', value: 'Ganada, bloqueada mientras el cobro no entra, liquidada' },
      { label: 'Visibilidad', value: 'Cada closer ve sus propias comisiones' },
    ],
  },
  'Tablero y métricas': {
    title: 'Tablero y métricas',
    short: 'Cada cifra se abre hasta la venta o la llamada que la originó.',
    body:
      'El período que elijas, con el mismo corte en todas las pantallas. Cada cifra se puede abrir hasta la venta o la llamada que la originó.',
    specs: [
      { label: 'Salud financiera', value: 'Vendido, cobrado, pendiente y ventas caídas' },
      { label: 'Ejecución comercial', value: 'Llamadas, auditorías y score promedio del período' },
      { label: 'Tasa de cierre', value: 'Dice siempre sobre qué llamadas se calculó' },
      { label: 'Filtros', value: 'Por fecha, closer, embudo y tipo de venta' },
    ],
  },
  'Agendas': {
    title: 'Agendas',
    short: 'Cada llamada con su embudo, su setter y sus seguimientos.',
    body:
      'Las llamadas entran desde Calend-Fy, desde Google Calendar o desde Calendly, cada una con su embudo y su setter. Los seguimientos quedan programados con su canal, y las ausencias se registran para poder comparar setters.',
    specs: [
      { label: 'Google Calendar', value: 'Sincronización en los dos sentidos' },
      { label: 'Seguimientos', value: 'Programados por canal: WhatsApp, llamada o correo' },
      { label: 'Recordatorios', value: 'Al lead y al equipo, con Calend-Fy' },
      { label: 'Ausencias', value: 'Registro y comparación de asistencia por setter' },
    ],
  },
}

/**
 * Capítulo 01 — el negocio entero, módulo por módulo. Se lee de izquierda a
 * derecha, como el logo: captas, vendes, cobras y entregas. Cada bloque abre su
 * detalle (las claves de `details` son las de `moduleDetails`). «Nuevo» marca lo
 * lanzado en diciembre de 2026.
 */
export type ModuleIcon =
  | 'megaphone' | 'form' | 'webinar' | 'calendar' | 'kanban' | 'audio'
  | 'bot' | 'receipt' | 'wallet' | 'graduation' | 'chart'

export const modulesOverview = {
  eyebrow: '02 — Qué incluye',
  title: '11 módulos.\nUn solo negocio conectado.',
  newLabel: 'Nuevo',
  detailLabel: 'Ver detalle',
  stages: [
    {
      tag: '01',
      title: 'Captas',
      note: 'Del anuncio al registro',
      modules: [
        { icon: 'megaphone', name: 'Anuncios y tracking', body: 'Inversión, CPL y cobro por anuncio de Meta, y los eventos de vuelta.', details: ['Anuncios y creativos', 'Tracking'], isNew: true },
        { icon: 'webinar', name: 'Webinars', body: 'El lanzamiento entero: captación, asistencia y ventas por día.', details: ['Tablero del lanzamiento', 'Asistencia a las clases'], isNew: true },
        { icon: 'form', name: 'Formularios y páginas', body: 'Califican, reparten en WhatsApp, publican tu landing y escriben por email.', details: ['Formularios', 'Páginas', 'Email'], isNew: true },
      ],
    },
    {
      tag: '02',
      title: 'Vendes',
      note: 'De la agenda al cierre',
      modules: [
        { icon: 'calendar', name: 'Calend-Fy', body: 'Tu agenda propia, con reparto automático entre closers.', details: ['Reparto automático', 'Avisos y recordatorios'], isNew: true },
        { icon: 'kanban', name: 'CRM de llamadas', body: 'Agendas, llamadas, seguimientos y la ficha de cada cliente.', details: ['Agendas'] },
        { icon: 'audio', name: 'Auditorías e inteligencia', body: 'Score por fase, plan por closer y lo que dicen tus clientes.', details: ['Score por fase', 'Seguimiento por closer', 'Perfil del cliente', 'Patrones de compra'] },
        { icon: 'bot', name: 'Jarvis', body: 'Pregunta en español y responde con tus números.' },
      ],
    },
    {
      tag: '03',
      title: 'Cobras y entregas',
      note: 'Del cierre a la caja',
      modules: [
        { icon: 'receipt', name: 'Cobros', body: 'Cuotas, cartera y pagos de Stripe, Whop y Hotmart que entran solos.', details: ['Ventas y cobros'] },
        { icon: 'wallet', name: 'Comisiones y finanzas', body: 'Comisiones que se liberan con cada pago, gastos y caja.', details: ['Comisiones'] },
        { icon: 'chart', name: 'Analítica', body: 'Vendido contra cobrado por anuncio, embudo, closer y dupla.', details: ['Tablero y métricas'] },
        { icon: 'graduation', name: 'Entrega de servicio', body: 'Mentor, sesiones, tareas y encuestas de cada alumno.' },
      ],
    },
  ] as {
    tag: string
    title: string
    note: string
    modules: { icon: ModuleIcon; name: string; body: string; details?: string[]; isNew?: boolean }[]
  }[],
}

/**
 * Capítulo 02 — el mecanismo. Es la idea del nodo del logo: tres entradas que
 * viven separadas y se reúnen en un punto, leídas de origen a resultado. Los
 * pasos los cuenta el recorrido interactivo (journey, en productDemo.ts).
 */
export const mechanism = {
  eyebrow: '03 — Cómo se conecta',
  title: 'Conecta el origen, la llamada\ny el cobro de cada venta.',
}

/**
 * Capítulo 04 — Jarvis, el asistente. Las preguntas y respuestas de la demo
 * viven en productDemo.ts.
 *
 * ⚠️ Sin grandilocuencia: la guía prohíbe «IA revolucionaria» y «la IA sabe
 * exactamente por qué perdiste». Lo que se promete es lo que hace: consultar
 * tus datos y decir qué midió.
 */
export const jarvisChapter = {
  eyebrow: '05 — Pregúntale a tus datos',
  title: 'Pregunta en español.\nJarvis responde con tus números.',
  body:
    'Consulta tus ventas, tus llamadas auditadas y tu equipo, y contesta diciendo qué midió y sobre qué período.',
}

/** Capítulo 05 — la metodología. Mantener siempre el orden: comprender, implementar, acompañar. */
export const method = {
  eyebrow: '04 — Cómo trabajamos',
  title: 'Control Comercial 360: comprende tu operación, organiza tus datos y acompaña a tu equipo para gestionar con mayor claridad.',
  pillars: [
    {
      tag: '01',
      title: 'Diagnóstico del funnel',
      body: 'Antes de configurar nada miramos tu pauta, tus etapas, a tus setters y closers, y dónde vive hoy cada dato.',
    },
    {
      tag: '02',
      title: 'Implementación y adopción',
      body: 'Configuramos según el diagnóstico y capacitamos por rol. El objetivo: tu equipo registrando su operación en menos de 8 días.',
    },
    {
      tag: '03',
      title: 'Acompañamiento y optimización',
      body: 'Hablamos contigo al menos cada quince días y te enseñamos lo que todavía no usas. Soporte por WhatsApp, con gente de tu industria.',
    },
  ],
}

/**
 * Capítulo 06 — todo en una sola herramienta. Reemplaza al capítulo de
 * objeciones (decisión del dueño, 2026-12-17: las frases entre comillas
 * «Ya usamos GoHighLevel» sonaban a discusión). En vez de rebatir, se muestra:
 * las herramientas que hoy se cruzan a mano viajan al centro y de ahí salen los
 * módulos que quedan adentro (animación en components/OneTool.tsx).
 *
 * ⚠️ Meta no se reemplaza: SellNode se conecta con ella y le devuelve los
 * eventos. Las demás sí las cubre un módulo propio. Los logos son marcas de
 * terceros y se citan solo para comparar.
 */
export const oneTool = {
  eyebrow: '01 — Todo en una sola herramienta',
  title: 'Lo que hoy cruzas entre seis herramientas,\nen una sola.',
  /** Pie de la animación: antes y después de juntarlas. */
  before: '6 herramientas, 6 lugares donde buscar',
  after: '1 herramienta. Del anuncio al pago, todo atribuido.',
  /** Las herramientas sueltas que hoy se cruzan a mano. */
  tools: [
    { id: 'meta', name: 'Meta' },
    { id: 'ghl', name: 'GoHighLevel' },
    { id: 'airtable', name: 'Airtable' },
    { id: 'notion', name: 'Notion' },
    { id: 'excel', name: 'Excel' },
    { id: 'calendly', name: 'Calendly' },
  ] as { id: 'meta' | 'ghl' | 'airtable' | 'notion' | 'excel' | 'calendly'; name: string }[],
  /** Lo que queda adentro de SellNode: un ícono y una palabra, sin más texto. */
  modules: [
    { id: 'agendas', label: 'Agendas' },
    { id: 'crm', label: 'CRM HT' },
    { id: 'llamadas', label: 'Llamadas' },
    { id: 'auditorias', label: 'Auditorías' },
    { id: 'equipo', label: 'Equipo' },
    { id: 'webinars', label: 'Webinars' },
    { id: 'anuncios', label: 'Anuncios' },
    { id: 'finanzas', label: 'Finanzas' },
    { id: 'cobros', label: 'Cobros' },
    { id: 'comisiones', label: 'Comisiones' },
  ] as {
    id: 'agendas' | 'crm' | 'llamadas' | 'auditorias' | 'equipo' | 'webinars' | 'anuncios' | 'finanzas' | 'cobros' | 'comisiones'
    label: string
  }[],
  note: 'Meta se conecta con SellNode; no se reemplaza. Los logos son marcas de sus dueños y se citan solo para comparar.',
}

/**
 * Capítulo 07 — para quién es. Decir para quién todavía no es también vende, pero
 * en positivo (decisión del dueño, 2026-12-17): «es para ti si», no «encaja». La
 * columna de «todavía no» es corta a propósito: solo lo que de verdad hoy no se
 * puede cubrir, sin juzgar a nadie.
 */
export const fit = {
  eyebrow: '06 — Para quién es',
  title: '¿Esto es para ti?\nConviene saberlo antes de la llamada.',
  yes: {
    title: 'Es para ti si',
    items: [
      'Vendes programas, mentorías o cursos online de alto valor',
      'Captas con anuncios en Meta, webinars o lanzamientos',
      'Vendes por llamada con setters y closers, o directo con Stripe, Whop o Hotmart',
      'Quieres saber qué anuncio trae dinero cobrado, no solo registros',
    ],
  },
  no: {
    title: 'Todavía no es para ti si',
    items: [
      'Estás empezando y aún no vendes de forma constante',
      'Tu pauta está en Google o TikTok: por ahora, los anuncios se conectan con Meta',
      'Buscas un CRM básico para unos pocos contactos',
    ],
  },
}

/**
 * Lo que te ahorras: lo que cuesta armar lo mismo con herramientas sueltas.
 *
 * ⚠️ Ya NO está en la home (decisión del dueño, 2026-12-17: la home no menciona
 * precios). Lo sigue usando la landing /demo.
 *
 * ⚠️ Cada precio se consultó en la página del propio proveedor el día que dice
 * `checkedOn`. Si se actualiza una fila, se actualiza esa fecha. Es una
 * comparación pública contra terceros: no puede llevar una cifra que no esté
 * en la fuente enlazada.
 *
 * ⚠️ Sólo van herramientas cuyo trabajo SellNode hace de verdad. No está
 * PandaDoc (firma de contratos): la app no tiene eso. El envío de agendas y
 * compras a Meta sí existe desde diciembre de 2026 (formularios: píxel y API
 * de conversiones), que es lo que justifica la fila de Hyros.
 *
 * El total y el ahorro se calculan en el componente a partir de estas filas y
 * del plan de site.ts; no se escriben a mano en ningún lado.
 */
export const savings = {
  eyebrow: '09 — Lo que te ahorras',
  /** {total} se reemplaza por la suma de las filas. */
  title: 'Lo mismo, por separado,\ncuesta {total} al mes.',
  body: 'Para un equipo de 5 personas —un director, 2 closers y 2 setters—, con el plan de cada herramienta que haría el mismo trabajo.',
  headers: { tool: 'Por separado', price: 'Al mes' },
  included: 'Incluido',
  planLabel: 'Plan único',
  totalLabel: 'Total',
  /** {n} se reemplaza por la cantidad de filas. */
  totalNote: '{n} herramientas, {n} facturas',
  ourNote: 'al mes, usuarios ilimitados',
  /** {month} y {year} se reemplazan por el ahorro calculado. */
  savingLine: 'Te ahorras {month} al mes',
  savingYear: '{year} al año',
  checkedOn: '14 de noviembre de 2026',
  rows: [
    {
      name: 'QuotaPath',
      does: 'Comisiones',
      price: 525,
      plan: 'Growth, cuota de plataforma que cubre 5 usuarios, pago anual',
      source: 'https://www.quotapath.com/pricing/',
    },
    {
      name: 'Hyros',
      does: 'Atribución de anuncios',
      price: 230,
      plan: 'precio de entrada, hasta 20.000 USD rastreados al mes, pago anual',
      source: 'https://hyros.com/pricing-ai-tracking',
    },
    {
      name: 'GoHighLevel',
      does: 'CRM',
      price: 97,
      plan: 'Starter',
      source: 'https://www.gohighlevel.com/pricing',
    },
    {
      name: 'Calendly',
      does: 'Agenda',
      price: 80,
      plan: 'Teams, 16 USD × 5, pago anual',
      source: 'https://calendly.com/pricing',
    },
    {
      name: 'Typeform',
      does: 'Cuestionarios',
      price: 79,
      plan: 'Plus, pago mensual',
      source: 'https://www.typeform.com/pricing',
    },
    {
      name: 'Notion',
      does: 'Entrega del servicio',
      price: 50,
      plan: 'Plus, 10 USD × 5',
      source: 'https://www.notion.com/pricing',
    },
  ],
  /** {date}, {sources} y {setup} se arman en el componente. */
  footnote:
    'Precios públicos en USD, consultados el {date} en la página de cada proveedor: {sources}. Pueden cambiar. De SellNode se compara la mensualidad; la implementación es un pago único de {setup} USD que incluye el primer mes. Las marcas son de sus dueños y se citan solo para comparar.',
}

/** Cierre. Acá sí va el lema, que es donde la guía lo quiere en piezas institucionales. */
export const finalCta = {
  title: 'Del anuncio hasta el cobro.',
  subtitle:
    'Por infoproductores, para infoproductores. En la demo vemos tu propio negocio: tu pauta, tus embudos y tu equipo. Si no encaja, es mejor saberlo en esa llamada.',
  ctaSub: ctaDiagnostic,
}
