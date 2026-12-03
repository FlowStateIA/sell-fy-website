/**
 * Páginas que pide el Marketplace de Zoom para revisar la app «SellNode»
 * (2-dic-2026): soporte con horario y tiempo de primera respuesta, y una guía
 * en nuestro dominio que diga cómo agregar, usar y quitar la app y qué pasa
 * con los datos al quitarla.
 *
 * ⚠️ Lo que dicen estas páginas es un compromiso que el revisor de Zoom prueba:
 * si cambia el horario, el correo o lo que se borra al desinstalar, se cambia
 * acá en el mismo momento. Plan vivo: docs/webinars/plan-zoom-app-review.md
 * en el repo de la app.
 *
 * La guía va en inglés y en español: la lee el revisor de Zoom (en inglés) y la
 * lee el cliente (en español).
 */

export const SUPPORT_EMAIL = 'operaciones@flow-state.com.co'
export const SUPPORT_WHATSAPP_DISPLAY = '+57 305 331 2073'
export const SUPPORT_WHATSAPP_URL = 'https://wa.me/573053312073'

export const supportContent = `Estamos para ayudarte con SellNode y con sus integraciones, incluida la app de SellNode para Zoom.

HORARIO
Lunes a viernes, hora de Colombia (UTC−5). Sin atención los sábados, domingos ni festivos de Colombia.

TIEMPO DE RESPUESTA
Te respondemos por primera vez en máximo 24 horas dentro de ese horario. Si escribes un viernes por la tarde o un fin de semana, la respuesta llega el siguiente día hábil.

CÓMO CONTACTARNOS
Correo: ${SUPPORT_EMAIL}
WhatsApp: ${SUPPORT_WHATSAPP_DISPLAY}
Dentro de SellNode: menú lateral → Soporte → «Nuevo ticket». Queda registrado y ves la respuesta en el mismo lugar.

Para ayudarte más rápido, cuéntanos el nombre de tu empresa en SellNode, qué estabas haciendo y qué esperabas que pasara. Si puedes, agrega una captura de pantalla.

Privacidad y datos personales: privacidad@sell-fy.app (ver la Política de Privacidad).
Guía de la app para Zoom: sell-node.com/zoom


SUPPORT (ENGLISH)

Hours: Monday to Friday, Colombia time (UTC−5). Closed on weekends and Colombian public holidays.
First response: within 24 hours during business days.
Email: ${SUPPORT_EMAIL}
WhatsApp: ${SUPPORT_WHATSAPP_DISPLAY}
Inside SellNode: side menu → Soporte → «Nuevo ticket».
Privacy requests: privacidad@sell-fy.app
Zoom app guide: sell-node.com/zoom`

