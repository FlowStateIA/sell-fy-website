# Sell-Fy Marketing Website

Sitio web de marketing para Sell-Fy, construido con React, TypeScript y Vite.

## 🚀 Tech Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 8
- **Styling**: TailwindCSS 4.2 + shadcn/ui
- **Animations**: Framer Motion
- **Icons**: Lucide React
- **Typography**: Inter Font
- **Deployment**: Vercel

## 🎨 Design System

- **Paleta (manual de marca)**: Tinta `#121415`, Rojo nodo `#EC3C32`, Marfil `#F6F5F0`, Niebla `#CDCFC9`, Pizarra `#51595B`
- **Tipografía**: DejaVu Sans y DejaVu Sans Mono
- **Tonos**: la home es marfil con secciones en tinta como contrapunto. Cada sección declara `data-tone="light" | "dark"` y los colores salen de variables CSS (`src/index.css`, `src/lib/theme.ts`)
- **Efectos**: liquid glass en la barra, el hero y los avisos (`.liquid`); papel sobre marfil, vidrio sobre tinta
- **Language**: Spanish

## 🗺️ Páginas

- `/` — home (corta: un capítulo por idea)
- `/ventas-high-ticket`, `/webinars`, `/atribucion`, `/finanzas` — una página por área del producto. Salen de una sola plantilla (`src/pages/ModulePage.tsx`) y de `src/content/modulePages.ts`; el detalle de cada módulo es el de `moduleDetails` en `src/content/home.ts`
- `/demo` — landing del embudo de pauta
- `/privacidad`, `/terminos`, `/soporte`, `/zoom`, `/politica-modelo` — legales y soporte

## 📦 Installation

```bash
npm install
```

## 🛠️ Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## 🏗️ Build

```bash
npm run build
```

## 🔍 Lint

```bash
npm run lint
```

## 📁 Project Structure

```
sell-fy-website/
├── src/
│   ├── components/
│   │   └── ui/          # shadcn/ui components
│   ├── lib/
│   │   └── utils.ts     # Utility functions (cn helper)
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css        # Global styles + Tailwind
├── public/              # Static assets
├── vercel.json          # Vercel deployment config
└── package.json
```

## 🚢 Deployment

This project is configured for deployment on Vercel:

1. Push to GitHub
2. Import project in Vercel
3. Vercel auto-detects Vite configuration
4. Deploy!

## 📝 Git Workflow

All development work happens on feature branches with the `paperclip/` prefix:

```bash
git checkout -b paperclip/<feature-name>
```

## 🎯 Features

- ⚡ Lightning-fast Vite dev server
- 🎨 Modern dark theme with glassmorphism
- 📱 Mobile-first responsive design
- ✨ Smooth animations with Framer Motion
- 🧩 Component library ready (shadcn/ui compatible)
- 🔧 TypeScript strict mode
- 🎭 ESLint + Prettier configuration

## 📚 Resources

- [React Documentation](https://react.dev)
- [Vite Documentation](https://vite.dev)
- [TailwindCSS Documentation](https://tailwindcss.com)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Framer Motion Documentation](https://www.framer.com/motion)

## 📄 License

Private - Flow State IA
