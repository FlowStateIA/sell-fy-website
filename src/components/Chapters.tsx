import { jarvisChapter, mechanism, method, objections, problem } from '../content/home'
import { Chapter, ChapterGrid } from './ChapterKit'
import { JarvisDemo } from './JarvisDemo'
import { SaleJourney } from './SaleJourney'

/**
 * Los capítulos de la home que son encabezado más una pieza.
 *
 * El orden pone primero qué hace la herramienta —una venta seguida paso a
 * paso— y después por qué importa. El tono alterna a propósito: los cortes en
 * marfil y en tinta caen donde el argumento cambia de tema.
 */

/** 02 — qué hace: una venta, del anuncio al tablero. En tinta. */
export function HowItConnects() {
  return (
    <Chapter id="recorrido" shadeIndex={1} eyebrow={mechanism.eyebrow} title={mechanism.title} body={mechanism.body}>
      <SaleJourney />
    </Chapter>
  )
}

/** 03 — por qué importa: el dolor como cadena, que termina en la tarjeta roja. */
export function Problem() {
  return (
    <Chapter tone="light" eyebrow={problem.eyebrow} title={problem.title} body={problem.body}>
      <ChapterGrid items={problem.steps} cols={4} accentLast />
    </Chapter>
  )
}

/** 04 — Jarvis: preguntas en español, respuestas con los datos de la operación. */
export function AskJarvis() {
  return (
    <Chapter eyebrow={jarvisChapter.eyebrow} title={jarvisChapter.title} body={jarvisChapter.body}>
      <JarvisDemo />
    </Chapter>
  )
}

/** 05 — Control Comercial 360. Mantener el orden: comprender, implementar, acompañar. */
export function Method() {
  return (
    <Chapter tone="light" eyebrow={method.eyebrow} title={method.title} body={method.subtitle}>
      <ChapterGrid items={method.pillars} cols={3} />
    </Chapter>
  )
}

/** 06 — las objeciones reales, contestadas mostrando y no prometiendo. En tinta. */
export function Objections() {
  return (
    <Chapter
      shadeIndex={2}
      eyebrow={objections.eyebrow}
      title={objections.title}
      body={objections.subtitle}
    >
      <ChapterGrid items={objections.items} cols={3} />
    </Chapter>
  )
}
