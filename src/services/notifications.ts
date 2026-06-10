import { type Task } from '@/types'
import { isToday, isPast, addMinutes, isFuture } from 'date-fns'

export async function requestNotificationPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export function canNotify(): boolean {
  return 'Notification' in window && Notification.permission === 'granted'
}

export function sendNotification(title: string, body: string, tag?: string) {
  if (!canNotify()) return
  const n = new Notification(title, {
    body,
    tag,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    silent: false,
  })
  // Auto-close after 6s
  setTimeout(() => n.close(), 6000)
}

// Check tasks and fire notifications for those due today or overdue
export function checkDueTasksAndNotify(tasks: Task[]) {
  if (!canNotify()) return

  const active = tasks.filter((t) => t.status !== 'completado')

  const overdueList = active.filter(
    (t) => t.dueDate && isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate))
  )
  const dueTodayList = active.filter(
    (t) => t.dueDate && isToday(new Date(t.dueDate))
  )
  const urgentList = active.filter((t) => t.priority === 'alta')

  if (overdueList.length > 0) {
    sendNotification(
      `⚠️ ${overdueList.length} tarea${overdueList.length > 1 ? 's' : ''} vencida${overdueList.length > 1 ? 's' : ''}`,
      overdueList.slice(0, 3).map((t) => `• ${t.title}`).join('\n'),
      'overdue-summary'
    )
  } else if (dueTodayList.length > 0) {
    sendNotification(
      `📅 ${dueTodayList.length} tarea${dueTodayList.length > 1 ? 's' : ''} para hoy`,
      dueTodayList.slice(0, 3).map((t) => `• ${t.title}`).join('\n'),
      'today-summary'
    )
  } else if (urgentList.length > 0) {
    sendNotification(
      `🔴 ${urgentList.length} tarea${urgentList.length > 1 ? 's urgentes' : ' urgente'}`,
      urgentList.slice(0, 2).map((t) => `• ${t.title}`).join('\n'),
      'urgent-summary'
    )
  }
}

// Schedule morning reminder at 9am every day
export function scheduleMorningReminder(tasks: Task[]) {
  if (!canNotify()) return

  const now = new Date()
  const next9am = new Date(now)
  next9am.setHours(9, 0, 0, 0)
  if (!isFuture(next9am)) next9am.setDate(next9am.getDate() + 1)

  const msUntil9am = next9am.getTime() - now.getTime()

  setTimeout(() => {
    const active = tasks.filter((t) => t.status !== 'completado')
    const alta = active.filter((t) => t.priority === 'alta')
    sendNotification(
      '☀️ Buenos días, Daniel',
      `Tienes ${active.length} pendiente${active.length !== 1 ? 's' : ''}${alta.length > 0 ? ` (${alta.length} urgente${alta.length !== 1 ? 's' : ''})` : ''}. ¡A por ello!`,
      'morning-reminder'
    )
  }, msUntil9am)
}
