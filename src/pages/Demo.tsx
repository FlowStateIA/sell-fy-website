import { useState, type CSSProperties, type ReactNode } from 'react'
import { motion } from 'framer-motion'
import {
  Brain,
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  GraduationCap,
  Megaphone,
  Puzzle,
  Radar,
  Users,
  X,
} from 'lucide-react'

import logoImg from '../assets/sellnode-logo-inversa.svg'
import { ChapterGrid, DemoCta } from '../components/ChapterKit'
import { IntegrationsMarquee } from '../components/IntegrationsMarquee'
import { SavingsTable } from '../components/SavingsTable'
import { ReplaceGrid } from '../components/ReplaceGrid'
import { Button, Label, TwoTone } from '../components/ui'
import { DEMO_URL, COPYRIGHT } from '../content/site'
import { CTA_LABEL, CTA_LABEL_SHORT } from '../content/home'
import { ctaDiagnostic } from '../content/shared'
import type { PainIcon, PlanOffer } from '../content/demo'
import {
  LOOM_VIDEO_ID,
  hero,
  covers,
  metrics,
  forWho,
  includes,
  centralize,
  how,
  pricing,
  costComparison,
  testimonials,
  guarantee,
  finalCta,
} from '../content/demo'
import { color, motion as mo, onDark, onLight, radius, shade, space, type } from '../lib/theme'
import { ToneContext, palette, type Tone } from '../lib/tone'

/**
 * Landing de embudo (/demo). Página de conversión: sin navegación, un solo
 * objetivo — agendar. Igual que la home, todo botón lleva a agendar la llamada
 * (Calend-Fy); la página no enlaza a ningún checkout.
 *
 * Usa el mismo sistema visual que la home (src/lib/theme.ts): paleta del manual,
 * dos pesos de fuente, y secciones que alternan tinta y marfil.
 */

/* ─────────────────────────── Primitivas ─────────────────────────── */

function SectionTitle({
  children,
  max = 800,
  center = false,
  tone = 'dark',
}: {
  children: string
  max?: number
  center?: boolean
  tone?: Tone
}) {
  return (
    <h2
      style={{
        ...(type.h2 as CSSProperties),
        fontSize: 'clamp(27px, 3.5vw, 42px)',
        maxWidth: center ? undefined : max,
        whiteSpace: 'pre-line',
        textWrap: 'balance',
      }}
    >
      <TwoTone text={children} light={tone === 'light'} />
    </h2>
  )
}

function SectionLead({
  children,
  max = 640,
  tone = 'dark',
}: {
  children: ReactNode
  max?: number
  tone?: Tone
}) {
  return (
    <p
      style={{
        ...(type.lead as CSSProperties),
        color: palette(tone).secondary,
        marginTop: 18,
        maxWidth: max,
      }}
    >
      {children}
    </p>
  )
}

const PAIN_ICONS = {
  puzzle: Puzzle,
  radar: Radar,
  users: Users,
  brain: Brain,
  graduation: GraduationCap,
  clock: Clock,
} as const

function PainIconChip({ name }: { name: PainIcon }) {
  const Icon = PAIN_ICONS[name]
  return (
    <div
      className="flex items-center justify-center flex-shrink-0"
      style={{
        width: 38,
        height: 38,
        borderRadius: radius.sm,
        border: '1px solid rgba(236,60,50,0.26)',
        backgroundColor: 'rgba(236,60,50,0.08)',
      }}
    >
      <Icon size={18} strokeWidth={1.7} color={color.red} />
    </div>
  )
}

