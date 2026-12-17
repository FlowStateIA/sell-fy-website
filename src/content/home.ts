/**
 * Contenido de la página principal (orgánica).
 *
 * Todo el copy vive acá para poder revisarlo y editarlo de corrido, sin tocar
 * JSX — el Hero y los capítulos lo tenían hardcodeado en sus componentes, así
 * que un cambio de mensaje había que buscarlo en cinco archivos.
 *
 * Reglas de marca que cumple este archivo (docs/marca/guia-marca-y-copy.md del
 * repo de la app):
 *  - Voz de tú, verbos concretos, nunca juzgar personas.
 *  - Venta (lo acordado) y cobro (lo que entró) no se mezclan nunca.
 *  - Un solo CTA en toda la página: agendar demo. Decidido por David el 2026-11-13.
 *  - Ninguna cifra sin decir qué se midió y en qué período.
 *  - Sin prueba social en esta página: decisión de David del 2026-11-14.
 *  - El lema cierra la página, no la abre: el competidor usa un titular casi
 *    idéntico arriba, y abrir con el nuestro nos haría parecer la copia.
 *  - Posicionamiento (decisión del dueño, 2026-12-17): ya no solo «CRM por
 *    llamada», sino todo el negocio de infoproductos en un solo lugar, del
 *    anuncio al cobro. Es la estrategia de contenido aprobada el 2026-12-15.
 *    Anuncios y tracking, formularios, páginas, webinars y Calend-Fy van en la
 *    misma oferta que el resto.
 *  - De anuncios, solo Meta: no nombrar Google Ads ni TikTok Ads. No escribir
 *    «ROAS según Meta»: el retorno se calcula con lo cobrado en SellNode.
 */

import type { FeatureSectionData } from '../components/FeatureSection'
import { ctaDiagnostic } from './shared'

/** El único CTA de la página. Si cambia, cambia en un solo lugar. */
export const CTA_LABEL = 'Agendar demo'

/** Rótulo de la cinta de herramientas que cruza la página debajo del hero. */
export const integrationsLabel = 'Se conecta con lo que ya usas'

export const nav = {
  modulos: 'Módulos',
  captacion: 'Captación',
  producto: 'Producto',
  precios: 'Precios',
  entrar: 'Entrar',
}

/**
 * Hero. El titular es una pregunta y no una afirmación a propósito: es la
 * pregunta que el dueño reconoce y hoy no puede contestar sin pedir un reporte.
 */
export const hero = {
  eyebrow: 'Del anuncio al cobro',
  headline: '¿Qué anuncio te dejó más dinero cobrado este mes?',
  /** La parte del titular que va en marfil pleno; el resto queda un tono abajo. */
  headlineEmphasis: 'más dinero cobrado',
  subheadline:
    'SellNode reúne tu negocio de infoproductos en un solo lugar: anuncios, formularios, webinars, agenda, llamadas, cobros y comisiones. Cada venta queda conectada con el anuncio que la trajo y con el dinero que entró.',
  ctaSub: 'Implementación acompañada. Tu equipo registrando su operación en menos de 8 días.',
}

/**
 * Capítulo 01 — el negocio entero, módulo por módulo. Se lee de izquierda a
 * derecha, como el logo: captas, vendes, cobras y entregas. Cada bloque lleva
 * a su sección, si la tiene. «Nuevo» marca lo lanzado en diciembre de 2026.
 */
export type ModuleIcon =
  | 'megaphone' | 'form' | 'webinar' | 'calendar' | 'kanban' | 'audio'
  | 'bot' | 'receipt' | 'wallet' | 'graduation' | 'chart'

export const modulesOverview = {
  eyebrow: '01 — Todo en un solo lugar',
  title: 'Todo tu negocio de infoproductos,\nen un solo lugar.',
  body:
    'Desde el anuncio que trae a la persona hasta la última cuota que paga. Cada módulo escribe en la misma base, así que una cifra de un lado se puede seguir hasta su origen en el otro.',
  newLabel: 'Nuevo',
  stages: [
    {
      tag: '01',
      title: 'Captas',
      note: 'Del anuncio al registro',
      modules: [
        { icon: 'megaphone', name: 'Anuncios y tracking', body: 'Inversión, CPL y cobro por anuncio de Meta, y los eventos de vuelta.', href: '#anuncios', isNew: true },
        { icon: 'webinar', name: 'Webinars', body: 'El lanzamiento entero: captación, asistencia y ventas por día.', href: '#webinars', isNew: true },
        { icon: 'form', name: 'Formularios y páginas', body: 'Califican, reparten en WhatsApp, publican tu landing y le escriben a cada registro por email.', href: '#formularios', isNew: true },
      ],
    },
    {
      tag: '02',
      title: 'Vendes',
      note: 'De la agenda al cierre',
      modules: [
        { icon: 'calendar', name: 'Calend-Fy', body: 'Tu agenda propia, con reparto automático entre closers.', href: '#calendfy', isNew: true },
        { icon: 'kanban', name: 'CRM de llamadas', body: 'Agendas, llamadas, seguimientos y la ficha de cada cliente.', href: '#producto' },
        { icon: 'audio', name: 'Auditorías e inteligencia', body: 'Score por fase, plan por closer y lo que dicen tus clientes.', href: '#producto' },
        { icon: 'bot', name: 'Jarvis', body: 'Pregunta en español y responde con tus números.', href: '#jarvis' },
      ],
    },
    {
      tag: '03',
      title: 'Cobras y entregas',
      note: 'Del cierre a la caja',
      modules: [
        { icon: 'receipt', name: 'Cobros', body: 'Cuotas, cartera y pagos de Stripe, Whop y Hotmart que entran solos.', href: '#producto' },
        { icon: 'wallet', name: 'Comisiones y finanzas', body: 'Comisiones que se liberan con cada pago, gastos y caja.', href: '#producto' },
        { icon: 'chart', name: 'Analítica', body: 'Vendido contra cobrado por anuncio, embudo, closer y dupla.', href: '#producto' },
        { icon: 'graduation', name: 'Entrega de servicio', body: 'Mentor, sesiones, tareas y encuestas de cada alumno.' },
      ],
    },
  ] as {
    tag: string
    title: string
    note: string
    modules: { icon: ModuleIcon; name: string; body: string; href?: string; isNew?: boolean }[]
  }[],
}

