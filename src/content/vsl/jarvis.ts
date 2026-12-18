/**
 * Jarvis en versión clara, para el video (bloque C11 del guion: «¿Necesitas un
 * dato puntual? No pides un reporte: se lo preguntas a Jarvis»).
 *
 * Las respuestas no se generan: están escritas con los mismos datos de ejemplo
 * del resto de la demo, y cuadran con ellos:
 *   - Resumen: 84,500 vendidos, 52,300 cobrados, 32,200 por cobrar, 4,100 en mora
 *   - Mora: las tres cuotas vencidas de Cobros (Ramiro S. 1,100 · Diego F. 1,500 ·
 *     Lucía B. 1,500 = 4,100)
 *   - Equipo: 128 agendas, 96 llamadas, 24 ventas
 *   - Objeciones: 22, 17 y 11 menciones en 96 llamadas (13 de 58 en Mentoría)
 *   - Auditorías: la fase de objeciones es la de menor puntaje (63 de 100)
 */
export const jarvisVsl = {
  title: 'Asistente',
  sub: 'Pregúntale a tus datos, en español',
  name: 'Jarvis',
  questionsLabel: 'Preguntas de ejemplo',
  placeholder: 'Escribe tu pregunta…',
  consulting: 'Consultando',
  consultedLabel: 'Consultó',
  note: 'Respuestas con los datos de demostración.',
  questions: [
    {
      id: 'por-cobrar',
      question: '¿Cuánto tengo por cobrar este mes?',
      consulted: 'Cobros · cartera del período',
      intro: 'Tienes $32,200 por cobrar de lo que vendiste este mes.',
      points: [
        '$28,100 están al día: son cuotas que todavía no vencen.',
        '$4,100 están en mora, en 3 cuotas vencidas.',
        'La más antigua es la de Ramiro S.: $1,100, con 25 días de atraso.',
      ],
      closing: 'Tu equipo ya tiene el recordatorio de las tres. Si quieres, te abro la cartera.',
      actions: ['Ver cartera', 'Ver cuotas vencidas'],
    },
    {
      id: 'resumen',
      question: '¿Cómo vamos este mes?',
      consulted: 'Resumen del período',
      intro: 'Este mes llevas $84,500 vendidos y $52,300 cobrados.',
      points: [
        '128 agendas y 96 llamadas realizadas: 75 % de show up.',
        '24 ventas: 25 % de cierre sobre las llamadas realizadas.',
        'Frente al período anterior, vendes 18 % más y cobras 16 % más.',
      ],
      closing: 'Lo que más empuja el mes es el lanzamiento de noviembre.',
      actions: ['Ver analítica', 'Ver cobros'],
    },
    {
      id: 'objeciones',
      question: '¿Qué objeciones aparecen más?',
      consulted: 'Auditorías · 96 llamadas',
      intro: 'Tres objeciones se repiten en las 96 llamadas auditadas del mes:',
      points: [
        '«Tengo que consultarlo con mi pareja», en 22 llamadas.',
        '«Ahora no tengo el dinero», en 17 llamadas.',
        '«Ya probé un curso y no funcionó», en 11 llamadas.',
      ],
      closing: 'La primera pesa más en Mentoría 12 semanas: aparece en 13 de sus 58 llamadas.',
      actions: ['Ver patrones'],
    },
    {
      id: 'entrenar',
      question: '¿Qué debería entrenar con mi equipo?',
      consulted: 'Auditorías del período',
      intro: 'La fase de objeciones es la de menor puntaje del equipo: 63 de 100.',
      points: [
        'En varias llamadas el presupuesto aparece después de la oferta.',
        'Cuando se pregunta antes, la fase de objeciones puntúa más alto.',
      ],
      closing: 'Para practicar: preguntar por el presupuesto antes de presentar la oferta.',
      actions: ['Ver auditorías'],
    },
  ],
} as const