/** Sección de la página. En marfil cuando `tone="light"`, igual que en la home. */
function Section({
  children,
  id,
  tone = 'dark',
  shadeIndex = 0,
}: {
  children: ReactNode
  id?: string
  tone?: Tone
  /** Cuál de los tonos oscuros usa la sección, para que dos seguidas no se fundan. */
  shadeIndex?: 0 | 1 | 2
}) {
  const light = tone === 'light'
  return (
    <ToneContext.Provider value={tone}>
      <section
        id={id}
        style={{
          padding: `${space.sectionTight} 0`,
          backgroundColor: light ? color.ivory : shade[shadeIndex],
          color: palette(tone).primary,
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: mo.base, ease: mo.ease }}
          className="mx-auto px-6"
          style={{ maxWidth: space.maxWidth }}
        >
          {children}
        </motion.div>
      </section>
    </ToneContext.Provider>
  )
}

/* ─────────────────────────── Header sin navegación ─────────────────────────── */

function DemoHeader() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-5" style={{ paddingTop: 14 }}>
      <div
        className="glass mx-auto flex items-center justify-between"
        style={{
          maxWidth: space.maxWidth + 24,
          height: 62,
          padding: '0 11px 0 20px',
          borderRadius: radius.xl,
          backgroundColor: 'rgba(14,15,16,0.72)',
          backdropFilter: 'blur(22px) saturate(1.8)',
          WebkitBackdropFilter: 'blur(22px) saturate(1.8)',
        }}
      >
        {/* Sin link a home: en una página de embudo no se ofrecen salidas.
            En móvil va el símbolo solo, igual que en la home: la firma completa
            a su tamaño mínimo de marca no deja sitio al botón. */}
        <img
          src="/brand/sellnode-simbolo.svg"
          alt="SellNode"
          className="sm:hidden flex-shrink-0"
          style={{ height: 28 }}
        />
        <img
          src={logoImg}
          alt="SellNode"
          className="hidden sm:block flex-shrink-0"
          style={{ height: 27 }}
        />
        <Button href={DEMO_URL}>
            <span className="hidden min-[360px]:inline sm:hidden whitespace-nowrap">{CTA_LABEL_SHORT}</span>
            <span className="min-[360px]:hidden">{CTA_LABEL_SHORT.split(' ')[0]}</span>
            <span className="hidden sm:inline whitespace-nowrap">{CTA_LABEL}</span>
          </Button>
      </div>
    </header>
  )
}

/* ─────────────────────────── Video ─────────────────────────── */

function VideoEmbed() {
  return (
    <div className="bezel w-full" style={{ borderRadius: radius.xl }}>
    <div
      className="w-full overflow-hidden"
      style={{ borderRadius: 16, backgroundColor: color.surface, aspectRatio: '16 / 9' }}
    >
      {LOOM_VIDEO_ID ? (
        <iframe
          src={`https://www.loom.com/embed/${LOOM_VIDEO_ID}?hide_owner=true&hide_share=true&hide_title=true&hideEmbedTopBar=true`}
          title="Demo de SellNode"
          allowFullScreen
          style={{ width: '100%', height: '100%', border: 0 }}
        />
      ) : (
        /* Hueco a la espera del video. */
        <div className="w-full h-full flex flex-col items-center justify-center gap-3 px-6 text-center">
          <Label tone="muted">Falta el video</Label>
          <span style={{ ...type.h3, color: onDark.secondary }}>Espacio del video de ventas</span>
          <span style={{ fontSize: 12.5, color: onDark.faint, maxWidth: 380 }}>
            Pega el ID de Loom en <code style={{ color: onDark.secondary }}>LOOM_VIDEO_ID</code>{' '}
            dentro de <code style={{ color: onDark.secondary }}>src/content/demo.ts</code>
          </span>
        </div>
      )}
    </div>
    </div>
  )
}

/* ─────────────────────────── Página ─────────────────────────── */

/** Rótulo chico de cada bloque de precio dentro de una tarjeta de plan. */
const PLAN_LABEL: CSSProperties = { ...(type.label as CSSProperties), color: onDark.tertiary }

const PLAN_ICONS = { calendar: CalendarCheck, megaphone: Megaphone } as const