/**
 * Capítulo 03 — el dolor como cadena causal, no como lista de quejas.
 * Sale del genoma de marketing: herramientas separadas → consolidación manual →
 * reportes tardíos → decisiones con información incompleta.
 */
export const problem = {
  eyebrow: '03 — Dónde se pierde la respuesta',
  title: 'Tener datos no es tener control.',
  body:
    'Tu negocio ya registra todo. Meta tiene el gasto, el formulario tiene los registros, el calendario tiene las llamadas, la hoja de cálculo tiene las comisiones y el procesador tiene los pagos. El problema no es que falten datos: es que para saber qué pasó, alguien tiene que reunirlos.',
  steps: [
    { tag: '01', title: 'Herramientas separadas', body: 'Cada una registra los eventos y las cifras a su manera.' },
    { tag: '02', title: 'Consolidación a mano', body: 'Alguien revisa, corrige y cruza los registros cada semana.' },
    { tag: '03', title: 'Reportes que llegan tarde', body: 'El número aparece cuando la decisión ya se tomó.' },
    { tag: '04', title: 'Decisiones incompletas', body: 'Escalas el anuncio que llena el formulario, no el que cobra.' },
  ],
  close:
    'Para entender un lanzamiento había que cruzar el administrador de anuncios, el Excel de registros, el calendario y los pagos, y escribirle a los closers. De ahí salió nuestra forma de trabajar.',
}

/** Capítulo 03 — el cambio de paradigma: por qué un CRM genérico no alcanza. */
export const whyNotCrm = {
  eyebrow: '04 — Por qué un CRM no alcanza',
  title: 'Un CRM genérico no conoce tu modelo de venta.',
  body:
    'Los CRM están hechos para pipelines de contactos. Tu negocio capta con anuncios y webinars, tiene setters que agendan, closers que cierran, cuotas que vencen, comisiones que se liquidan y una entrega que arranca cuando la venta termina. SellNode está construido sobre esa forma de vender.',
  items: [
    {
      title: 'El anuncio viaja con la persona',
      body: 'Cada registro guarda de qué anuncio y de qué página llegó, y ese origen sigue en la agenda, en la venta y en el cobro.',
    },
    {
      title: 'Setters y closers, no «usuarios»',
      body: 'Cada rol ve su trabajo: el setter sus agendas, el closer sus ventas, el director el período completo.',
    },
    {
      title: 'Venta y cobro son dos números',
      body: 'Lo acordado y lo que entró a caja no se mezclan nunca en una sola cifra.',
    },
    {
      title: 'La llamada queda adentro',
      body: 'La auditoría de la llamada y el motivo de pérdida viven en la misma ficha de la venta.',
    },
  ],
}

/**
 * Capítulo 01 — el mecanismo. Es la idea del nodo del logo: tres entradas que
 * viven separadas y se reúnen en un punto, leídas de origen a resultado.
 * Los pasos los cuenta el recorrido interactivo (journey, en productDemo.ts).
 */
export const mechanism = {
  eyebrow: '02 — Cómo se conecta',
  title: 'Conecta el origen, la llamada y el cobro de cada venta.',
  body:
    'Es la idea del nodo de nuestro logo: tres entradas que suelen vivir separadas y se reúnen en un punto. Se lee de izquierda a derecha, del origen al resultado.',
  close: 'Con las tres piezas unidas, la pregunta del dueño se contesta en una pantalla: qué anuncio trajo dinero que ya entró a caja.',
}

/**
 * Capítulo de captación: anuncios y tracking, webinars, formularios y páginas.
 * Son los módulos que llevan la página de «CRM por llamada» a «todo tu negocio».
 *
 * ⚠️ Todavía no hay capturas de estos módulos: cada sección va con un panel
 * dibujado (ModulePanels.tsx, datos en modulePanels.ts). Cuando lleguen las
 * capturas, se agrega `shot` a la sección y se quita su panel en Home.tsx.
 *
 * ⚠️ Lo que NO se afirma (Mapa del producto, 15-dic, y reglas de la parrilla):
 * Google o TikTok Ads, «ROAS según Meta», que Webinars crea la página de
 * inscripción o que envía mensajes de WhatsApp.
 */
