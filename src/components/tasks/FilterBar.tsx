'use client'

import { useTaskStore } from '@/store/tasks'
import { PRIORITY_CONFIG, CATEGORY_CONFIG, cn } from '@/lib/utils'
import { X } from 'lucide-react'

export function FilterBar() {
  const { filterPriority, filterCategory, setFilterPriority, setFilterCategory } = useTaskStore()
  const has = filterPriority || filterCategory

  const priorities = ['alta', 'media', 'baja'] as const
  const categories = [
    'personal', 'trabajo', 'proyectos', 'finanzas',
    'compras', 'correos', 'revision', 'otros',
  ] as const

  return (
    <div className="relative mt-2 mb-1">
      {/* Fade hint — small on mobile */}
      <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-8 z-10
                      bg-gradient-to-l from-[#F5F0FF]/80 dark:from-[#050208]/80 to-transparent" />

      <div className="scroll-x flex items-center gap-1.5 pr-6">
        {/* Priority */}
        {priorities.map((p) => {
          const cfg = PRIORITY_CONFIG[p]
          const active = filterPriority === p
          return (
            <button
              key={p}
              onClick={() => setFilterPriority(active ? null : p)}
              className={cn(
                'chip shrink-0 border transition-all duration-150 min-h-[32px]',
                active
                  ? `${cfg.bg} ${cfg.color} ring-1 ring-current/30`
                  : 'bg-white/50 dark:bg-white/[.06] border-white/60 dark:border-white/[.10] text-[rgba(60,60,67,.70)] dark:text-[rgba(235,235,245,.60)]',
              )}
            >
              <span className={cn('w-[5px] h-[5px] rounded-full flex-shrink-0', cfg.dot)} />
              {cfg.label}
            </button>
          )
        })}

        <span className="w-px h-4 bg-[rgba(0,0,0,.12)] dark:bg-[rgba(255,255,255,.12)] shrink-0 mx-0.5" />

        {/* Category */}
        {categories.map((c) => {
          const cfg = CATEGORY_CONFIG[c]
          const active = filterCategory === c
          return (
            <button
              key={c}
              onClick={() => setFilterCategory(active ? null : c)}
              className={cn(
                'chip shrink-0 border transition-all duration-150 min-h-[32px]',
                active
                  ? 'bg-[#1C1C1E]/80 dark:bg-white/80 border-transparent text-white dark:text-[#1C1C1E]'
                  : 'bg-white/50 dark:bg-white/[.06] border-white/60 dark:border-white/[.10] text-[rgba(60,60,67,.70)] dark:text-[rgba(235,235,245,.60)]',
              )}
            >
              {cfg.label}
            </button>
          )
        })}

        {has && (
          <button
            onClick={() => { setFilterPriority(null); setFilterCategory(null) }}
            className="chip shrink-0 bg-rose-50/80 dark:bg-rose-500/15
                       text-rose-600 dark:text-rose-400
                       border border-rose-200/60 dark:border-rose-400/20 min-h-[32px]"
          >
            <X className="w-3 h-3" /> Limpiar
          </button>
        )}
      </div>
    </div>
  )
}
