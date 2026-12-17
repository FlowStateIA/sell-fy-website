import { motion } from 'framer-motion'

import { hero } from '../content/home'
import { motion as mo, onDark, space, tok, type } from '../lib/theme'
import { HeroModules } from './HeroModules'
import { Pill } from './ui'

/**
 * Hero. Marfil, centrado y con el titular a dos tonos: la pregunta entera se
 * lee, pero la parte que importa —lo que el dueño no puede contestar hoy— queda
 * en tinta plena y el resto un tono abajo.
 *
 * Detrás hay manchas de rojo de marca, niebla y blanco, además de la retícula y
 * el grano. Las manchas no son decoración suelta: son lo que el cristal líquido
 * de la barra, la cápsula y las pestañas refracta. Sin ellas, el cristal sobre
 * marfil liso no se vería.
 */
export function Hero() {
  const [before, after] = hero.headline.split(hero.headlineEmphasis)

  return (
    <section
      className="relative grain"
      data-tone="light"
      style={{
        paddingTop: 'clamp(104px, 12vw, 128px)',
        paddingBottom: 28,
        overflow: 'hidden',
        backgroundColor: tok.page,
      }}
    >
      {/* Manchas de color: lo que refracta el cristal. El rojo queda detrás de la
          ventana de producto, que es lo que tiene que parecer encendido. */}
      <div
        className="blob"
        style={{
          width: 'min(760px, 90vw)',
          height: 'min(560px, 70vw)',
          left: '50%',
          top: '58%',
          marginLeft: 'min(-380px, -45vw)',
          background: 'radial-gradient(closest-side, rgba(236,60,50,0.30), rgba(236,60,50,0.08) 60%, transparent)',
        }}
      />
      <div
        className="blob"
        style={{
          width: 'min(620px, 80vw)',
          height: 'min(620px, 80vw)',
          left: '-8%',
          top: '-6%',
          background: 'radial-gradient(closest-side, rgba(236,60,50,0.13), rgba(236,60,50,0) 72%)',
          animationDuration: '32s',
        }}
      />
      <div
        className="blob"
        style={{
          width: 'min(540px, 70vw)',
          height: 'min(540px, 70vw)',
          right: '-6%',
          top: '4%',
          background: 'radial-gradient(closest-side, rgba(255,255,255,1), rgba(255,255,255,0) 70%)',
          animationDuration: '29s',
          animationDelay: '-9s',
        }}
      />
      {/* Retícula */}
      <div
        className="absolute inset-x-0 top-0 grid-bg pointer-events-none"
        style={{ height: 'clamp(420px, 70vh, 760px)' }}
      />

      <div
        className="relative mx-auto px-6 flex flex-col items-center text-center"
        style={{ maxWidth: space.maxWidth }}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, ease: mo.ease }}
        >
          <Pill>{hero.eyebrow}</Pill>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.08, ease: mo.ease }}
          style={{
            ...type.display,
            fontSize: 'clamp(33px, 5.2vw, 62px)',
            marginTop: 28,
            maxWidth: 1120,
            color: onDark.secondary,
            textWrap: 'balance',
          }}
        >
          {before}
          {/* En escritorio, dos renglones: uno por tono. En pantallas angostas fluye. */}
          <span className="lg:whitespace-nowrap" style={{ color: onDark.primary }}>{hero.headlineEmphasis}</span>
          <span className="lg:block">{after}</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.16, ease: mo.ease }}
          style={{ ...type.lead, fontSize: 'clamp(15px, 4.1vw, 16.5px)', lineHeight: 1.64, marginTop: 'clamp(18px, 4vw, 26px)', maxWidth: 620, color: onDark.secondary }}
        >
          {hero.subheadline}
        </motion.p>

        {/* Sin botón acá (decisión del dueño, 2026-12-17): «Agendar demo» ya está
            en la barra, que no se va de la pantalla. Queda la línea de respaldo. */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: mo.base, delay: 0.24, ease: mo.ease }}
          style={{ marginTop: 14, fontSize: 13, color: onDark.tertiary, maxWidth: 440 }}
        >
          {hero.ctaSub}
        </motion.p>

        {/* El producto: un módulo por pestaña, cada uno con su escena animada. */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.32, ease: mo.ease }}
          className="w-full"
          style={{ marginTop: 'clamp(30px, 4.5vw, 48px)' }}
        >
          <HeroModules />
        </motion.div>
      </div>
    </section>
  )
}