export const captureChapter = {
  eyebrow: '05 — Captación',
  title: 'Del anuncio al registro,\ny del registro a la llamada.',
  body:
    'La pauta, los formularios, las páginas, los webinars y la agenda viven en el mismo lugar que tus llamadas y tus cobros. Así el costo de un registro se puede comparar con lo que ese registro terminó pagando.',
}

export const captureSections: FeatureSectionData[] = [
  {
    id: 'anuncios',
    kicker: 'Anuncios y tracking',
    title: 'Cada registro sabe\nqué anuncio lo trajo.',
    description:
      'Conecta tu cuenta publicitaria de Meta y ve, por anuncio, cuánto invertiste, cuántos registros trajo, cuántos calificaron y cuánto dinero cobraste de ellos. Lo que llega sin anuncio no se reparte entre las campañas: queda en su propia fila.',
    subFeatures: [
      {
        number: '1.1',
        label: 'Anuncios y creativos',
        description: 'Inversión, registros, CPL, calificados y cobro, por anuncio y por pieza.',
        detail: {
          title: 'Anuncios y creativos',
          body: 'La pauta de Meta entra sola y se cruza con los registros de tus formularios y con las ventas de SellNode. Puedes medir cada anuncio por registros, mientras captas, o por ventas, cuando ya cobraste.',
          specs: [
            { label: 'Por anuncio', value: 'Inversión, registros, CPL, % de calificados y costo por calificado' },
            { label: 'Desgloses', value: 'Cuenta, campaña, conjunto, anuncio y ángulo (la página a la que lleva)' },
            { label: 'Creativos', value: 'Una tarjeta por pieza, con su miniatura y sus métricas de video' },
            { label: 'Video', value: 'Hook rate, retención al 25, 50 y 75 %, ThruPlay y frecuencia' },
            { label: 'Actualización', value: 'Cada 3 horas desde Meta, o al momento con «Sincronizar ahora»' },
            { label: 'Moneda', value: 'En la moneda de tu cuenta y en dólares, sin mezclar las dos' },
          ],
        },
      },
      {
        number: '1.2',
        label: 'Tracking',
        description: 'El origen de cada registro, y los eventos de vuelta a Meta.',
        detail: {
          title: 'Tracking',
          body: 'Cada registro guarda de qué anuncio y de qué página llegó. Cuando esa persona califica, agenda o compra, SellNode se lo avisa a Meta, para que tus campañas aprendan de quien sí compra y no solo de quien llena el formulario.',
          specs: [
            { label: 'Origen', value: 'Anuncio, conjunto, campaña y página de cada registro' },
            { label: 'Eventos a Meta', value: 'Registro, calificado, agenda y compra, por el píxel y la API de conversiones' },
            { label: 'Un píxel por formulario', value: 'Cada lanzamiento o embudo le avisa a su propio píxel' },
            { label: 'Sin anuncio', value: 'Los registros sin anuncio identificado dicen por qué, y no se reparten' },
            { label: 'Hasta el cobro', value: 'El origen sigue en la agenda, en la venta y en cada pago' },
          ],
        },
      },
    ],
  },
  {
    id: 'webinars',
    kicker: 'Webinars y lanzamientos',
    title: 'Tu lanzamiento entero,\nen una pantalla.',
    description:
      'El plan, la captación, la asistencia y las ventas del lanzamiento, contados de principio a fin. Ves cuánto llevas invertido, cuánto te cuesta cada registro contra tu objetivo, quién entró a cada clase y cuánto vendiste y cobraste cada día.',
    subFeatures: [
      {
        number: '2.1',
        label: 'Tablero del lanzamiento',
        description: 'Captación, ángulos, encuesta, grupo, correo, clases y ventas.',
        detail: {
          title: 'Tablero del lanzamiento',
          body: 'Una sola pestaña cuenta el lanzamiento entero, con los mismos números de tus formularios y de tu pauta. Si un dato todavía no se midió, dice «—» y no un cero.',
          specs: [
            { label: 'Captación', value: 'Inversión, % del presupuesto, registros, CPL contra el objetivo y calificados' },
            { label: 'Por ángulo', value: 'Inversión, registros y costo por calificado de cada página' },
            { label: 'Recorrido', value: 'Registrados, terminaron la encuesta, entraron al grupo de WhatsApp' },
            { label: 'Correo de bienvenida', value: 'Enviados, abiertos, clics y rebotes' },
            { label: 'Ventas por día', value: 'Vendido, cobrado, inversión y retorno del día y acumulado' },
            { label: 'Plan y seguimiento', value: 'Presupuesto por etapa, CPL objetivo, semáforo y proyección' },
          ],
        },
      },
      {
        number: '2.2',
        label: 'Asistencia a las clases',
        description: 'Quién entró a cada clase, cuántos minutos se quedó y quién compró.',
        detail: {
          title: 'Asistencia a las clases',
          body: 'La asistencia de cada clase llega sola desde Zoom o desde tu sala propia en SellNode, y se cruza con los registros: sabes qué parte de los inscritos asistió, cuánto se quedó y quién de ellos compró.',
          specs: [
            { label: 'Zoom', value: 'Con la app de SellNode para Zoom: quién entró y cuándo salió' },
            { label: 'Sala propia', value: 'Tu live de YouTube dentro de SellNode: minutos por persona, si estaba en la oferta, y chat' },
            { label: 'Por clase', value: 'Asistentes, qué parte de los registrados son y el pico' },
            { label: 'Informe', value: 'El cierre del lanzamiento, para comparar con el siguiente' },
          ],
        },
      },
    ],
  },
  {
    id: 'formularios',
    kicker: 'Formularios y páginas',
    title: 'Formularios que califican.\nPáginas que publicas tú.',
    description:
      'Tus formularios guardan el origen de cada registro, lo califican con tus reglas y lo llevan al grupo de WhatsApp. Tus páginas de captación se publican desde SellNode con el formulario adentro, y tus correos le escriben a cada registro según lo que hizo.',
    subFeatures: [
      {
        number: '3.1',
        label: 'Formularios',
        description: 'Califican con tus reglas y reparten en grupos de WhatsApp.',
        detail: {
          title: 'Formularios',
          body: 'Un formulario de varios pasos que pegas en cualquier página. Cada respuesta queda con su anuncio, su página y su nivel, y ves en qué paso se queda la gente y qué respondió.',
          specs: [
            { label: 'Calificación', value: 'Por puntos y por respuestas: calificado, por madurar o descartado' },
            { label: 'Antes de cambiar una regla', value: 'Te dice cuántos registros cambiarían de nivel' },
            { label: 'WhatsApp', value: 'Reparto en grupos con tope; con Funnelchat, quién entró de verdad' },
            { label: 'Correo de bienvenida', value: 'Con tu marca, y sus aperturas y clics' },
            { label: 'Respuestas', value: 'Costo por registro, avance por paso y respuestas por pregunta' },
          ],
        },
      },
      {
        number: '3.2',
        label: 'Páginas',
        description: 'Publica tus landings y edítalas desde tu Claude.',
        detail: {
          title: 'Páginas',
          body: 'Sube tu landing y queda publicada, con HTTPS y con tu formulario adentro. Con el conector de SellNode, la editas y la publicas conversando con tu propio Claude. Cada página es un ángulo: su inversión y sus registros se miden por separado.',
          specs: [
            { label: 'Publicación', value: 'En un subdominio de SellNode, con versiones y vista previa' },
            { label: 'Edición', value: 'Desde tu Claude: páginas, formularios y grupos' },
            { label: 'Para anuncios', value: 'Los enlaces con sus UTM, listos para pegar en la campaña' },
            { label: 'Medición', value: 'Cada página es un ángulo en Anuncios y en Webinars' },
          ],
        },
      },
      {
        number: '3.3',
        label: 'Email',
        description: 'Campañas y secuencias según lo que hizo cada registro.',
        detail: {
          title: 'Email',
          body: 'Secuencias que arrancan cuando alguien llena el formulario y se detienen cuando agenda o compra, y campañas a segmentos de tus registros. Cada correo dice cuántos lo abrieron, hicieron clic y después agendaron o compraron.',
          specs: [
            { label: 'Secuencias', value: 'Entran al registrarse; salen al agendar, comprar o darse de baja' },
            { label: 'Segmentos', value: 'Por respuestas, por si agendó o compró, por si abrió o hizo clic' },
            { label: 'Métricas', value: 'Entregas, aperturas, clics y rebotes' },
            { label: 'Cupo', value: 'Hasta 2.000 correos al mes, a contactos que dieron permiso' },
          ],
        },
      },
    ],
  },
  {
    id: 'calendfy',
    kicker: 'Calend-Fy',
    title: 'Tu agenda propia,\nrepartida entre tus closers.',
    description:
      'Eventos pensados para una operación de setters y closers. Las llamadas se reparten solas, el cliente que vuelve se queda con su closer, y el lead recibe su confirmación y sus recordatorios por WhatsApp y correo.',
    subFeatures: [
      {
        number: '4.1',
        label: 'Reparto automático',
        description: 'Por disponibilidad o equitativo, con tope diario por closer.',
        detail: {
          title: 'Reparto automático',
          body: 'En un evento de equipo, cada llamada se asigna sola según la regla que elijas, y la app explica por qué le tocó a cada closer. Al lead solo se le muestran horas en las que de verdad hay alguien libre.',
          specs: [
            { label: 'Por disponibilidad', value: 'Desempata por prioridad y por quién lleva más tiempo sin recibir' },
            { label: 'Equitativo', value: 'Nadie se adelanta más de 3 llamadas a los demás' },
            { label: 'Tope diario', value: 'Un máximo de llamadas por closer y por día' },
            { label: 'Cliente que vuelve', value: 'Se queda con su closer, también al reprogramar' },
            { label: 'Horarios libres', value: 'El horario del closer menos su Google Calendar y sus agendas' },
          ],
        },
      },
      {
        number: '4.2',
        label: 'Avisos y recordatorios',
        description: 'Confirmación y recordatorios al lead; aviso al closer y al setter.',
        detail: {
          title: 'Avisos y recordatorios',
          body: 'El lead recibe la confirmación y los recordatorios sin que nadie los mande a mano, y puede cambiar la hora o cancelar desde su enlace. Cada llamada entra a SellNode como una agenda más, con su embudo, su setter y sus UTM.',
          specs: [
            { label: 'Al lead', value: 'Confirmación por WhatsApp y correo; recordatorio 24 h y 1 h antes' },
            { label: 'Al equipo', value: 'Aviso al closer y al setter en la app, y por WhatsApp o correo' },
            { label: 'Reserva', value: 'Página pública, preguntas propias y enlace por setter' },
            { label: 'Videollamada', value: 'Google Meet, creada desde el Google del closer' },
          ],
        },
      },
    ],
  },
]