function PlanCard({ plan, active }: { plan: PlanOffer; active: boolean }) {
  const Icon = PLAN_ICONS[plan.featured.icon]
  return (
    <div
      className={`glass flex-col p-5 sm:p-8 ${active ? 'flex' : 'hidden md:flex'}`}
      style={{
        borderRadius: radius.lg,
        backgroundColor: plan.highlight ? 'rgba(236,60,50,0.07)' : 'rgba(246,245,240,0.02)',
        border: plan.highlight ? '1px solid rgba(236,60,50,0.45)' : undefined,
      }}
    >
      <span
        style={{
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '-0.025em',
          color: onDark.primary,
        }}
      >
        {plan.name}
      </span>
      {/* Alto mínimo de dos líneas: así el precio queda a la misma altura en las dos tarjetas. */}
      <p className="md:min-h-[52px]" style={{ ...type.body, color: onDark.secondary, marginTop: 8 }}>
        {plan.tagline}
      </p>

      <div className="mt-4 md:mt-6">
        <div style={PLAN_LABEL}>{pricing.monthlyLabel}</div>
        <div className="flex items-baseline gap-2" style={{ marginTop: 10 }}>
          <span style={{ fontSize: 13, color: onDark.tertiary }}>USD</span>
          <span
            style={{
              ...type.figure,
              fontSize: 40,
              fontWeight: 700,
              lineHeight: 1,
              color: onDark.primary,
            }}
          >
            {plan.monthly}
          </span>
          <span style={{ fontSize: 14, color: onDark.tertiary }}>{plan.monthlyPeriod}</span>
        </div>
      </div>

      {/* Lo que más pesa en la decisión de cada plan, aparte de la lista. */}
      <div
        className="md:min-h-[104px] mt-4 md:mt-[22px]"
        style={{
          padding: 14,
          borderRadius: radius.md,
          border: '1px solid rgba(236,60,50,0.3)',
          backgroundColor: 'rgba(236,60,50,0.08)',
        }}
      >
        <div
          className="flex items-center gap-2"
          style={{ ...type.h3, fontSize: 14.5, color: onDark.primary }}
        >
          <Icon size={16} strokeWidth={1.8} color={color.red} />
          {plan.featured.title}
        </div>
        <p style={{ fontSize: 13, lineHeight: '20px', color: onDark.secondary, marginTop: 6 }}>
          {plan.featured.desc}
        </p>
      </div>

      <div style={{ ...PLAN_LABEL, marginTop: 24 }}>{plan.listTitle}</div>
      <ul className="flex flex-col gap-2 md:gap-3" style={{ marginTop: 14 }}>
        {plan.items.map(item => (
          <li key={item} className="flex items-start gap-3">
            <Check
              size={15}
              strokeWidth={2.4}
              color={color.red}
              style={{ flexShrink: 0, marginTop: 4 }}
            />
            <span style={{ ...type.body, color: onDark.secondary }}>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-5 md:pt-7">
        <Button href={DEMO_URL} size="lg" block>
          {CTA_LABEL}
        </Button>
      </div>
    </div>
  )
}

/** «Lo que cuesta seguir como estás»: cada dolor junto a lo que cambia. */
function CostComparison() {
  const line = `1px solid ${onDark.lineSoft}`
  const afterBg = 'rgba(236,60,50,0.08)'
  return (
    <div
      className="mx-auto w-full overflow-hidden"
      style={{ marginTop: 48, maxWidth: 940, borderRadius: radius.lg, border: `1px solid ${onDark.line}` }}
    >
      <div className="hidden md:grid grid-cols-2">
        <div style={{ padding: '16px 24px' }}>
          <Label tone="muted">{costComparison.beforeLabel}</Label>
        </div>
        <div style={{ padding: '16px 24px', backgroundColor: afterBg, borderLeft: line }}>
          <Label>{costComparison.afterLabel}</Label>
        </div>
      </div>

      <ul>
        {costComparison.rows.map((row, i) => (
          <li
            key={row.before}
            className={`grid grid-cols-1 md:grid-cols-2 ${i === 0 ? 'md:border-t' : 'border-t'}`}
            style={{ borderColor: onDark.lineSoft }}
          >
            <div className="flex items-start gap-3 px-4 pt-2.5 pb-0.5 md:px-6 md:py-4">
              <X
                size={16}
                strokeWidth={2.4}
                color={color.red}
                aria-hidden="true"
                className="shrink-0 mt-px md:mt-1"
              />
              <span className="text-[12.5px] leading-[18px] md:text-[14px] md:leading-[22px]" style={{ color: onDark.secondary }}>
                <span className="sr-only">{costComparison.beforeLabel}: </span>
                {row.before}
              </span>
            </div>
            <div
              className="flex items-start gap-3 px-4 pt-0.5 pb-2.5 md:px-6 md:py-4 md:border-l md:bg-[rgba(236,60,50,0.08)]"
              style={{ borderColor: onDark.lineSoft }}
            >
              <Check
                size={16}
                strokeWidth={2.6}
                color={onDark.primary}
                aria-hidden="true"
                className="shrink-0 mt-0.5 md:mt-1"
              />
              <span className="text-[14px] leading-[20px] md:leading-[22px]" style={{ color: onDark.primary }}>
                <span className="sr-only">{costComparison.afterLabel}: </span>
                {row.after}{' '}
                {row.plan && (
                  <span
                    className="inline-block"
                    style={{
                      padding: '1px 8px',
                      borderRadius: radius.pill,
                      border: '1px solid rgba(236,60,50,0.5)',
                      fontSize: 11,
                      color: onDark.secondary,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {row.plan}
                  </span>
                )}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Los dos planes. En celular se ve uno a la vez, con los dos precios en el selector. */
function Plans() {
  const [active, setActive] = useState(0)
  return (
    <>
      <div
        className="md:hidden grid grid-cols-2 gap-1 mx-auto"
        style={{ marginTop: 28, padding: 4, borderRadius: radius.lg, border: `1px solid ${onDark.line}`, maxWidth: 420 }}
      >
        {pricing.plans.map((plan, i) => (
          <button
            key={plan.name}
            type="button"
            aria-pressed={active === i}
            onClick={() => setActive(i)}
            className="cursor-pointer"
            style={{
              padding: '9px 6px',
              borderRadius: radius.md,
              backgroundColor: active === i ? color.red : 'transparent',
              color: active === i ? '#121415' : onDark.secondary,
              fontWeight: 700,
              lineHeight: '18px',
            }}
          >
            <span className="block" style={{ fontSize: 13.5 }}>{plan.name}</span>
            <span className="block" style={{ ...type.figure, fontSize: 13 }}>
              {plan.monthly} {plan.monthlyPeriod}
            </span>
          </button>
        ))}
      </div>

      <div
        className="mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 md:mt-11"
        style={{ maxWidth: 920 }}
      >
        {pricing.plans.map((plan, i) => (
          <PlanCard key={plan.name} plan={plan} active={active === i} />
        ))}
      </div>
    </>
  )
}

export function Demo() {
  return (
    <div className="min-h-screen" style={{ backgroundColor: color.bg, color: onDark.primary }}>
      <DemoHeader />

      {/* Hero + VSL — compactado a propósito para que el video entre completo
          en el primer pantallazo. En una VSL el video es la página. */}
      <section
        className="relative grain"
        style={{ paddingTop: 112, paddingBottom: 28, overflow: 'hidden' }}
      >
        {/* El resplandor queda detrás del video, que es lo que tiene que verse encendido. */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(50% 46% at 50% 62%, rgba(236,60,50,0.24), rgba(236,60,50,0.06) 46%, transparent 72%)',
          }}
        />
        <div
          className="absolute inset-x-0 top-0 grid-bg pointer-events-none"
          style={{ height: 'clamp(420px, 70vh, 760px)' }}
        />

        <div className="relative mx-auto px-6" style={{ maxWidth: space.maxWidth }}>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: mo.base, ease: mo.ease }}
            className="text-center mx-auto"
            style={{ maxWidth: 880 }}
          >
            <Label tone="muted" style={{ marginBottom: 18 }}>
              {hero.eyebrow}
            </Label>
            <h1
              style={{
                ...(type.h2 as CSSProperties),
                fontSize: 'clamp(30px, 4.2vw, 52px)',
                lineHeight: 1.06,
                color: onDark.primary,
                textWrap: 'balance',
              }}
            >
              {hero.headline}
            </h1>
            <p
              className="mx-auto"
              style={{
                ...(type.lead as CSSProperties),
                fontSize: 16,
                lineHeight: '26px',
                marginTop: 16,
                color: onDark.secondary,
                maxWidth: 680,
              }}
            >
              {hero.subheadline}
            </p>

            {/* Las áreas que cubre. Deliberadamente discretas: sustentan el
                "toda la operación" del titular sin competir con él ni empujar
                el video fuera del primer pantallazo. */}
            <div
              className="flex flex-wrap justify-center gap-x-2 gap-y-2 mx-auto"
              style={{ marginTop: 18, maxWidth: 720 }}
            >
              {covers.map(item => (
                <span
                  key={item}
                  style={{
                    padding: '5px 11px',
                    borderRadius: radius.pill,
                    border: `1px solid ${onDark.line}`,
                    backgroundColor: 'rgba(246,245,240,0.03)',
                    fontSize: 12,
                    lineHeight: '16px',
                    color: onDark.secondary,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item}
                </span>
              ))}
            </div>
          </motion.div>

          {/* El video va inmediatamente después del titular */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: mo.ease }}
            className="mx-auto"
            style={{ marginTop: 26, maxWidth: 900 }}
          >
            <VideoEmbed />
            <div style={{ marginTop: 28 }}>
              <DemoCta size="lg" center sub={ctaDiagnostic} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Integraciones. Va justo debajo del CTA del video: responde "¿y lo que
          ya uso?" antes de que el prospecto empiece a leer los dolores. */}
      <div style={{ marginTop: 36 }}>
        <IntegrationsMarquee />
      </div>

      {/* Métricas — sólo si hay datos reales */}
      {metrics.length > 0 && (
        <Section>
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-px overflow-hidden"
            style={{
              borderRadius: radius.lg,
              border: `1px solid ${onDark.lineSoft}`,
              backgroundColor: onDark.lineSoft,
            }}
          >
            {metrics.map(m => (
              <div key={m.label} style={{ padding: '28px 24px', backgroundColor: color.bg }}>
                <div style={{ ...type.figure, fontSize: 30, fontWeight: 700, color: onDark.primary }}>
                  {m.value}
                </div>
                <div style={{ fontSize: 13, color: onDark.tertiary, marginTop: 6 }}>{m.label}</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* ¿Es para ti? — rejilla de dolores. Primer corte en marfil. */}
      <Section tone="light">
        <div className="text-center mx-auto" style={{ maxWidth: 720 }}>
          <SectionTitle center tone="light">
            {forWho.title}
          </SectionTitle>
          <p
            style={{
              ...(type.lead as CSSProperties),
              color: onLight.secondary,
              marginTop: 16,
            }}
          >
            {forWho.subtitle}
          </p>
        </div>

        {/* Celular: sólo los titulares; el detalle se abre al tocar. */}
        <div className="paper md:hidden" style={{ marginTop: 28, borderRadius: radius.lg }}>
          {forWho.cards.map((card, i) => (
            <details
              key={card.title}
              className="group"
              style={{ borderTop: i ? '1px solid rgba(18,20,21,0.08)' : undefined }}
            >
              <summary
                className="flex items-center gap-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden"
                style={{ padding: '11px 14px' }}
              >
                <PainIconChip name={card.icon} />
                <span className="flex-1" style={{ ...type.h3, fontSize: 14.5, lineHeight: '20px', color: onLight.primary }}>
                  {card.title}
                </span>
                <ChevronDown
                  size={17}
                  color={onLight.secondary}
                  aria-hidden="true"
                  className="shrink-0 transition-transform group-open:rotate-180"
                />
              </summary>
              <p style={{ ...type.body, fontSize: 14, color: onLight.secondary, padding: '0 14px 13px 64px' }}>
                {card.desc}
              </p>
            </details>
          ))}
        </div>

        <div
          className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4"
          style={{ marginTop: 56 }}
        >
          {forWho.cards.map(card => (
            <div
              key={card.title}
              className="paper flex gap-4"
              style={{ padding: 24, borderRadius: radius.lg }}
            >
              <PainIconChip name={card.icon} />
              <div>
                <div style={{ ...type.h3, fontSize: 15.5, color: onLight.primary }}>
                  {card.title}
                </div>
                <div style={{ ...type.body, fontSize: 14, color: onLight.secondary, marginTop: 6 }}>
                  {card.desc}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p
          className="text-center mx-auto"
          style={{ ...type.body, fontSize: 14, color: onLight.secondary, marginTop: 28, maxWidth: 560 }}
        >
          {forWho.note}
        </p>
      </Section>

      {/* Centralización — reemplaza vs se conecta */}
      <Section shadeIndex={1}>
        <SectionTitle max={680}>{centralize.title}</SectionTitle>
        <SectionLead>
          {centralize.subtitle}
          <span className="hidden sm:inline"> {centralize.subtitleMore}</span>
        </SectionLead>
        <ReplaceGrid />
      </Section>

      {/* Qué incluye. Segundo corte en marfil. */}
      <Section tone="light">
        <SectionTitle tone="light">{includes.title}</SectionTitle>
        <SectionLead tone="light" max={620}>
          {includes.subtitle}
        </SectionLead>
        {/* Móvil: carrusel horizontal deslizable (evita apilar nueve tarjetas y
            alargar la página). Desde md: grilla. */}
        <div
          className="mt-12 flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar
                     -mx-6 px-6 scroll-px-6
                     md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-3 md:gap-4 md:overflow-visible"
        >
          {includes.items.map(item => (
            <div
              key={item.title}
              className="paper snap-start shrink-0 w-[82%] sm:w-[55%] md:w-auto"
              style={{ padding: '26px 24px 28px', borderRadius: radius.lg }}
            >
              <div style={{ ...type.h3, fontSize: 15.5, color: onLight.primary, marginBottom: 8 }}>
                {item.title}
              </div>
              <div style={{ ...type.body, fontSize: 14, color: onLight.secondary }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </Section>

      {/* Cómo trabajamos contigo. Los tres pasos salen de la home (method): un solo texto. */}
      <Section shadeIndex={1}>
        <SectionTitle max={680}>{how.title}</SectionTitle>
        <SectionLead>{how.subtitle}</SectionLead>
        <ChapterGrid items={how.steps} cols={3} />
      </Section>

      {/* Costo de oportunidad */}
      <Section>
        <div className="text-center mx-auto" style={{ maxWidth: 760 }}>
          <SectionTitle center>{costComparison.title}</SectionTitle>
          <p style={{ ...(type.lead as CSSProperties), color: onDark.secondary, marginTop: 18 }}>
            {costComparison.subtitle}
          </p>
        </div>
        <CostComparison />
      </Section>

      {/* Lo que se deja de pagar en herramientas sueltas. */}
      <SavingsTable />

      <Section shadeIndex={2}>
        {/* Los dos planes; todos los botones de la página agendan. */}
        <div id="precio" style={{ scrollMarginTop: 96 }}>
          <div className="text-center mx-auto" style={{ maxWidth: 640 }}>
            <SectionTitle center>{pricing.title}</SectionTitle>
            <p style={{ ...(type.lead as CSSProperties), color: onDark.secondary, marginTop: 14 }}>
              {pricing.subtitle}
            </p>
          </div>

          <Plans />

          <p className="text-center" style={{ fontSize: 13, color: onDark.tertiary, marginTop: 24 }}>
            {pricing.note}
          </p>
          <p
            className="text-center mx-auto"
            style={{ fontSize: 13, lineHeight: '20px', color: onDark.tertiary, marginTop: 6, maxWidth: 520 }}
          >
            {ctaDiagnostic}
          </p>
        </div>
      </Section>

      {/* Testimonios — sólo si hay reales */}
      {testimonials.length > 0 && (
        <Section>
          <SectionTitle max={620}>Lo que dicen quienes ya lo usan</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4" style={{ marginTop: 48 }}>
            {testimonials.map(t => (
              <div
                key={t.name}
                className="glass"
                style={{
                  padding: 28,
                  borderRadius: radius.lg,
                  backgroundColor: color.surface,
                }}
              >
                <p style={{ ...type.body, fontSize: 15, lineHeight: '25px', color: onDark.secondary }}>
                  “{t.quote}”
                </p>
                <div style={{ marginTop: 20 }}>
                  <div style={{ ...type.h3, fontSize: 14, color: onDark.primary }}>{t.name}</div>
                  <div style={{ fontSize: 12.5, color: onDark.tertiary }}>{t.role}</div>
                </div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {/* Garantía — sólo si existe */}
      {guarantee && (
        <Section>
          <div
            className="glass"
            style={{
              padding: 40,
              borderRadius: radius.lg,
              backgroundColor: color.surface,
              maxWidth: 760,
            }}
          >
            <div
              style={{
                fontSize: 22,
                fontWeight: 700,
                letterSpacing: '-0.025em',
                color: onDark.primary,
                marginBottom: 12,
              }}
            >
              {guarantee.title}
            </div>
            <p style={{ ...(type.lead as CSSProperties), fontSize: 15, color: onDark.secondary }}>
              {guarantee.body}
            </p>
          </div>
        </Section>
      )}

      {/* CTA final */}
      <section style={{ padding: `${space.sectionTight} 0 ${space.section}` }}>
        <div className="mx-auto px-6" style={{ maxWidth: space.maxWidth }}>
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: mo.base, ease: mo.ease }}
            className="glass relative overflow-hidden px-6 py-12 sm:px-12 sm:py-14"
            style={{
              borderRadius: radius.xl,
              backgroundColor: color.surface,
            }}
          >
            {/* El resplandor del hero vuelve en el cierre, desde la esquina. */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(55% 90% at 100% 100%, rgba(236,60,50,0.16), transparent 70%)',
              }}
            />
            <div className="relative">
              <SectionTitle max={720}>{finalCta.title}</SectionTitle>
              <SectionLead max={620}>{finalCta.subtitle}</SectionLead>
              <div style={{ marginTop: 32 }}>
                <DemoCta size="lg" sub={ctaDiagnostic} />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer mínimo — sólo legal, sin salidas de navegación */}
      <footer style={{ borderTop: `1px solid ${onDark.lineSoft}`, padding: '28px 0' }}>
        <div
          className="mx-auto px-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
          style={{ maxWidth: space.maxWidth }}
        >
          <span style={{ fontSize: 12, color: onDark.faint }}>{COPYRIGHT}</span>
          <div className="flex items-center gap-5">
            <a
              href="/privacidad"
              style={{ fontSize: 12.5, color: onDark.tertiary }}
              className="hover:!text-[#F6F5F0] transition-colors"
            >
              Política de Privacidad
            </a>
            <a
              href="/terminos"
              style={{ fontSize: 12.5, color: onDark.tertiary }}
              className="hover:!text-[#F6F5F0] transition-colors"
            >
              Términos de Servicio
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
