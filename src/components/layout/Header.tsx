'use client'

import { useState } from 'react'
import { Search, Plus, Bot, X, Cloud, CloudOff, Loader2 } from 'lucide-react'
import { useTaskStore } from '@/store/tasks'
import { getGreeting, cn } from '@/lib/utils'
import { AnimatePresence, motion } from 'framer-motion'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const VIEW_LABELS: Record<string, string> = {
  hoy: 'Hoy', todos: 'Todos', alta: 'Alta prioridad', en_proceso: 'En proceso',
  personal: 'Personal', trabajo: 'Trabajo t2ó', proyectos: 'Proyectos',
  completados: 'Completados', vencidos: 'Vencidos', sin_fecha: 'Sin fecha',
}

export function Header({ onOpenSettings, syncing, synced, supabaseEnabled }: {
  onOpenSettings: () => void
  syncing?: boolean
  synced?: boolean
  supabaseEnabled?: boolean
}) {
  const { currentView, searchQuery, setSearch, setJarvisOpen, jarvisOpen, settings, setCaptureOpen } =
    useTaskStore()
  const [searchOpen, setSearchOpen] = useState(false)

  const label = currentView.startsWith('project:')
    ? currentView.replace('project:', '')
    : VIEW_LABELS[currentView] ?? currentView

  return (
    <header className="glass-header sticky top-0 z-20 px-3 sm:px-4 lg:px-6">
      {/* Mobile search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-2 py-3 lg:hidden"
          >
            <div className="flex-1 flex items-center gap-2 px-3 py-2.5 rounded-2xl
                            bg-black/[.07] dark:bg-white/[.09]">
              <Search className="w-4 h-4 shrink-0 text-[rgba(60,60,67,.50)]" />
              <input
                autoFocus
                type="text"
                placeholder="Buscar pendientes…"
                value={searchQuery}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 text-[15px] bg-transparent outline-none
                           text-[#1C1C1E] dark:text-white
                           placeholder:text-[rgba(60,60,67,.40)]"
              />
              {searchQuery && (
                <button onClick={() => setSearch('')}>
                  <X className="w-4 h-4 text-[rgba(60,60,67,.45)]" />
                </button>
              )}
            </div>
            <button
              onClick={() => { setSearchOpen(false); setSearch('') }}
              className="text-[14px] font-semibold text-indigo-500 dark:text-indigo-400 shrink-0"
            >
              Cancelar
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Normal header row */}
      {!searchOpen && (
        <div className="flex items-center gap-2 py-3">
          {/* Title */}
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-[17px] lg:text-[15px] text-[#1C1C1E] dark:text-white
                           leading-tight tracking-tight truncate">
              {label}
            </h2>
            {currentView === 'hoy' && (
              <p className="text-[11px] font-medium mt-0.5 truncate
                            text-[rgba(60,60,67,.55)] dark:text-[rgba(235,235,245,.50)]">
                {getGreeting()}, {settings.userName}
                <span className="hidden sm:inline">
                  {' · '}{format(new Date(), "EEE d 'de' MMM", { locale: es })}
                </span>
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* Supabase sync indicator */}
            {supabaseEnabled && (
              <div title={syncing ? 'Sincronizando…' : synced ? 'Sincronizado con la nube' : 'Sin conexión'}>
                {syncing
                  ? <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  : synced
                  ? <Cloud className="w-3.5 h-3.5 text-emerald-500" />
                  : <CloudOff className="w-3.5 h-3.5 text-slate-400" />
                }
              </div>
            )}
            {/* Search — mobile icon */}
            <button
              onClick={() => setSearchOpen(true)}
              className="lg:hidden w-9 h-9 flex items-center justify-center rounded-2xl
                         bg-black/[.06] dark:bg-white/[.08]
                         text-[rgba(60,60,67,.70)] dark:text-[rgba(235,235,245,.65)]"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Desktop search bar */}
            <div className="hidden lg:flex items-center gap-2 px-3 py-2 rounded-2xl w-48
                            bg-black/[.06] dark:bg-white/[.08]
                            focus-within:ring-1 focus-within:ring-indigo-400/40
                            focus-within:bg-white/70 dark:focus-within:bg-white/[.12]
                            transition-all">
              <Search className="w-3.5 h-3.5 shrink-0 text-[rgba(60,60,67,.50)]" />
              <input
                type="text"
                placeholder="Buscar…"
                value={searchQuery}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 text-[13px] bg-transparent outline-none
                           text-[#1C1C1E] dark:text-white
                           placeholder:text-[rgba(60,60,67,.40)]"
              />
              {searchQuery && (
                <button onClick={() => setSearch('')}>
                  <X className="w-3 h-3 text-[rgba(60,60,67,.45)]" />
                </button>
              )}
            </div>

            {/* Desktop: Add button */}
            <button
              onClick={() => setCaptureOpen(true)}
              className="hidden lg:flex btn-primary items-center gap-1.5 px-4 py-2 text-[12.5px]"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
              Agregar
            </button>

            {/* Jarvis */}
            <button
              onClick={() => setJarvisOpen(!jarvisOpen)}
              className={cn(
                'w-9 h-9 flex items-center justify-center rounded-2xl transition-all',
                jarvisOpen
                  ? 'bg-violet-500 text-white shadow-lg shadow-violet-500/30'
                  : 'bg-black/[.06] dark:bg-white/[.08] text-[rgba(60,60,67,.70)] dark:text-[rgba(235,235,245,.65)]',
              )}
            >
              <Bot className="w-4 h-4" strokeWidth={jarvisOpen ? 2.5 : 2} />
            </button>
          </div>
        </div>
      )}
    </header>
  )
}