/** Rótulo del capítulo de venta y cobro, que son las cuatro secciones de producto de abajo. */
export const productChapter = {
  eyebrow: '06 — Venta y cobro',
}

export const featureSections: FeatureSectionData[] = [
  {
    kicker: 'Inteligencia de clientes',
    title: 'Tu cliente ya te dijo\ncómo venderle',
    description:
      'Cada llamada trae los dolores, las objeciones y las aspiraciones que tu cliente dice en voz alta. SellNode las extrae y las agrupa por oferta, para que el copy de tu embudo use las palabras del cliente y no las tuyas.',
    shot: {
      src: '/capturas/prod-clientes.webp',
      srcMovil: '/capturas/m-clientes.webp',
      alt: 'Inteligencia de clientes en SellNode: dolores y aspiraciones que dicen los prospectos en las llamadas, con cuántas veces se repite cada uno.',
      url: 'app.sell-node.com/inteligencia/clientes',
    },
    subFeatures: [
      {
        number: '5.1',
        label: 'Perfil del cliente',
        description: 'Dolores, aspiraciones y objeciones extraídos de cada llamada.',
        detail: {
          title: 'Perfil del cliente',
          body: 'Cada llamada de ventas contiene lo que tu cliente dice en voz alta: el problema que lo trajo, el resultado que espera, su disposición y su urgencia. Jarvis lo extrae y lo agrupa por oferta.',
          specs: [
            { label: 'Dolor dominante', value: 'El problema que tu cliente nombra primero en la llamada' },
            { label: 'Aspiración principal', value: 'Qué resultado espera obtener con tu solución' },
            { label: 'Disposición', value: 'Cómo llega al momento de la oferta' },
            { label: 'Urgencia', value: 'Qué tan cerca está de decidir' },
          ],
        },
      },
      {
        number: '5.2',
        label: 'Patrones de compra',
        description: 'Objeciones frecuentes, bloqueadores y señales de cierre.',
        detail: {
          title: 'Patrones de compra',
          body: 'SellNode agrupa las objeciones y las señales de cierre que se repiten entre llamadas, para que sepas qué objeción aparece antes de la oferta y en qué etapa se cae.',
          specs: [
            { label: 'Objeciones frecuentes', value: 'Las razones que más se repiten cuando no cierran' },
            { label: 'Bloqueador principal', value: 'El patrón que aparece en más ventas perdidas' },
            { label: 'Señales de cierre', value: 'Lo que dicen las llamadas que terminaron en venta' },
            { label: 'Segmentación', value: 'Filtro por oferta para comparar patrones entre productos' },
          ],
        },
      },
    ],
  },
  {
    kicker: 'Auditoría de llamadas',
    title: 'Cada llamada,\nauditada.',
    description:
      'Score por fase de la llamada, mapa con marcas de tiempo, el momento donde se puso en riesgo la venta y un plan de mejora por closer. Sin abrir una grabación.',
    shot: {
      src: '/capturas/prod-auditoria.webp',
      srcMovil: '/capturas/m-auditoria-mapa.webp',
      alt: 'Auditoría de una llamada en SellNode: el mapa de la llamada con el puntaje de cada fase y los insights clave.',
      url: 'app.sell-node.com/auditorias',
    },
    subFeatures: [
      {
        number: '6.1',
        label: 'Score por fase',
        description: 'Siete fases de la llamada, cada una con su puntaje.',
        detail: {
          title: 'Score por fase',
          body: 'Jarvis evalúa cada llamada en siete fases: apertura, descubrimiento, presentación, objeciones, cierre, control y evaluación de la oferta. Cada fase recibe su puntaje y la llamada un score general de 0 a 100.',
          specs: [
            { label: 'Fases', value: '7 fases evaluadas en cada llamada' },
            { label: 'Mapa de la llamada', value: 'Marcas de tiempo con el puntaje de cada tramo' },
            { label: 'Momento a revisar', value: 'El punto donde la venta se puso en riesgo' },
            { label: 'Criterios', value: 'Configurables por organización' },
          ],
        },
      },
      {
        number: '6.2',
        label: 'Seguimiento por closer',
        description: 'Fortalezas que se repiten, puntos a revisar y consistencia en el tiempo.',
        detail: {
          title: 'Seguimiento por closer',
          body: 'Cada closer tiene un perfil armado con sus auditorías: qué le funciona, qué conviene revisar y cómo se mueve su score entre períodos. El plan de mejora sale de sus propias llamadas, no de una plantilla.',
          specs: [
            { label: 'Fortalezas', value: 'Lo que se repite en sus llamadas cerradas' },
            { label: 'Puntos a revisar', value: 'Los tramos donde pierde control de la conversación' },
            { label: 'Plan de mejora', value: '3 acciones concretas, ordenadas por impacto' },
            { label: 'Consistencia', value: 'Score promedio por período, con su denominador' },
          ],
        },
      },
    ],
  },
  {
    kicker: 'Ventas, cobros y comisiones',
    title: 'Vendido y cobrado\nno son el mismo número.',
    description:
      'Ventas, cuotas, renovaciones y reembolsos, cada uno en su fecha. Comisiones que se calculan al registrar la venta y se desbloquean cuando el dinero entra. Aviso cuando una cuota vence.',
    shot: {
      src: '/capturas/prod-cobros.webp',
      srcMovil: '/capturas/m-cobros.webp',
      alt: 'Cartera de cobros de SellNode: total por cobrar, cartera vencida y el detalle de cada venta.',
      url: 'app.sell-node.com/ventas/cobros',
    },
    subFeatures: [
      {
        number: '7.1',
        label: 'Ventas y cobros',
        description: 'Cuotas, renovaciones, avisos de vencimiento y cartera.',
        detail: {
          title: 'Ventas y cobros',
          body: 'La venta guarda lo acordado; los pagos guardan lo que entró, cada uno en su fecha. Así la cartera es la diferencia entre los dos, y no una estimación.',
          specs: [
            { label: 'Estados de venta', value: 'Cobrada, en cuotas, pendiente, caída, reembolsada' },
            { label: 'Avisos', value: 'Al equipo, por WhatsApp: pagos, cuotas y seguimientos' },
            { label: 'Cartera', value: 'Pendiente de cobro por closer y por período' },
            { label: 'Recurrencia', value: 'Renovaciones y pagos periódicos' },
          ],
        },
      },
      {
        number: '7.2',
        label: 'Comisiones',
        description: 'Cálculo al registrar la venta y liquidaciones parciales.',
        detail: {
          title: 'Comisiones',
          body: 'Cada venta genera la comisión del closer y la del setter al registrarse. Una comisión puede liquidarse en partes, y queda el registro de cuánto se pagó en cada liquidación.',
          specs: [
            { label: 'Cálculo', value: 'Al registrar la venta, según el porcentaje configurado' },
            { label: 'Liquidaciones', value: 'Parciales o totales, con PDF descargable' },
            { label: 'Estados', value: 'Ganada, bloqueada mientras el cobro no entra, liquidada' },
            { label: 'Visibilidad', value: 'Cada closer ve sus propias comisiones' },
          ],
        },
      },
    ],
  },
  {
    kicker: 'Analítica',
    title: 'Dos embudos. El mismo volumen.\nDistinto cobro.',
    description:
      'Compara embudos, closers y duplas en el mismo período. La tasa de cierre dice sobre qué llamadas se calculó, y cada cifra se puede abrir hasta la venta que la originó.',
    shot: {
      src: '/capturas/prod-analitica.webp',
      srcMovil: '/capturas/m-analitica.webp',
      alt: 'Analítica de SellNode: resumen ejecutivo del mes con revenue, cash collected, tasa de cierre y comparación con el período anterior.',
      url: 'app.sell-node.com/ventas/analitica',
    },
    subFeatures: [
      {
        number: '8.1',
        label: 'Tablero y métricas',
        description: 'Vendido, cobrado, tasa de cierre y comparación entre closers.',
        detail: {
          title: 'Tablero y métricas',
          body: 'El período que elijas, con el mismo corte en todas las pantallas. Cada cifra se puede abrir hasta la venta o la llamada que la originó.',
          specs: [
            { label: 'Salud financiera', value: 'Vendido, cobrado, pendiente y ventas caídas' },
            { label: 'Ejecución comercial', value: 'Llamadas, auditorías y score promedio del período' },
            { label: 'Tasa de cierre', value: 'Dice siempre sobre qué llamadas se calculó' },
            { label: 'Filtros', value: 'Por fecha, closer, embudo y tipo de venta' },
          ],
        },
      },
      {
        number: '8.2',
        label: 'Agendas',
        description: 'Calend-Fy, Google Calendar, seguimientos y ausencias.',
        detail: {
          title: 'Agendas',
          body: 'Las llamadas entran desde Calend-Fy, desde Google Calendar o desde Calendly, cada una con su embudo y su setter. Los seguimientos quedan programados con su canal, y las ausencias se registran para poder comparar setters.',
          specs: [
            { label: 'Google Calendar', value: 'Sincronización en los dos sentidos' },
            { label: 'Seguimientos', value: 'Programados por canal: WhatsApp, llamada o correo' },
            { label: 'Recordatorios', value: 'Al lead y al equipo, con Calend-Fy' },
            { label: 'Ausencias', value: 'Registro y comparación de asistencia por setter' },
          ],
        },
      },
    ],
  },
]

