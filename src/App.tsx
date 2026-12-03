import { useEffect, useState } from 'react'

import { Home } from './pages/Home'
import { Demo } from './pages/Demo'
import { LegalPage } from './pages/LegalPage'
import { modelPolicyContent, privacyContent, termsContent } from './content/legal'
import { supportContent, zoomGuideContent } from './content/zoom'

type Route = 'home' | 'demo' | 'privacidad' | 'terminos' | 'politica-modelo' | 'soporte' | 'zoom'

function resolveRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (path === '/demo') return 'demo'
  if (path === '/privacidad') return 'privacidad'
  if (path === '/terminos') return 'terminos'
  if (path === '/politica-modelo') return 'politica-modelo'
  if (path === '/soporte') return 'soporte'
  if (path === '/zoom') return 'zoom'
  return 'home'
}

function App() {
  const [route, setRoute] = useState<Route>(() => resolveRoute(window.location.pathname))

  // Routing basado en pathname. vercel.json reescribe cualquier ruta a index.html,
  // así que el servidor siempre entrega la SPA y aquí decidimos qué renderizar.
  useEffect(() => {
    const handleRoute = () => setRoute(resolveRoute(window.location.pathname))
    window.addEventListener('popstate', handleRoute)
    return () => window.removeEventListener('popstate', handleRoute)
  }, [])

  if (route === 'demo') return <Demo />
  if (route === 'privacidad') return <LegalPage title="Política de Privacidad" content={privacyContent} />
  if (route === 'terminos') return <LegalPage title="Términos de Servicio" content={termsContent} />
  if (route === 'soporte') return <LegalPage title="Soporte" content={supportContent} />
  if (route === 'zoom') return <LegalPage title="SellNode for Zoom: add, use and remove the app" content={zoomGuideContent} />
  if (route === 'politica-modelo') return <LegalPage title="Política de tratamiento de datos: modelo para empresas" content={modelPolicyContent} />

  return <Home />
}

export default App