export const zoomGuideContent = `The SellNode app for Zoom brings the attendance of your Zoom sales classes (webinars) into SellNode: how many people attended, the peak of people at the same time, how many were still there when you presented the offer, and which of your registrants attended. The app is read-only: it never creates, changes or deletes anything in your Zoom account.


REQUIREMENTS

• A Zoom Pro plan or higher. Participant reports are a paid Zoom feature. For Zoom Webinars you also need the Webinars add-on.
• A Zoom account admin (or owner) to add the app. The app reads account-level reports, so only an admin can authorize it.
• A SellNode account with the Webinars module. In SellNode, the owner, an admin or the trafficker can connect Zoom.


ADDING THE APP

1. Sign in to SellNode (app.sell-node.com).
2. Go to Marketing → Webinars and open a launch.
3. Open the Resultados tab. In the attendance section, click «Conectar con Zoom».
4. Zoom opens. Sign in with your Zoom admin account, review the permissions and click «Allow».
5. You return to SellNode and the attendance section says «Conectado».

You can also start from the Zoom App Marketplace: search for «SellNode», click «Visit Site to Add» and follow the steps above.

Permissions the app asks for (all read-only):
• View past meeting instances and past webinar instances: to pick the right session when you reuse the same Zoom link every week.
• View meeting participant reports and webinar participant reports: to read who joined, with their join and leave times.


USING THE APP

1. In the launch, add a class (date and time) and, inside it, a room with platform «Zoom».
2. Paste the link of the Zoom meeting or webinar of that class in the room.
3. When the class ends, SellNode brings the attendance by itself. Zoom takes a while to prepare its report, so it usually shows up within the hour. If you are in a hurry, click «Traer de Zoom» in the room.
4. You will see attendees, peak and people present at the offer for each class. In «Por página» (by page), SellNode matches the attendees' emails with the people who registered through your SellNode forms, so you know which ad or landing page brings people who actually attend.

Tip: ask for registration in your Zoom meeting. Without it, Zoom does not send attendees' emails and SellNode can only count them, not match them with your registrants.

SellNode only reads the meetings and webinars that you link to a class. It does not access recordings, chat, contacts or other meetings of your account.


REMOVING THE APP

From SellNode: in the attendance section, click «Desconectar Zoom» and confirm.
From Zoom: sign in to marketplace.zoom.us with your admin account → Manage → Added Apps → SellNode → Remove.

Either way you can connect again at any time by following «Adding the app».


WHAT HAPPENS TO YOUR DATA WHEN YOU REMOVE THE APP

• SellNode deletes the access it had to your Zoom account (the authorization tokens) right away.
• SellNode deletes every participant record that came from Zoom: names, emails and join and leave times.
• The totals of each class stay (number of attendees, peak and present at the offer), because they are numbers about the class and not data about a person.
• Attendance that you uploaded from a file or typed by hand in SellNode is not affected.

To ask for any other deletion, write to privacidad@sell-fy.app. See our Privacy Policy at sell-node.com/privacidad.


SUPPORT

Monday to Friday, Colombia time (UTC−5). First response within 24 hours.
Email: ${SUPPORT_EMAIL} · WhatsApp: ${SUPPORT_WHATSAPP_DISPLAY}
More at sell-node.com/soporte


────────────────────────────


GUÍA EN ESPAÑOL

La app de SellNode para Zoom trae a SellNode la asistencia de tus clases de venta (webinars) en Zoom: cuántas personas entraron, el pico de personas al mismo tiempo, cuántas seguían cuando presentaste la oferta y cuáles de tus registrados asistieron. La app solo lee: nunca crea, cambia ni borra nada en tu Zoom.

Requisitos
• Plan de Zoom Pro o superior (los reportes de participantes son de pago; para Zoom Webinars, además el complemento de Webinars).
• Que la agregue un administrador (o el dueño) de la cuenta de Zoom.
• En SellNode, el módulo de Webinars. Puede conectar Zoom el dueño, un admin o el trafficker.

Agregar la app
1. Entra a SellNode (app.sell-node.com).
2. Ve a Marketing → Webinars y abre un lanzamiento.
3. Abre la pestaña Resultados y, en la sección de asistencia, pulsa «Conectar con Zoom».
4. Se abre Zoom: entra con tu cuenta de administrador, revisa los permisos y pulsa «Allow».
5. Vuelves a SellNode y la sección de asistencia dice «Conectado».

Usar la app
1. En el lanzamiento, agrega una clase (fecha y hora) y, dentro, una sala con plataforma «Zoom».
2. Pega en la sala el link de la reunión o del webinar de Zoom de esa clase.
3. Al terminar la clase, SellNode trae la asistencia solo. Zoom tarda un rato en armar su reporte, así que suele aparecer dentro de la hora. Si tienes prisa, pulsa «Traer de Zoom» en la sala.
4. Verás asistentes, pico y presentes a la oferta de cada clase. En «Por página», SellNode cruza los correos de los asistentes con los registrados de tus formularios de SellNode.

Consejo: pide registro en tu reunión de Zoom. Sin registro, Zoom no manda los correos y SellNode solo puede contar a los asistentes, no cruzarlos con tus registrados.

Quitar la app
Desde SellNode: en la sección de asistencia, pulsa «Desconectar Zoom» y confirma.
Desde Zoom: entra a marketplace.zoom.us con tu cuenta de administrador → Manage → Added Apps → SellNode → Remove.
Puedes volver a conectarla cuando quieras.

Qué pasa con tus datos al quitarla
• SellNode borra de inmediato el acceso que tenía a tu Zoom.
• Borra todos los registros de participantes que vinieron de Zoom: nombres, correos y horas de entrada y salida.
• Se quedan los totales de cada clase (asistentes, pico y presentes a la oferta), porque son cifras de la clase y no datos de una persona.
• No toca la asistencia que subiste desde un archivo o anotaste a mano.

Soporte: lunes a viernes, hora de Colombia. Primera respuesta en máximo 24 horas. ${SUPPORT_EMAIL} · WhatsApp ${SUPPORT_WHATSAPP_DISPLAY}.`