/**
 * Capítulo 05 — Jarvis, el asistente. Las preguntas y respuestas de la demo
 * viven en productDemo.ts.
 *
 * ⚠️ Sin grandilocuencia: la guía prohíbe «IA revolucionaria» y «la IA sabe
 * exactamente por qué perdiste». Lo que se promete es lo que hace: consultar
 * tus datos y decir qué midió.
 */
export const jarvisChapter = {
  eyebrow: '07 — Pregúntale a tus datos',
  title: 'Pregunta en español.\nJarvis responde con tus números.',
  body:
    'Jarvis es el asistente de SellNode. Consulta tus ventas, tus llamadas auditadas y tu equipo, y contesta diciendo qué midió y sobre qué período. Si la respuesta está en una pantalla, te lleva a ella.',
}

/** Capítulo 06 — la metodología. Mantener siempre el orden: comprender, implementar, acompañar. */
export const method = {
  eyebrow: '08 — Cómo trabajamos',
  title: 'Instalar el software no es el trabajo.\nEs trabajar contigo hasta que tu operación esté adentro.',
  subtitle:
    'Control Comercial 360: comprende tu operación, organiza tus datos y acompaña a tu equipo para gestionar con mayor claridad. Nuestro equipo trabaja con el tuyo: entendemos tu operación, la configuramos contigo y te acompañamos para que tengas todo al día.',
  pillars: [
    {
      tag: '01',
      title: 'Diagnóstico del funnel',
      body: 'Antes de configurar nada miramos tu producto, tus etapas, cómo intervienen setters y closers, dónde vive hoy cada dato y qué necesita ver tu director comercial. Una operación con dos embudos y tres closers no necesita lo mismo que una con cinco.',
    },
    {
      tag: '02',
      title: 'Implementación y adopción',
      body: 'Configuramos según el diagnóstico y capacitamos por rol: el closer registra ventas, el setter trabaja agendas, el director consulta el período. El objetivo es que tu equipo esté registrando su operación en menos de 8 días.',
    },
    {
      tag: '03',
      title: 'Acompañamiento y optimización',
      body: 'Hablamos contigo al menos cada quince días para resolver dudas, detectar necesidades nuevas y enseñarte funciones que todavía no usas. Soporte por WhatsApp, con gente de tu industria y en tu idioma.',
    },
  ],
}

