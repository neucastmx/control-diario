import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { type Task, type Priority, type Category, type Status } from '@/types'
import { isToday, isPast, isThisWeek, format, formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string) {
  return format(new Date(date), "d 'de' MMMM", { locale: es })
}

export function formatRelative(date: string) {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: es })
}

export function isOverdue(task: Task) {
  return task.dueDate && isPast(new Date(task.dueDate)) && task.status !== 'completado'
}

export function isDueToday(task: Task) {
  return task.dueDate && isToday(new Date(task.dueDate))
}

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string; dot: string }> = {
  alta:  { label: 'Alta',  color: 'text-red-600 dark:text-red-400',    bg: 'bg-red-50 dark:bg-red-950/40',    dot: 'bg-red-500' },
  media: { label: 'Media', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/40', dot: 'bg-amber-500' },
  baja:  { label: 'Baja',  color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40', dot: 'bg-emerald-500' },
}

export const STATUS_CONFIG: Record<Status, { label: string; color: string; bg: string }> = {
  pendiente:  { label: 'Pendiente',  color: 'text-slate-600 dark:text-slate-400',   bg: 'bg-slate-100 dark:bg-slate-800' },
  en_proceso: { label: 'En proceso', color: 'text-blue-600 dark:text-blue-400',     bg: 'bg-blue-50 dark:bg-blue-950/40' },
  completado: { label: 'Completado', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/40' },
}

export const CATEGORY_CONFIG: Record<string, { label: string; emoji: string; color: string }> = {
  personal:   { label: 'Personal',     emoji: '👤', color: 'text-violet-600 dark:text-violet-400' },
  trabajo:    { label: 'Trabajo t2ó',  emoji: '💼', color: 'text-blue-600 dark:text-blue-400' },
  proyectos:  { label: 'Proyectos',    emoji: '🚀', color: 'text-indigo-600 dark:text-indigo-400' },
  finanzas:   { label: 'Finanzas',     emoji: '💰', color: 'text-emerald-600 dark:text-emerald-400' },
  compras:    { label: 'Compras',      emoji: '🛍️', color: 'text-pink-600 dark:text-pink-400' },
  correos:    { label: 'Correos',      emoji: '📧', color: 'text-cyan-600 dark:text-cyan-400' },
  revision:   { label: 'Revisión/QA', emoji: '🔍', color: 'text-orange-600 dark:text-orange-400' },
  desarrollo: { label: 'Desarrollo',   emoji: '⚙️', color: 'text-teal-600 dark:text-teal-400' },
  diseno:     { label: 'Diseño/UX',   emoji: '🎨', color: 'text-rose-600 dark:text-rose-400' },
  otros:      { label: 'Otros',        emoji: '📌', color: 'text-slate-600 dark:text-slate-400' },
}

export const ALL_PROJECTS = [
  'ADISTEM', 'Mitsubishi', 'Casino', 'Media Leadmon', 'Blog Mitsubishi',
  'Stellantis', 'Peugeot', 'Jeep', 'RAM', 'Personal', 'Otros',
]

export const ALL_CATEGORIES = Object.keys(CATEGORY_CONFIG) as Category[]

export function sortTasks(tasks: Task[]): Task[] {
  const priorityOrder: Record<Priority, number> = { alta: 0, media: 1, baja: 2 }
  const statusOrder: Record<Status, number> = { en_proceso: 0, pendiente: 1, completado: 2 }
  const categoryOrder: Record<string, number> = { trabajo: 0, proyectos: 1, personal: 2 }

  return [...tasks].sort((a, b) => {
    if (a.order !== b.order) return a.order - b.order
    if (statusOrder[a.status] !== statusOrder[b.status]) return statusOrder[a.status] - statusOrder[b.status]
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) return priorityOrder[a.priority] - priorityOrder[b.priority]
    if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
    if (a.dueDate) return -1
    if (b.dueDate) return 1
    const catA = categoryOrder[a.category] ?? 3
    const catB = categoryOrder[b.category] ?? 3
    if (catA !== catB) return catA - catB
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
}

export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Buenos días'
  if (hour < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
