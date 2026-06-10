/**
 * Supabase sync service — bidirectional sync between Zustand store and Supabase.
 * Falls back gracefully to localStorage when offline or not configured.
 */
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { type Task } from '@/types'

// ── Type mapping: Supabase row ↔ Task ────────────────────────────────────────

type Row = {
  id: string
  title: string
  description: string | null
  category: string
  project: string | null
  priority: string
  status: string
  due_date: string | null
  created_at: string
  completed_at: string | null
  tags: string[]
  note: string | null
  origin: string
  ord: number
}

function rowToTask(row: Row): Task {
  return {
    id:          row.id,
    title:       row.title,
    description: row.description ?? undefined,
    category:    row.category as Task['category'],
    project:     row.project ?? undefined,
    priority:    row.priority as Task['priority'],
    status:      row.status as Task['status'],
    dueDate:     row.due_date ?? undefined,
    createdAt:   row.created_at,
    completedAt: row.completed_at ?? undefined,
    tags:        row.tags ?? [],
    note:        row.note ?? undefined,
    origin:      row.origin as Task['origin'],
    order:       row.ord,
  }
}

function taskToRow(task: Task): Row {
  return {
    id:           task.id,
    title:        task.title,
    description:  task.description ?? null,
    category:     task.category,
    project:      task.project ?? null,
    priority:     task.priority,
    status:       task.status,
    due_date:     task.dueDate ?? null,
    created_at:   task.createdAt,
    completed_at: task.completedAt ?? null,
    tags:         task.tags,
    note:         task.note ?? null,
    origin:       task.origin,
    ord:          task.order,
  }
}

// ── CRUD operations ───────────────────────────────────────────────────────────

export async function fetchAllTasks(): Promise<Task[] | null> {
  if (!isSupabaseConfigured) return null
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('ord', { ascending: true })
  if (error) { console.error('[sync] fetchAllTasks:', error.message); return null }
  return (data as Row[]).map(rowToTask)
}

export async function upsertTask(task: Task): Promise<void> {
  if (!isSupabaseConfigured) return
  const { error } = await supabase.from('tasks').upsert(taskToRow(task))
  if (error) console.error('[sync] upsertTask:', error.message)
}

export async function upsertTasks(tasks: Task[]): Promise<void> {
  if (!isSupabaseConfigured || tasks.length === 0) return
  const { error } = await supabase.from('tasks').upsert(tasks.map(taskToRow))
  if (error) console.error('[sync] upsertTasks:', error.message)
}

export async function deleteTask(id: string): Promise<void> {
  if (!isSupabaseConfigured) return
  const { error } = await supabase.from('tasks').delete().eq('id', id)
  if (error) console.error('[sync] deleteTask:', error.message)
}

// ── Custom projects ───────────────────────────────────────────────────────────

export async function fetchCustomProjects(): Promise<string[]> {
  if (!isSupabaseConfigured) return []
  const { data, error } = await supabase
    .from('custom_projects')
    .select('name')
    .order('created_at', { ascending: true })
  if (error) { console.error('[sync] fetchCustomProjects:', error.message); return [] }
  return (data as { name: string }[]).map((r) => r.name)
}

export async function addCustomProject(name: string): Promise<void> {
  if (!isSupabaseConfigured) return
  const { error } = await supabase.from('custom_projects').upsert({ name })
  if (error) console.error('[sync] addCustomProject:', error.message)
}

export async function removeCustomProject(name: string): Promise<void> {
  if (!isSupabaseConfigured) return
  const { error } = await supabase.from('custom_projects').delete().eq('name', name)
  if (error) console.error('[sync] removeCustomProject:', error.message)
}

// ── Real-time subscription ────────────────────────────────────────────────────

type TaskChangeCallback = (tasks: Task[]) => void

export function subscribeToTasks(onUpdate: TaskChangeCallback) {
  if (!isSupabaseConfigured) return () => {}

  const channel = supabase
    .channel('tasks-realtime')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' },
      async () => {
        // Re-fetch all on any change (simple & reliable)
        const tasks = await fetchAllTasks()
        if (tasks) onUpdate(tasks)
      }
    )
    .subscribe()

  return () => { supabase.removeChannel(channel) }
}