/** Capítulo 07 — los titulares. Las filas salen de shared.ts, que comparte con /demo. */
export const replace = {
  eyebrow: '09 — Lo que dejas de pagar',
  title: 'Una suscripción por cada parte del negocio,\ny ninguna habla con las otras.',
  subtitle: 'SellNode se queda con el trabajo de todas. Con las que quieras conservar, se conecta.',
}

/**
 * Capítulo 08 — las objeciones reales del cliente, con la respuesta que la guía
 * pide: mostrar, no prometer. No nombramos al competidor: la pelea es contra
 * las alternativas que el cliente ya usa.
 */
export const objections = {
  eyebrow: '10 — Lo que ya probaste',
  title: 'El problema no es que esas herramientas sean malas.',
  subtitle:
    'Es que terminas pagando con tiempo y mantenimiento el trabajo de adaptarlas a tu operación.',
  items: [
    {
      title: '«Meta ya me dice el CPL.»',
      body: 'Te dice cuánto cuesta un registro. No te dice cuántos de esos registros calificaron, asistieron, compraron y terminaron de pagar. Esa parte vive en tu formulario, tu agenda y tus cobros.',
    },
    {
      title: '«Ya usamos GoHighLevel.»',
      body: 'Sirve para contactos y automatizaciones. No está pensado para una operación de setters y closers high ticket: la atribución por embudo y las comisiones las terminas armando aparte.',
    },
    {
      title: '«Tenemos todo en Airtable.»',
      body: 'Funciona mientras alguien lo mantenga. Cuando suman embudos, vendedores y llamadas, las fórmulas y las versiones del archivo se vuelven el trabajo.',
    },
    {
      title: '«Lo construimos con IA.»',
      body: 'Un prototipo que muestra datos no es un sistema con permisos, excepciones, volumen y métricas bien calculadas. Y construirlo lo paga tu equipo con su tiempo.',
    },
    {
      title: '«Mi director hace los reportes.»',
      body: 'Entonces tu director dedica la semana a recopilar en vez de analizar. El costo de esas horas es el que conviene comparar.',
    },
    {
      title: '«Mi equipo no va a registrar.»',
      body: 'Es la objeción más razonable de todas. Por eso la capacitación es por rol y el acompañamiento del primer mes va incluido.',
    },
  ],
}

