'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  X, Trash2, Copy, Clock, Tag, Flag, FolderKanban,
  CheckCircle2, RotateCcw, Edit3, Save, AlertCircle,
} from 'lucide-react'
import { type Task, type Priority, type Status, type Category } from '@/types'
import { useTaskStore } from '@/store/tasks'
import {
  PRIORITY_CONFIG, CATEGORY_CONFIG, STATUS_CONFIG,
  cn, formatDate, formatRelative, ALL_PROJECTS, ALL_CATEGORIES,
} from '@/lib/utils'
import { toast } from 'sonner'

interface TaskDrawerProps { task: Task; onClose: () => void }

export function TaskDrawer({ task, onClose }: TaskDrawerProps) {
  const { updateTask, deleteTask, duplicateTask, completeTask, restoreTask, customProjects } = useTaskStore()
  const allProjects = [...new Set([...ALL_PROJECTS, ...customProjects])].sort()
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description ?? '')
  const [note, setNote] = useState(task.note ?? '')

  const done = task.status === 'completado'
  const priorityCfg = PRIORITY_CONFIG[task.priority]
  const categoryCfg = CATEGORY_CONFIG[task.category] ?? CATEGORY_CONFIG.otros

  function save() {
    updateTask(task.id, { title, description: description || undefined, note: note || undefined })
    setEditing(false)
    toast.success('Guardado')
  }

  function handleDelete() {
    deleteTask(task.id)
    toast.error('Tarea eliminada')
    onClose()
  }

  function handleDuplicate() {
    duplicateTask(task.id)
    toast.success('Tarea duplicada')
    onClose()
  }

  function handleComplete() {
    if (done) {
      restoreTask(task.id)
      toast.success('Restaurada')
    } else {
      completeTask(task.id)
      toast.success('¡Completado! 🎉')
      onClose()
    }
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
      />

      {/* Drawer */}
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 z-50 flex flex-col shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <span className={cn('chip border border-current', priorityCfg.color, priorityCfg.bg)}>
              <AlertCircle className="w-3 h-3" />
              {priorityCfg.label}
            </span>
            <span className="chip bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {categoryCfg.emoji} {categoryCfg.label}
            </span>
          </div>
          <div className="flex items-center gap-1">
            {!editing ? (
              <button onClick={() => setEditing(true)} className="btn-ghost p-2 rounded-lg">
                <Edit3 className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={save} className="btn-primary py-1.5 text-xs flex items-center gap-1">
                <Save className="w-3.5 h-3.5" />
                Guardar
              </button>
            )}
            <button onClick={onClose} className="btn-ghost p-2 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
          {/* Title */}
          <div>
            {editing ? (
              <textarea
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-lg font-semibold text-slate-900 dark:text-white bg-slate-50 dark:bg-slate-800 rounded-xl p-3 resize-none outline-none border border-brand-300 dark:border-brand-700"
                rows={2}
                autoFocus
              />
            ) : (
              <h2 className={cn(
                'text-lg font-semibold text-slate-900 dark:text-white',
                done && 'line-through text-slate-400 dark:text-slate-500'
              )}>
                {task.title}
              </h2>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Descripción</label>
            {editing ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Agrega una descripción..."
                className="mt-1 w-full text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded-xl p-3 resize-none outline-none border border-slate-200 dark:border-slate-700 focus:border-brand-300 dark:focus:border-brand-700"
                rows={3}
              />
            ) : (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {task.description || <span className="italic opacity-50">Sin descripción</span>}
              </p>
            )}
          </div>

          {/* Fields */}
          <div className="space-y-3">
            <FieldRow label="Prioridad" icon={<Flag className="w-4 h-4" />}>
              <div className="flex gap-1.5">
                {(['alta', 'media', 'baja'] as Priority[]).map((p) => {
                  const cfg = PRIORITY_CONFIG[p]
                  return (
                    <button
                      key={p}
                      onClick={() => updateTask(task.id, { priority: p })}
                      className={cn(
                        'chip border transition-all',
                        task.priority === p ? `${cfg.bg} ${cfg.color} border-current` : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-transparent'
                      )}
                    >
                      {cfg.label}
                    </button>
                  )
                })}
              </div>
            </FieldRow>

            <FieldRow label="Estado" icon={<CheckCircle2 className="w-4 h-4" />}>
              <div className="flex gap-1.5">
                {(['pendiente', 'en_proceso'] as Status[]).map((s) => {
                  const cfg = STATUS_CONFIG[s]
                  return (
                    <button
                      key={s}
                      onClick={() => !done && updateTask(task.id, { status: s })}
                      className={cn(
                        'chip border transition-all',
                        task.status === s ? `${cfg.bg} ${cfg.color} border-current` : 'bg-slate-100 dark:bg-slate-800 text-slate-500 border-transparent'
                      )}
                    >
                      {cfg.label}
                    </button>
                  )
                })}
              </div>
            </FieldRow>

            <FieldRow label="Categoría" icon={<Tag className="w-4 h-4" />}>
              <select
                value={task.category}
                onChange={(e) => updateTask(task.id, { category: e.target.value as Category })}
                className="text-sm bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg px-2 py-1 outline-none border border-transparent focus:border-brand-300"
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{CATEGORY_CONFIG[c]?.emoji} {CATEGORY_CONFIG[c]?.label}</option>
                ))}
              </select>
            </FieldRow>

            <FieldRow label="Proyecto" icon={<FolderKanban className="w-4 h-4" />}>
              <select
                value={task.project ?? ''}
                onChange={(e) => updateTask(task.id, { project: e.target.value || undefined })}
                className="text-sm bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg px-2 py-1 outline-none border border-transparent focus:border-brand-300"
              >
                <option value="">Sin proyecto</option>
                {allProjects.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </FieldRow>

            <FieldRow label="Fecha límite" icon={<Clock className="w-4 h-4" />}>
              <input
                type="date"
                value={task.dueDate ? task.dueDate.split('T')[0] : ''}
                onChange={(e) => updateTask(task.id, { dueDate: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                className="text-sm bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg px-2 py-1 outline-none border border-transparent focus:border-brand-300"
              />
            </FieldRow>
          </div>

          {/* Note */}
          <div>
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Nota rápida</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onBlur={() => updateTask(task.id, { note: note || undefined })}
              placeholder="Agrega una nota..."
              className="mt-1 w-full text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 rounded-xl p-3 resize-none outline-none border border-slate-200 dark:border-slate-700 focus:border-brand-300"
              rows={3}
            />
          </div>

          {/* Meta */}
          <div className="text-xs text-slate-400 dark:text-slate-500 space-y-1 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p>Creado {formatRelative(task.createdAt)}</p>
            {task.completedAt && <p>Completado {formatRelative(task.completedAt)}</p>}
            <p>Origen: {task.origin}</p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex gap-2">
          <button
            onClick={handleComplete}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95',
              done
                ? 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            )}
          >
            {done ? <><RotateCcw className="w-4 h-4" /> Restaurar</> : <><CheckCircle2 className="w-4 h-4" /> Completar</>}
          </button>
          <button onClick={handleDuplicate} className="btn-ghost p-2.5 rounded-xl">
            <Copy className="w-4 h-4" />
          </button>
          <button onClick={handleDelete} className="p-2.5 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </>
  )
}

function FieldRow({ label, icon, children }: { label: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500 mt-1 w-24 shrink-0 text-xs font-medium">
        {icon}
        {label}
      </div>
      <div className="flex-1">{children}</div>
    </div>
  )
}
