'use client'

import { motion } from 'framer-motion'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CheckCircle2, Circle, GripVertical, ChevronRight, Clock } from 'lucide-react'
import { type Task } from '@/types'
import { useTaskStore } from '@/store/tasks'
import { PRIORITY_CONFIG, CATEGORY_CONFIG, cn, formatDate, isOverdue, isDueToday } from '@/lib/utils'
import { useState } from 'react'
import { toast } from 'sonner'

interface TaskCardProps { task: Task; index: number; onSelect: () => void }

const PRIORITY_BORDER = {
  alta:  'border-l-[3px] border-l-red-500',
  media: 'border-l-[3px] border-l-amber-400',
  baja:  'border-l-[3px] border-l-emerald-400',
}

const PRIORITY_GLOW = {
  alta:  'shadow-[0_2px_4px_rgba(100,60,200,.04),0_8px_24px_rgba(100,60,200,.07),inset_0_1.5px_0_rgba(255,255,255,.95),inset_0_-1px_0_rgba(140,100,200,.07),inset_3px_0_0_#EF4444]',
  media: 'shadow-[0_2px_4px_rgba(100,60,200,.04),0_8px_24px_rgba(100,60,200,.07),inset_0_1.5px_0_rgba(255,255,255,.95),inset_0_-1px_0_rgba(140,100,200,.07),inset_3px_0_0_#FBBF24]',
  baja:  'shadow-[0_2px_4px_rgba(100,60,200,.04),0_8px_24px_rgba(100,60,200,.07),inset_0_1.5px_0_rgba(255,255,255,.95),inset_0_-1px_0_rgba(140,100,200,.07),inset_3px_0_0_#34D399]',
}

export function TaskCard({ task, index, onSelect }: TaskCardProps) {
  const { completeTask, restoreTask, updateTask } = useTaskStore()
  const [completing, setCompleting] = useState(false)

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id })

  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }

  const categoryCfg = CATEGORY_CONFIG[task.category] ?? CATEGORY_CONFIG.otros
  const overdue     = isOverdue(task)
  const dueToday    = isDueToday(task)
  const done        = task.status === 'completado'

  async function handleToggle(e: React.MouseEvent) {
    e.stopPropagation()
    if (done) { restoreTask(task.id); toast.success('Restaurada') }
    else {
      setCompleting(true)
      await new Promise((r) => setTimeout(r, 280))
      completeTask(task.id); toast.success('¡Completado!')
      setCompleting(false)
    }
  }

  function handleStatusCycle(e: React.MouseEvent) {
    e.stopPropagation()
    if (done) return
    updateTask(task.id, { status: task.status === 'pendiente' ? 'en_proceso' : 'pendiente' })
  }

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, height: 0, marginBottom: 0 }}
      transition={{ duration: 0.18, delay: Math.min(index * 0.02, 0.12) }}
      className={cn(
        'glass-card group cursor-pointer',
        !done && PRIORITY_BORDER[task.priority],
        done && 'opacity-50',
      )}
      onClick={onSelect}
    >
      <div className="flex items-start gap-2 px-4 py-3.5">
        {/* Drag handle */}
        <button
          {...attributes} {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="mt-0.5 shrink-0 opacity-0 group-hover:opacity-25 hover:!opacity-50
                     text-[rgba(60,60,67,.60)] cursor-grab transition-opacity"
        >
          <GripVertical className="w-3.5 h-3.5" />
        </button>

        {/* Check toggle */}
        <motion.button
          onClick={handleToggle}
          whileTap={{ scale: 0.78 }}
          animate={completing ? { scale: [1, 1.5, 0.85, 1] } : {}}
          className="mt-0.5 shrink-0"
        >
          {done
            ? <CheckCircle2 className="w-[18px] h-[18px] text-emerald-500" strokeWidth={2.5} />
            : <Circle className="w-[18px] h-[18px] text-[rgba(60,60,67,.22)] dark:text-[rgba(235,235,245,.20)]
                                 hover:text-indigo-500 transition-colors" strokeWidth={1.5} />
          }
        </motion.button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {/* Title */}
          <div className="flex items-start justify-between gap-2">
            <p className={cn(
              'text-[13.5px] font-semibold leading-snug text-[#1C1C1E] dark:text-[#F2F2F7]',
              done && 'line-through text-[rgba(60,60,67,.40)] dark:text-[rgba(235,235,245,.35)]',
            )}>
              {task.title}
            </p>
            <ChevronRight className="w-3.5 h-3.5 shrink-0 mt-0.5
                                     text-[rgba(60,60,67,.22)] dark:text-[rgba(235,235,245,.20)]
                                     opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>

          {/* Description */}
          {task.description && !done && (
            <p className="text-[11.5px] mt-0.5 line-clamp-1 leading-snug
                          text-[rgba(60,60,67,.55)] dark:text-[rgba(235,235,245,.60)]">
              {task.description}
            </p>
          )}

          {/* Chips — single horizontal scroll row */}
          <div className="scroll-x flex items-center gap-1.5 mt-2.5">

            {/* Category — neutral chip */}
            <span className="chip shrink-0
                             text-[rgba(60,60,67,.75)] dark:text-[rgba(235,235,245,.85)]
                             bg-[rgba(0,0,0,.06)] dark:bg-[rgba(255,255,255,.14)]
                             border border-[rgba(0,0,0,.07)] dark:border-[rgba(255,255,255,.16)]">
              {categoryCfg.label}
            </span>

            {/* Project */}
            {task.project && (
              <span className="chip shrink-0
                               text-indigo-700 dark:text-indigo-200
                               bg-indigo-50 dark:bg-indigo-400/20
                               border border-indigo-200/70 dark:border-indigo-400/35">
                {task.project}
              </span>
            )}

            {/* In-process */}
            {task.status === 'en_proceso' && (
              <button onClick={handleStatusCycle}
                className="chip shrink-0
                           text-blue-700 dark:text-blue-200
                           bg-blue-50 dark:bg-blue-400/20
                           border border-blue-200/70 dark:border-blue-400/35">
                <span className="w-[5px] h-[5px] rounded-full bg-blue-500 animate-pulse" />
                En proceso
              </button>
            )}

            {/* Due date */}
            {task.dueDate && !done && (
              <span className={cn('chip shrink-0', overdue
                ? 'text-red-700 dark:text-red-200 bg-red-50 dark:bg-red-400/20 border border-red-200/70 dark:border-red-400/35'
                : dueToday
                ? 'text-amber-700 dark:text-amber-200 bg-amber-50 dark:bg-amber-400/20 border border-amber-200/70 dark:border-amber-400/35'
                : 'text-[rgba(60,60,67,.65)] dark:text-[rgba(235,235,245,.75)] bg-[rgba(0,0,0,.05)] dark:bg-[rgba(255,255,255,.12)] border border-[rgba(0,0,0,.06)] dark:border-[rgba(255,255,255,.14)]',
              )}>
                <Clock className="w-3 h-3 shrink-0" strokeWidth={2.5} />
                {overdue ? 'Vencida' : dueToday ? 'Hoy' : formatDate(task.dueDate)}
              </span>
            )}

            {/* Alta priority badge */}
            {task.priority === 'alta' && !done && (
              <span className="chip shrink-0
                               text-red-700 dark:text-red-200
                               bg-red-50 dark:bg-red-400/20
                               border border-red-200/70 dark:border-red-400/35">
                <span className="w-[5px] h-[5px] rounded-full bg-red-500" />
                Alta
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