/** Capítulo 09 — cualificación. Decir para quién no es también vende. */
export const fit = {
  eyebrow: '11 — Si encaja o no',
  title: 'No es para todos,\ny conviene saberlo antes de la llamada.',
  yes: {
    title: 'Encaja si',
    items: [
      'Vendes programas, mentorías o cursos online de alto valor',
      'Captas con anuncios en Meta, webinars o lanzamientos',
      'Vendes por llamada con setters y closers, o directo con Stripe, Whop o Hotmart',
      'Ya inviertes en pauta y necesitas saber qué anuncio trae dinero cobrado',
      'Tienes más de un embudo o más de un lanzamiento al año',
      'Estás dispuesto a que tu equipo registre en un mismo sitio',
    ],
  },
  no: {
    title: 'No encaja si',
    items: [
      'Estás empezando y todavía no vendes de forma constante',
      'Buscas un CRM básico para unos pocos contactos',
      'Tu pauta está en Google o TikTok: por ahora, la conexión de anuncios es con Meta',
      'Esperas que el software ordene la operación sin que nadie cambie cómo registra',
    ],
  },
}

/** Capítulo 10 — precio. Las cifras salen de site.ts; acá sólo va el copy. */
export const pricingCopy = {
  eyebrow: '12 — Precio',
  title: 'No es una licencia.\nEs la implementación y el acompañamiento.',
  body:
    'El pago inicial cubre el diagnóstico, la configuración de tu operación y la capacitación de tu equipo. La mensualidad es la plataforma, el acompañamiento cada quince días y el soporte por WhatsApp.',
  /** Rótulo y nota de la tarjeta de precio. Hay un solo plan. */
  planLabel: 'Un solo plan',
  planNote: 'Todos los módulos, para todo tu equipo. Usuarios ilimitados.',
  includes: [
    {
      title: 'Todos los módulos',
      desc: 'Anuncios y tracking, formularios, páginas, email, webinars, Calend-Fy, CRM de llamadas, auditorías, cobros, comisiones, finanzas y entrega de servicio. Email y Jarvis tienen un cupo mensual.',
    },
    {
      title: 'Diagnóstico de tu operación',
      desc: 'Revisamos tu pauta, tus embudos, tu equipo y dónde vive hoy cada dato antes de configurar nada.',
    },
    {
      title: 'Configuración y capacitación',
      desc: 'Conectamos tu cuenta de Meta y tus pagos, armamos roles, ofertas, embudos y formularios, y entrenamos por rol.',
    },
    {
      title: 'Acompañamiento cada quince días',
      desc: 'Contacto periódico para resolver dudas, detectar necesidades nuevas y enseñar lo que no usas.',
    },
    {
      title: 'Soporte por WhatsApp',
      desc: 'Con gente que conoce tu industria y en tu idioma. Sin tiquetes ni formularios.',
    },
    {
      title: 'Actualizaciones incluidas',
      desc: 'Las funciones nuevas entran sin costo adicional y sin migraciones de tu parte.',
    },
  ],
}

