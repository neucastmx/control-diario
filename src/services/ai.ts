import { type Task, type Category, type Priority } from '@/types'

export interface ParsedTask {
  title: string
  description?: string
  category: Category
  priority: Priority
  project?: string
  tags: string[]
  dueDate?: string
}

// ── Local fallback parser ──────────────────────────────────────────────────────

function guessCategory(text: string): Category {
  const t = text.toLowerCase()
  if (/correo|email|seguimiento|karla|cliente|mail/.test(t)) return 'correos'
  if (/banco|bancomer|cuenta|pago|tarjeta|dinero|finanza|gasto/.test(t)) return 'finanzas'
  if (/comprar|amazon|vuelo|boleto|tienda/.test(t)) return 'compras'
  if (/casino|blog|sitio|web|mobile|landing|diseño|ux|ui|propuesta/.test(t)) return 'proyectos'
  if (/jeep|ram|peugeot|mitsubishi|stellantis|modelo|validar|alta|ficha/.test(t)) return 'trabajo'
  if (/revisar|qa|ajuste|bug|implementar|desarrollar|código/.test(t)) return 'revision'
  if (/develop|implementar|código|deploy|api|backend|frontend/.test(t)) return 'desarrollo'
  if (/diseñar|mockup|wireframe|figma|banner|adaptación/.test(t)) return 'diseno'
  if (/personal|pablo|pablo|familia|casa|viaje|médico/.test(t)) return 'personal'
  return 'otros'
}

function guessProject(text: string): string | undefined {
  const t = text.toLowerCase()
  if (/casino|winland/.test(t)) return 'Casino'
  if (/blog mitsubishi/.test(t)) return 'Blog Mitsubishi'
  if (/mitsubishi/.test(t)) return 'Mitsubishi'
  if (/jeep/.test(t)) return 'Jeep'
  if (/ram\b/.test(t)) return 'RAM'
  if (/peugeot/.test(t)) return 'Peugeot'
  if (/stellantis/.test(t)) return 'Stellantis'
  if (/adistem/.test(t)) return 'ADISTEM'
  if (/leadmon/.test(t)) return 'Media Leadmon'
  if (/bancomer|banco|cuenta|pablo|avión|vuelo|amazon/.test(t)) return 'Personal'
  return undefined
}

function guessPriority(text: string): Priority {
  const t = text.toLowerCase()
  if (/urgent|hoy|ya|asap|inmediato|correo|alta|bancomer/.test(t)) return 'alta'
  if (/pronto|mañana|esta semana|media/.test(t)) return 'media'
  return 'media'
}

function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1).trim()
}

function cleanTitle(raw: string): string {
  return capitalize(
    raw
      .replace(/^[-*•·\s]+/, '')
      .replace(/\s+/g, ' ')
      .trim()
  )
}

function splitRawInput(raw: string): string[] {
  return raw
    .split(/[,\n•\-*;]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 3)
}

export function parseTasksLocally(raw: string): ParsedTask[] {
  const parts = splitRawInput(raw)
  return parts.map((part) => ({
    title: cleanTitle(part),
    category: guessCategory(part),
    priority: guessPriority(part),
    project: guessProject(part),
    tags: [],
  }))
}

// ── OpenAI integration ─────────────────────────────────────────────────────────

const SYSTEM_PROMPT = `Eres un asistente personal de organización para Daniel. Tu trabajo es convertir texto en bruto sobre pendientes en tareas limpias, organizadas y accionables.

Cuando el usuario te dé texto en bruto, debes:
1. Separar las tareas individuales
2. Reescribir cada tarea de forma clara, concisa y profesional en español
3. Clasificar cada tarea con: category, priority, project y tags
4. Sugerir fecha límite solo si es obvio del texto

Categories disponibles: personal, trabajo, proyectos, finanzas, compras, correos, revision, desarrollo, diseno, otros
Projects conocidos: ADISTEM, Mitsubishi, Casino, Media Leadmon, Blog Mitsubishi, Stellantis, Peugeot, Jeep, RAM, Personal, Otros
Priority: alta, media, baja

Responde SOLO con un array JSON válido con esta estructura:
[{
  "title": "Título claro y accionable",
  "description": "descripción opcional si aplica",
  "category": "categoria",
  "priority": "alta|media|baja",
  "project": "nombre del proyecto o null",
  "tags": ["tag1", "tag2"],
  "dueDate": "ISO date string o null"
}]`

export async function organizeWithAI(raw: string, apiKey?: string): Promise<ParsedTask[]> {
  if (!apiKey) {
    return parseTasksLocally(raw)
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: raw },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      }),
    })

    if (!response.ok) throw new Error('OpenAI error')

    const data = await response.json()
    const content = data.choices[0]?.message?.content ?? '[]'
    const jsonMatch = content.match(/\[[\s\S]*\]/)
    if (!jsonMatch) throw new Error('No JSON found')

    const parsed = JSON.parse(jsonMatch[0]) as ParsedTask[]
    return parsed.map((t) => ({
      ...t,
      tags: t.tags ?? [],
      dueDate: t.dueDate ?? undefined,
      project: t.project ?? undefined,
    }))
  } catch {
    return parseTasksLocally(raw)
  }
}

