'use client'

import { motion } from 'framer-motion'
import { useTaskStore } from '@/store/tasks'
import { Zap, AlertCircle, Timer, CheckCircle2, CalendarX, FolderDot } from 'lucide-react'
import { cn } from '@/lib/utils'

const CARDS = [
  { key: 'total',          label: 'Activos',    icon: Zap,          color: '#6366F1', bg: 'rgba(99,102,241,.12)' },
  { key: 'alta',           label: 'Urgentes',   icon: AlertCircle,  color: '#EF4444', bg: 'rgba(239,68,68,.12)'  },
  { key: 'enProceso',      label: 'En proceso', icon: Timer,        color: '#3B82F6', bg: 'rgba(59,130,246,.12)' },
  { key: 'completadosHoy', label: 'Hoy ✓',      icon: CheckCircle2, color: '#10B981', bg: 'rgba(16,185,129,.12)' },
  { key: 'vencidos',       label: 'Vencidos',   icon: CalendarX,    color: '#F59E0B', bg: 'rgba(245,158,11,.12)' },
  { key: 'activos',        label: 'Proyectos',  icon: FolderDot,    color: '#8B5CF6', bg: 'rgba(139,92,246,.12)' },
]

export function DashboardStats() {
  const stats = useTaskStore((s) => s.getStats())

  return (
    <div className="px-3 sm:px-4 lg:px-6 pt-3 pb-2">
      {/* 2 cols mobile → 3 cols sm → 6 cols desktop */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {CARDS.map(({ key, label, icon: Icon, color, bg }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, delay: i * 0.04 }}
            className="glass-stat px-3 py-3 flex items-center gap-2.5 lg:flex-col lg:items-start lg:gap-2"
          >
            {/* Icon */}
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={{ background: bg }}
            >
              <Icon className="w-4 h-4" style={{ color }} strokeWidth={2.5} />
            </div>
            {/* Number + label */}
            <div className="min-w-0">
              <p className="text-[22px] font-black leading-none tracking-tight
                            text-[#1C1C1E] dark:text-white tabular-nums">
                {stats[key as keyof typeof stats] as number}
              </p>
              <p className="text-[10px] font-semibold mt-0.5 leading-none truncate
                            text-[rgba(60,60,67,.55)] dark:text-[rgba(235,235,245,.50)]">
                {label}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
