'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useTaskStore } from '@/store/tasks'
import { sortTasks } from '@/lib/utils'
import { TaskCard } from './TaskCard'
import { TaskDrawer } from './TaskDrawer'
import { FilterBar } from './FilterBar'
import { type Task } from '@/types'
import { ListTodo, Sparkles } from 'lucide-react'

export function TaskList() {
  const { getFilteredTasks, reorderTasks, currentView } = useTaskStore()
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)

  const raw = getFilteredTasks()
  const tasks = currentView === 'completados' ? raw : sortTasks(raw)

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (over && active.id !== over.id) {
      reorderTasks(active.id as string, over.id as string)
    }
  }

  return (
    <div className="mt-4">
      <FilterBar />

      {tasks.length === 0 ? (
        <EmptyState view={currentView} />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-2 mt-3">
              <AnimatePresence initial={false}>
                {tasks.map((task, i) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    index={i}
                    onSelect={() => setSelectedTask(task)}
                  />
                ))}
              </AnimatePresence>
            </div>
          </SortableContext>
        </DndContext>
      )}

      <AnimatePresence>
        {selectedTask && (
          <TaskDrawer
            task={selectedTask}
            onClose={() => setSelectedTask(null)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

function EmptyState({ view }: { view: string }) {
  const messages: Record<string, { title: string; subtitle: string; emoji: string }> = {
    hoy:        { emoji: '✨', title: 'Todo limpio por ahora', subtitle: 'Agrega pendientes o revisa otras secciones.' },
    alta:       { emoji: '🎯', title: 'No hay urgentes', subtitle: 'Bien hecho. No tienes tareas de alta prioridad.' },
    en_proceso: { emoji: '⚡', title: 'Nada en proceso', subtitle: 'Mueve alguna tarea a "En proceso" para empezar.' },
    completados:{ emoji: '🏆', title: 'Sin completados', subtitle: 'Aquí aparecerán tus logros del día.' },
    vencidos:   { emoji: '✅', title: 'Sin vencidos', subtitle: '¡Excelente! Estás al corriente con todo.' },
    sin_fecha:  { emoji: '📅', title: 'Sin pendientes sin fecha', subtitle: 'Todas tus tareas tienen fecha asignada.' },
    personal:   { emoji: '😊', title: 'Sin pendientes personales', subtitle: 'Agrega tus pendientes personales aquí.' },
    trabajo:    { emoji: '💼', title: 'Sin pendientes de trabajo', subtitle: 'Aún no hay tareas en esta categoría.' },
    proyectos:  { emoji: '🚀', title: 'Sin proyectos activos', subtitle: 'Agrega tareas de proyectos externos.' },
  }

  const msg = messages[view] ?? { emoji: '📭', title: 'Sin pendientes aquí', subtitle: 'Agrega una tarea para comenzar.' }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-20 text-center"
    >
      <div className="text-5xl mb-4">{msg.emoji}</div>
      <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-1">{msg.title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs">{msg.subtitle}</p>
    </motion.div>
  )
}