// ── Jarvis chat ────────────────────────────────────────────────────────────────

const JARVIS_SYSTEM = `Eres Jarvis, el asistente personal de Daniel. Eres conciso, inteligente y motivador.
Tienes acceso al estado actual de las tareas de Daniel. Responde siempre en español.
Sé directo, usa bullet points cuando sea útil, y termina con una recomendación accionable corta.
Máximo 150 palabras por respuesta.`

export async function chatWithJarvis(
  userMessage: string,
  tasks: Task[],
  apiKey?: string
): Promise<string> {
  const pendientes = tasks.filter((t) => t.status !== 'completado')
  const alta = pendientes.filter((t) => t.priority === 'alta')
  const enProceso = pendientes.filter((t) => t.status === 'en_proceso')

  const contextSummary = `
Tareas activas: ${pendientes.length}
Alta prioridad: ${alta.map((t) => t.title).join(', ') || 'Ninguna'}
En proceso: ${enProceso.map((t) => t.title).join(', ') || 'Ninguna'}
Total pendientes: ${pendientes.length}
`

  if (!apiKey) {
    return generateLocalJarvisResponse(userMessage, tasks)
  }

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: JARVIS_SYSTEM + '\n\nContexto actual:\n' + contextSummary },
          { role: 'user', content: userMessage },
        ],
        temperature: 0.7,
        max_tokens: 300,
      }),
    })

    if (!response.ok) throw new Error('API error')
    const data = await response.json()
    return data.choices[0]?.message?.content ?? 'No pude procesar esa solicitud.'
  } catch {
    return generateLocalJarvisResponse(userMessage, tasks)
  }
}

function generateLocalJarvisResponse(msg: string, tasks: Task[]): string {
  const m = msg.toLowerCase()
  const pendientes = tasks.filter((t) => t.status !== 'completado')
  const alta = pendientes.filter((t) => t.priority === 'alta')
  const enProceso = pendientes.filter((t) => t.status === 'en_proceso')

  if (/urgent|urgente|alta|hoy/.test(m)) {
    if (alta.length === 0) return '✅ No tienes tareas urgentes. ¡Buen momento para avanzar en las de media prioridad!'
    return `🔴 Tienes ${alta.length} tarea${alta.length > 1 ? 's' : ''} de alta prioridad:\n${alta.slice(0, 3).map((t) => `• ${t.title}`).join('\n')}\n\nEmpieza por la primera.`
  }

  if (/personal/.test(m)) {
    const personal = pendientes.filter((t) => t.category === 'personal')
    if (personal.length === 0) return '✅ No tienes pendientes personales activos.'
    return `👤 Tus pendientes personales:\n${personal.map((t) => `• ${t.title}`).join('\n')}`
  }

  if (/trabajo|t2ó/.test(m)) {
    const trabajo = pendientes.filter((t) => t.category === 'trabajo')
    if (trabajo.length === 0) return '✅ Sin pendientes de trabajo por el momento.'
    return `💼 Pendientes de trabajo:\n${trabajo.map((t) => `• ${t.title}`).join('\n')}`
  }

  if (/casino/.test(m)) {
    const casino = pendientes.filter((t) => t.project === 'Casino')
    if (casino.length === 0) return '✅ No hay pendientes del Casino.'
    return `🎰 Pendientes de Casino:\n${casino.map((t) => `• ${t.title}`).join('\n')}`
  }

  if (/rápido|quick|fácil/.test(m)) {
    const rapidos = pendientes.filter((t) => t.priority === 'baja').slice(0, 3)
    if (rapidos.length === 0) return '🤔 No identifico tareas rápidas, pero puedes revisar las de baja prioridad.'
    return `⚡ Tareas que puedes resolver rápido:\n${rapidos.map((t) => `• ${t.title}`).join('\n')}`
  }

  if (/plan|enfoque|foco/.test(m)) {
    const top = [...alta, ...enProceso].slice(0, 4)
    if (top.length === 0) return '🎯 No hay tareas urgentes. Buen momento para planear o avanzar en proyectos.'
    return `🎯 Tu plan de enfoque:\n${top.map((t, i) => `${i + 1}. ${t.title}`).join('\n')}\n\nEstas son tus prioridades para hoy.`
  }

  if (/resumen|día|hoy/.test(m)) {
    return `📊 Tu día:\n• ${pendientes.length} pendientes activos\n• ${alta.length} de alta prioridad\n• ${enProceso.length} en proceso\n\nRecomendación: empieza por los urgentes y cierra al menos 3 tareas hoy. ¡Tú puedes!`
  }

  return `Tienes ${pendientes.length} pendientes activos${alta.length > 0 ? `, ${alta.length} de alta prioridad` : ''}. ¿Qué quieres revisar: urgentes, trabajo, personal o proyectos?`
}
