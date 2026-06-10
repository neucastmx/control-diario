# Control Diario ⚡

Tu centro de control personal — pendientes, prioridades, proyectos y tu Jarvis personal.

## Stack

| Tecnología | Por qué |
|-----------|---------|
| **Next.js 14** (App Router) | Routing, SSR, deploy fácil en Vercel |
| **TypeScript** | Código limpio, autocompletado, menos bugs |
| **Tailwind CSS** | Estilos rápidos, dark mode, responsive |
| **Framer Motion** | Animaciones fluidas tipo Apple |
| **Zustand + persist** | Estado global simple y persistente en localStorage |
| **dnd-kit** | Drag & drop accesible para reordenar tareas |
| **Lucide React** | Íconos modernos y ligeros |
| **Sonner** | Toasts premium |
| **OpenAI API** | Organización inteligente de pendientes |

## Instalación

```bash
npm install
```

## Ejecución local

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## Despliegue en Vercel

1. Sube el proyecto a GitHub
2. Ve a [vercel.com](https://vercel.com) y conecta el repo
3. Agrega las variables de entorno (ver abajo)
4. Deploy automático en cada push

## Variables de entorno

Copia `.env.local.example` a `.env.local` y llena:

```bash
cp .env.local.example .env.local
```

### OpenAI (opcional pero recomendado)

```
OPENAI_API_KEY=sk-...
```

Sin esta key, la app funciona igual pero usa el organizador local (heurístico). Con la key, usa GPT-4o-mini para clasificar tareas inteligentemente.

Para obtener tu key: [platform.openai.com/api-keys](https://platform.openai.com/api-keys)

### Supabase (opcional — para sincronización multi-dispositivo)

```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

*Nota: La integración de Supabase está preparada en la arquitectura pero usa localStorage por defecto para simplificar el setup inicial.*

## Cómo activar IA

1. Obtén tu API key de OpenAI
2. Agrégala en Configuración → Inteligencia Artificial (dentro de la app)
   — O en `.env.local` si prefieres no guardarla en la UI
3. Usa "Captura rápida" → "Organizar con IA"

## Estructura de carpetas

```
src/
├── app/              # Next.js App Router (layout, página)
├── components/
│   ├── capture/      # QuickCapture — captura inteligente
│   ├── dashboard/    # DashboardStats — tarjetas de métricas
│   ├── jarvis/       # JarvisPanel — chat con el asistente
│   ├── layout/       # Sidebar, Header, BottomNav
│   ├── settings/     # SettingsPanel
│   ├── tasks/        # TaskCard, TaskList, TaskDrawer, FilterBar
│   └── ui/           # ThemeProvider
├── data/             # Datos demo
├── lib/              # utils, constantes
├── services/         # ai.ts — OpenAI + fallback local
├── store/            # Zustand store (tasks, settings, UI)
└── types/            # TypeScript types
```

## Funcionalidades

- ✅ Captura rápida de pendientes en bruto con IA
- ✅ Organización automática: categoría, prioridad, proyecto
- ✅ Dictado por voz (Web Speech API)
- ✅ Jarvis — asistente personal de chat
- ✅ Dashboard con métricas del día
- ✅ Drag & drop para reordenar tareas
- ✅ Filtros por prioridad, categoría, proyecto
- ✅ 10 vistas: Hoy, Todos, Alta, En proceso, etc.
- ✅ Task Drawer con edición completa
- ✅ Modo oscuro
- ✅ Mobile-first + desktop command center
- ✅ Exportar/Importar JSON
- ✅ Persistencia en localStorage
- ✅ Animaciones con Framer Motion

## Próximas mejoras

- [ ] Integración con Supabase para sync multi-dispositivo
- [ ] Autenticación con Google
- [ ] Notificaciones push para vencimientos
- [ ] Integración con Google Calendar
- [ ] Modo Kanban
- [ ] Estadísticas semanales
- [ ] Integración con Claude API
- [ ] Exportar a PDF
- [ ] Atajos de teclado globales
