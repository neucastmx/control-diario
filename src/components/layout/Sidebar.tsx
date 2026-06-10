'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Sun, Star, Zap, CalendarDays, User, Briefcase, Rocket,
  CheckCircle2, CalendarX, Clock3, Settings, Plus, Bot,
  ChevronDown, ChevronRight, Trash2, FolderPlus,
} from 'lucide-react'
import { useTaskStore } from '@/store/tasks'
import { type View } from '@/types'
import { cn, ALL_PROJECTS } from '@/lib/utils'

interface NavItem { icon: React.ElementType; label: string; view: View; badge?: number }

export function Sidebar({ onOpenSettings }: { onOpenSettings: () => void }) {
  const {
    currentView, setView, getStats, tasks,
    setCaptureOpen, setJarvisOpen, jarvisOpen,
    customProjects, addProject, removeProject,
  } = useTaskStore()
  const stats = getStats()
  const [projOpen, setProjOpen] = useState(true)
  const [newProjectName, setNewProjectName] = useState('')
  const [addingProject, setAddingProject] = useState(false)

  // Merge built-in + custom, show only those with active tasks or custom ones
  const allProjects = [...new Set([
    ...ALL_PROJECTS,
    ...customProjects,
    ...tasks.filter((t) => t.status !== 'completado' && t.project).map((t) => t.project!),
  ])].sort()

  const activeProjects = allProjects.filter((p) =>
    customProjects.includes(p) ||
    tasks.some((t) => t.project === p && t.status !== 'completado')
  )

  function handleAddProject() {
    const name = newProjectName.trim()
    if (!name) return
    addProject(name)
    setNewProjectName('')
    setAddingProject(false)
    setView(`project:${name}` as View)
  }

  const mainNav: NavItem[] = [
    { icon: Sun,          label: 'Hoy',           view: 'hoy',        badge: stats.total },
    { icon: Star,         label: 'Alta prioridad', view: 'alta',       badge: stats.alta },
    { icon: Zap,          label: 'En proceso',     view: 'en_proceso', badge: stats.enProceso },
    { icon: CalendarDays, label: 'Todos',          view: 'todos' },
  ]
  const catNav: NavItem[] = [
    { icon: User,      label: 'Personal',    view: 'personal' },
    { icon: Briefcase, label: 'Trabajo t2ó', view: 'trabajo' },
    { icon: Rocket,    label: 'Proyectos',   view: 'proyectos' },
  ]
  const archNav: NavItem[] = [
    { icon: CheckCircle2, label: 'Completados', view: 'completados' },
    { icon: CalendarX,    label: 'Vencidos',    view: 'vencidos', badge: stats.vencidos },
    { icon: Clock3,       label: 'Sin fecha',   view: 'sin_fecha' },
  ]

  const subColor = 'text-[rgba(60,60,67,.55)] dark:text-[rgba(242,242,247,.65)]'

  return (
    <aside className="glass-l1 hidden lg:flex flex-col fixed left-0 top-0 bottom-0 w-60 z-30 overflow-y-auto">
      {/* Logo */}
      <div className="px-5 pt-7 pb-5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30"
          style={{ background: 'linear-gradient(145deg,#818CF8,#4F46E5)' }}>
          <Zap className="w-4 h-4 text-white" strokeWidth={2.5} />
        </div>
        <div>
          <p className="font-bold text-[13px] text-[#1C1C1E] dark:text-white leading-none">Control Diario</p>
          <p className={`text-[11px] mt-0.5 ${subColor}`}>Tu Jarvis personal</p>
        </div>
      </div>

      {/* Quick actions */}
      <div className="px-3 pb-5 flex gap-2">
        <button onClick={() => setCaptureOpen(true)}
          className="btn-primary flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[12.5px]">
          <Plus className="w-3.5 h-3.5" strokeWidth={2.5} /> Agregar
        </button>
        <button onClick={() => setJarvisOpen(!jarvisOpen)}
          className={cn(
            'flex items-center gap-1.5 px-3 py-2.5 rounded-2xl text-[12.5px] font-semibold transition-all',
            jarvisOpen
              ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/25'
              : `bg-black/[.06] dark:bg-white/[.08] ${subColor}`,
          )}>
          <Bot className="w-3.5 h-3.5" /> Jarvis
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-5 overflow-y-auto pb-4">
        <NavGroup items={mainNav} current={currentView} onSelect={setView} />

        <div>
          <SectionLabel>Categorías</SectionLabel>
          <NavGroup items={catNav} current={currentView} onSelect={setView} />
        </div>

        <div>
          <SectionLabel>Archivo</SectionLabel>
          <NavGroup items={archNav} current={currentView} onSelect={setView} />
        </div>

        {/* Projects — with create button */}
        <div>
          <div className="flex items-center justify-between px-1 mb-1">
            <button onClick={() => setProjOpen((p) => !p)} className="flex items-center gap-1">
              <SectionLabel>Proyectos</SectionLabel>
              {projOpen
                ? <ChevronDown className={`w-3 h-3 ${subColor}`} />
                : <ChevronRight className={`w-3 h-3 ${subColor}`} />}
            </button>
            <button
              onClick={() => { setProjOpen(true); setAddingProject(true) }}
              title="Nuevo proyecto"
              className={`p-1 rounded-lg hover:bg-black/[.06] dark:hover:bg-white/[.08] transition-colors ${subColor}`}>
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* New project input */}
          <AnimatePresence>
            {addingProject && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden mb-1"
              >
                <div className="flex items-center gap-1.5 px-1 pb-1">
                  <input
                    autoFocus
                    type="text"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddProject()
                      if (e.key === 'Escape') { setAddingProject(false); setNewProjectName('') }
                    }}
                    placeholder="Nombre del proyecto…"
                    className="flex-1 text-[12px] font-medium bg-white/60 dark:bg-white/[.07]
                               text-[#1C1C1E] dark:text-white placeholder:text-[rgba(60,60,67,.40)]
                               rounded-xl px-2.5 py-1.5 outline-none
                               border border-white/70 dark:border-white/10
                               focus:border-indigo-400/50"
                  />
                  <button
                    onClick={handleAddProject}
                    disabled={!newProjectName.trim()}
                    className="p-1.5 rounded-xl bg-indigo-500 text-white disabled:opacity-40 disabled:cursor-not-allowed">
                    <Plus className="w-3 h-3" strokeWidth={2.5} />
                  </button>
                </div>
                <p className={`px-1 text-[10px] ${subColor}`}>Enter para crear · Esc para cancelar</p>
              </motion.div>
            )}
          </AnimatePresence>

          {projOpen && activeProjects.map((project) => {
            const count = tasks.filter((t) => t.project === project && t.status !== 'completado').length
            const view = `project:${project}` as View
            const active = currentView === view
            const isCustom = customProjects.includes(project)
            return (
              <div key={project} className="group flex items-center">
                <button onClick={() => setView(view)}
                  className={cn('sidebar-item flex-1 text-left min-w-0', active && 'active')}>
                  <span className={cn('w-1.5 h-1.5 rounded-full shrink-0',
                    active ? 'bg-indigo-500' : 'bg-[rgba(120,120,128,.35)]')} />
                  <span className="flex-1 truncate">{project}</span>
                  {count > 0 && (
                    <span className={`text-[10px] tabular-nums font-bold ${subColor}`}>{count}</span>
                  )}
                </button>
                {isCustom && (
                  <button
                    onClick={() => removeProject(project)}
                    className={`shrink-0 p-1 rounded-lg opacity-0 group-hover:opacity-60 hover:!opacity-100
                               hover:text-red-500 transition-all ${subColor}`}
                    title="Eliminar proyecto">
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            )
          })}

          {activeProjects.length === 0 && !addingProject && (
            <button onClick={() => setAddingProject(true)}
              className={`w-full text-left text-[12px] ${subColor} px-2 py-1.5 hover:text-indigo-500 transition-colors`}>
              + Crear primer proyecto
            </button>
          )}
        </div>
      </nav>

      {/* Settings */}
      <div className="px-3 pb-6 pt-3 border-t border-[rgba(0,0,0,.06)] dark:border-[rgba(255,255,255,.06)]">
        <button onClick={onOpenSettings} className="sidebar-item w-full">
          <Settings className="w-3.5 h-3.5" /> Configuración
        </button>
      </div>
    </aside>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[10px] font-bold uppercase tracking-widest px-1 mb-1 select-none
                  text-[rgba(60,60,67,.45)] dark:text-[rgba(242,242,247,.55)]">
      {children}
    </p>
  )
}

function NavGroup({ items, current, onSelect }: { items: NavItem[]; current: View; onSelect: (v: View) => void }) {
  return (
    <div className="space-y-0.5">
      {items.map(({ icon: Icon, label, view, badge }) => {
        const active = current === view
        return (
          <motion.button key={view} onClick={() => onSelect(view)} whileTap={{ scale: 0.97 }}
            className={cn('sidebar-item w-full', active && 'active')}>
            <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={active ? 2.5 : 2} />
            <span className="flex-1 text-left">{label}</span>
            {badge !== undefined && badge > 0 && (
              <span className={cn(
                'text-[10px] font-bold tabular-nums px-1.5 py-0.5 rounded-full min-w-[18px] text-center',
                active
                  ? 'bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300'
                  : 'bg-[rgba(0,0,0,.07)] dark:bg-[rgba(255,255,255,.10)] text-[rgba(60,60,67,.60)] dark:text-[rgba(235,235,245,.50)]',
              )}>
                {badge}
              </span>
            )}
          </motion.button>
        )
      })}
    </div>
  )
}