/**
 * Lo que te ahorras: lo que cuesta armar lo mismo con herramientas sueltas.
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
  eyebrow: 'Lo que te ahorras',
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
  title: 'Sigue cada venta hasta el cobro.',
  subtitle:
    'En la demo vemos tu propio negocio: tu pauta, tus embudos y tu equipo, qué se centraliza, qué se conecta y qué necesitas para registrarlo. Si no encaja, es mejor saberlo en esa llamada.',
  ctaSub: ctaDiagnostic,
}

/**
 * Las pantallas del hero: capturas REALES de la app (no recreaciones; en móvil, la app en su vista de teléfono) con los
 * datos de ejemplo de «Academia Norte», todas del mismo período. Cada pestaña
 * trae el aviso de lo que «acaba de pasar» ahí, hecho con código para poder
 * traducirlo y cambiarlo sin volver a capturar. Cada aviso cuenta algo que está
 * en los datos de esa captura.
 */
export const heroShots = {
  badge: 'Demo',
  caption: 'Capturas de la app. Datos de ejemplo, del 1 al 14 de noviembre.',
  tabs: [
    {
      id: 'tablero',
      label: 'Tablero',
      url: 'app.sell-node.com/dashboard',
      src: '/capturas/hero-tablero.webp',
      srcMovil: '/capturas/m-tablero.webp',
      alt: 'Tablero de SellNode: ventas, cobrado del mes y embudo, con datos de ejemplo.',
      toast: { title: 'Venta registrada', body: 'Laura M. cerró Programa intensivo', amount: '+$3,500' },
    },
    {
      id: 'llamadas',
      label: 'Llamadas',
      url: 'app.sell-node.com/llamadas',
      src: '/capturas/hero-llamadas.webp',
      srcMovil: '/capturas/m-llamadas.webp',
      alt: 'Llamadas de SellNode: 96 llamadas del mes, con su closer, su grabación y su resultado.',
      toast: { title: 'Llamada registrada', body: 'Julián S. con Laura M. · Venta' },
    },
    {
      id: 'cobros',
      label: 'Cobros',
      url: 'app.sell-node.com/ventas/cobros',
      src: '/capturas/hero-cobros.webp',
      srcMovil: '/capturas/m-cobros.webp',
      alt: 'Cartera de cobros de SellNode: total por cobrar, cartera vencida y el detalle de cada venta.',
      toast: { title: 'Cuota cobrada', body: 'Carla P. pagó Mentoría', amount: '+$800' },
    },
    {
      id: 'auditoria',
      label: 'Auditoría',
      url: 'app.sell-node.com/auditorias',
      src: '/capturas/hero-auditoria.webp',
      srcMovil: '/capturas/m-auditoria.webp',
      alt: 'Auditoría de una llamada en SellNode: score general y puntaje de cada fase.',
      toast: { title: 'Llamada auditada', body: 'Bruno I. · score 81 de 100' },
    },
  ],
} as const

export type HeroShotId = (typeof heroShots.tabs)[number]['id']
