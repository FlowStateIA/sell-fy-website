import { jarvisChapter, mechanism, method } from '../content/home'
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

/** Qué hace: una venta, del anuncio al tablero. En tinta. */
export function HowItConnects() {
  return (
    <Chapter id="recorrido" shadeIndex={1} eyebrow={mechanism.eyebrow} title={mechanism.title}>
      <SaleJourney />
    </Chapter>
  )
}

/** Jarvis: preguntas en español, respuestas con los datos de la operación. */
export function AskJarvis() {
  return (
    <Chapter eyebrow={jarvisChapter.eyebrow} title={jarvisChapter.title} body={jarvisChapter.body}>
      <JarvisDemo />
    </Chapter>
  )
}

/** Control Comercial 360. Mantener el orden: comprender, implementar, acompañar. */
export function Method() {
  return (
    <Chapter tone="light" eyebrow={method.eyebrow} title={method.title}>
      <ChapterGrid items={method.pillars} cols={3} />
    </Chapter>
  )
}
