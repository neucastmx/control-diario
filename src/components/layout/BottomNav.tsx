'use client'

import { Sun, Star, User, Briefcase, Settings } from 'lucide-react'
import { useTaskStore } from '@/store/tasks'
import { type View } from '@/types'
import { cn } from '@/lib/utils'
import { motion } from 'framer-motion'

const TABS: { icon: React.ElementType; label: string; view: View }[] = [
  { icon: Sun,       label: 'Hoy',      view: 'hoy' },
  { icon: Star,      label: 'Urgente',  view: 'alta' },
  { icon: User,      label: 'Personal', view: 'personal' },
  { icon: Briefcase, label: 'Trabajo',  view: 'trabajo' },
]

export function BottomNav({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { currentView, setView } = useTaskStore()

  return (
    /* Floating pill — centered, 16px from screen bottom, safe area aware */
    <nav className="lg:hidden fixed bottom-4 left-1/2 -translate-x-1/2 z-40"
         style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="glass-nav flex items-center px-2 py-1.5">
        {TABS.map(({ icon: Icon, label, view }) => {
          const active = currentView === view
          return (
            <motion.button
              key={view}
              onClick={() => setView(view)}
              whileTap={{ scale: 0.88 }}
              className="relative flex flex-col items-center gap-0.5 px-3.5 py-1.5
                         min-w-[60px] min-h-[44px] justify-center"
            >
              {/* Active pill highlight */}
              {active && (
                <motion.div
                  layoutId="nav-active"
                  className="absolute inset-1 rounded-2xl bg-white/65 dark:bg-white/10
                             border border-white/80 dark:border-white/15 shadow-sm"
                  transition={{ type: 'spring', damping: 26, stiffness: 380 }}
                />
              )}
              <Icon
                className={cn(
                  'relative w-5 h-5 transition-colors duration-200',
                  active
                    ? 'text-indigo-600 dark:text-indigo-300'
                    : 'text-[rgba(60,60,67,.50)] dark:text-[rgba(235,235,245,.45)]',
                )}
                strokeWidth={active ? 2.5 : 2}
              />
              <span className={cn(
                'relative text-[10px] font-semibold transition-colors duration-200',
                active
                  ? 'text-indigo-600 dark:text-indigo-300'
                  : 'text-[rgba(60,60,67,.45)] dark:text-[rgba(235,235,245,.40)]',
              )}>
                {label}
              </span>
            </motion.button>
          )
        })}

        <div className="w-px h-8 bg-[rgba(0,0,0,.10)] dark:bg-[rgba(255,255,255,.10)] mx-1" />

        <motion.button
          onClick={onOpenSettings}
          whileTap={{ scale: 0.88 }}
          className="flex flex-col items-center gap-0.5 px-3.5 py-1.5
                     min-w-[52px] min-h-[44px] justify-center"
        >
          <Settings className="w-5 h-5 text-[rgba(60,60,67,.45)] dark:text-[rgba(235,235,245,.40)]" strokeWidth={2} />
          <span className="text-[10px] font-semibold text-[rgba(60,60,67,.40)] dark:text-[rgba(235,235,245,.35)]">
            Config
          </span>
        </motion.button>
      </div>
    </nav>
  )
}
