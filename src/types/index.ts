export type Priority = 'alta' | 'media' | 'baja'
export type Status   = 'pendiente' | 'en_proceso' | 'completado'
export type Origin   = 'manual' | 'ia' | 'voz' | 'pegado'

export type Category =
  | 'personal'
  | 'trabajo'
  | 'proyectos'
  | 'finanzas'
  | 'compras'
  | 'correos'
  | 'revision'
  | 'desarrollo'
  | 'diseno'
  | 'otros'

export type Project =
  | 'ADISTEM'
  | 'Mitsubishi'
  | 'Casino'
  | 'Media Leadmon'
  | 'Blog Mitsubishi'
  | 'Stellantis'
  | 'Peugeot'
  | 'Jeep'
  | 'RAM'
  | 'Personal'
  | 'Otros'
  | string

export interface Task {
  id: string
  title: string
  description?: string
  category: Category
  project?: Project
  priority: Priority
  status: Status
  dueDate?: string
  createdAt: string
  completedAt?: string
  tags: string[]
  note?: string
  origin: Origin
  order: number
}

export interface AppSettings {
  userName: string
  darkMode: boolean
  voiceEnabled: boolean
  openaiApiKey?: string
  storageMode: 'local' | 'cloud'
}

export type View =
  | 'hoy'
  | 'todos'
  | 'alta'
  | 'en_proceso'
  | 'personal'
  | 'trabajo'
  | 'proyectos'
  | 'completados'
  | 'vencidos'
  | 'sin_fecha'
  | `project:${string}`

export interface JarvisMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}
