import { Megaphone, MonitorPlay, PhoneCall, Wallet, type LucideIcon } from 'lucide-react'

import type { ModulePageId } from '../content/modulePages'

/** El icono de cada página de área: el mismo en la barra, el pie y los enlaces entre páginas. */
export const MODULE_PAGE_ICONS: Record<ModulePageId, LucideIcon> = {
  ventas: PhoneCall,
  webinars: MonitorPlay,
  atribucion: Megaphone,
  finanzas: Wallet,
}
