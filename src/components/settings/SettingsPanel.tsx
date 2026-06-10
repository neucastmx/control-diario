'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import {
  X, Moon, Sun, Volume2, VolumeX, Database, Download,
  Upload, Trash2, Key, User, RotateCcw, Copy, Check, Bell, BellOff,
} from 'lucide-react'
import { useTaskStore } from '@/store/tasks'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import {
  requestNotificationPermission, canNotify, checkDueTasksAndNotify,
} from '@/services/notifications'

interface SettingsPanelProps { onClose: () => void }

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const { settings, updateSettings, tasks, loadDemo, clearAll, clearCompleted } = useTaskStore()
  const [apiKeyVisible, setApiKeyVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const [notifGranted, setNotifGranted] = useState(() =>
    typeof window !== 'undefined' && canNotify()
  )

  async function handleEnableNotifications() {
    const ok = await requestNotificationPermission()
    setNotifGranted(ok)
    if (ok) {
      checkDueTasksAndNotify(tasks)
      toast.success('Notificaciones activadas ✓')
    } else {
      toast.error('Permiso denegado. Actívalo en la configuración del navegador.')
    }
  }

  function handleTestNotification() {
    checkDueTasksAndNotify(tasks)
    toast.info('Revisando tareas pendientes…')
  }

  function exportTasks() {
    const data = JSON.stringify(tasks, null, 2)
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `control-diario-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Tareas exportadas')
  }

  function importTasks() {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const data = JSON.parse(ev.target?.result as string)
          if (Array.isArray(data)) {
            useTaskStore.setState({ tasks: data })
            toast.success(`${data.length} tareas importadas`)
          }
        } catch {
          toast.error('Archivo inválido')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  async function copyDailySummary() {
    const active = tasks.filter((t) => t.status !== 'completado')
    const alta = active.filter((t) => t.priority === 'alta')
    const enProceso = active.filter((t) => t.status === 'en_proceso')
    const summary = [
      `📊 Resumen Control Diario — ${new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}`,
      '',
      `Total activos: ${active.length}`,
      `Alta prioridad: ${alta.length}`,
      `En proceso: ${enProceso.length}`,
      '',
      '🔴 Alta prioridad:',
      ...alta.map((t) => `• ${t.title}`),
      '',
      '⚡ En proceso:',
      ...enProceso.map((t) => `• ${t.title}`),
    ].join('\n')

    await navigator.clipboard.writeText(summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
    toast.success('Resumen copiado')
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-md z-[60]"
      />

      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="fixed right-0 top-0 bottom-0 w-full max-w-sm z-[61] flex flex-col overflow-y-auto"
        style={settings.darkMode ? {
          background: 'rgba(22, 12, 45, 0.88)',
          backdropFilter: 'blur(80px) saturate(180%)',
          WebkitBackdropFilter: 'blur(80px) saturate(180%)',
          borderLeft: '1px solid rgba(255,255,255,.14)',
          boxShadow: '-4px 0 48px rgba(0,0,0,.50), inset 1.5px 0 0 rgba(255,255,255,.10)',
        } : {
          background: 'rgba(248,245,255,0.88)',
          backdropFilter: 'blur(80px) saturate(200%)',
          WebkitBackdropFilter: 'blur(80px) saturate(200%)',
          borderLeft: '1px solid rgba(255,255,255,.65)',
          boxShadow: '-4px 0 40px rgba(100,60,200,.12), inset 1.5px 0 0 rgba(255,255,255,.90)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-5 sticky top-0"
          style={settings.darkMode ? {
            background: 'rgba(22,12,45,0.80)',
            backdropFilter: 'blur(40px)',
            borderBottom: '1px solid rgba(255,255,255,.10)',
          } : {
            background: 'rgba(248,245,255,0.80)',
            backdropFilter: 'blur(40px)',
            borderBottom: '1px solid rgba(0,0,0,.07)',
          }}
        >
          <h2 className={cn('font-bold text-[15px]', settings.darkMode ? 'text-white' : 'text-[#1C1C1E]')}>
            Configuración
          </h2>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 px-5 py-5 space-y-6">
          {/* Profile */}
          <Section title="Perfil" icon={<User className="w-4 h-4" />} dark={settings.darkMode}>
            <div>
              <label className={cn('text-xs font-medium', settings.darkMode ? 'text-white/60' : 'text-slate-500')}>
                Tu nombre
              </label>
              <input
                type="text"
                value={settings.userName}
                onChange={(e) => updateSettings({ userName: e.target.value })}
                className={cn(
                  'mt-1 w-full text-sm rounded-xl px-3 py-2.5 outline-none border',
                  settings.darkMode
                    ? 'bg-white/10 text-white border-white/15 placeholder:text-white/30 focus:border-indigo-400/50'
                    : 'bg-black/[.05] text-[#1C1C1E] border-black/[.08] focus:border-indigo-400/50'
                )}
              />
            </div>
          </Section>

          {/* Appearance */}
          <Section title="Apariencia" icon={<Sun className="w-4 h-4" />} dark={settings.darkMode}>
            <Toggle dark={settings.darkMode}
              label="Modo oscuro" description="Tema oscuro para mayor comodidad"
              icon={settings.darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              value={settings.darkMode} onChange={(v) => updateSettings({ darkMode: v })}
            />
          </Section>

          {/* Voice */}
          <Section title="Voz" icon={<Volume2 className="w-4 h-4" />} dark={settings.darkMode}>
            <Toggle dark={settings.darkMode}
              label="Dictado por voz" description="Activa el micrófono en la captura rápida"
              icon={settings.voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              value={settings.voiceEnabled} onChange={(v) => updateSettings({ voiceEnabled: v })}
            />
          </Section>

          {/* Notifications */}
          <Section title="Notificaciones" icon={<Bell className="w-4 h-4" />} dark={settings.darkMode}>
            <div className="space-y-2.5">
              <div className="flex items-start gap-3">
                <div className={cn('w-2 h-2 rounded-full mt-1.5 shrink-0',
                  notifGranted ? 'bg-emerald-400' : 'bg-amber-400')} />
                <div className="flex-1">
                  <p className={cn('text-[13px] font-semibold', settings.darkMode ? 'text-white' : 'text-[#1C1C1E]')}>
                    {notifGranted ? 'Notificaciones activas' : 'Notificaciones inactivas'}
                  </p>
                  <p className={cn('text-[11px] mt-0.5', settings.darkMode ? 'text-white/55' : 'text-slate-500')}>
                    {notifGranted ? 'Recibirás alertas de tareas vencidas y urgentes' : 'Activa para recibir recordatorios de tareas vencidas'}
                  </p>
                </div>
              </div>
              <ActionButton dark={settings.darkMode}
                icon={<Bell className="w-4 h-4" />}
                label={notifGranted ? 'Probar notificación ahora' : 'Activar notificaciones'}
                onClick={notifGranted ? handleTestNotification : handleEnableNotifications}
              />
            </div>
          </Section>

          {/* AI */}
          <Section title="Inteligencia artificial" icon={<Key className="w-4 h-4" />} dark={settings.darkMode}>
            <div>
              <label className={cn('text-xs font-medium', settings.darkMode ? 'text-white/60' : 'text-slate-500')}>
                OpenAI API Key
              </label>
              <p className={cn('text-[11px] mt-0.5', settings.darkMode ? 'text-white/40' : 'text-slate-400')}>
                Sin key se usa el organizador local inteligente.
              </p>
              <div className="relative mt-2">
                <input
                  type={apiKeyVisible ? 'text' : 'password'}
                  value={settings.openaiApiKey ?? ''}
                  onChange={(e) => updateSettings({ openaiApiKey: e.target.value || undefined })}
                  placeholder="sk-..."
                  className={cn(
                    'w-full text-[13px] font-mono rounded-xl px-3 py-2.5 pr-14 outline-none border',
                    settings.darkMode
                      ? 'bg-white/10 text-white border-white/15 placeholder:text-white/25 focus:border-indigo-400/50'
                      : 'bg-black/[.05] text-[#1C1C1E] border-black/[.08] placeholder:text-black/25 focus:border-indigo-400/50'
                  )}
                />
                <button onClick={() => setApiKeyVisible(!apiKeyVisible)}
                  className={cn('absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-semibold',
                    settings.darkMode ? 'text-white/50 hover:text-white' : 'text-slate-400 hover:text-slate-700')}>
                  {apiKeyVisible ? 'Ocultar' : 'Ver'}
                </button>
              </div>
            </div>
          </Section>

          {/* Datos */}
          <Section title="Datos" icon={<Database className="w-4 h-4" />} dark={settings.darkMode}>
            <div className="space-y-1">
              <ActionButton dark={settings.darkMode} icon={<Download className="w-4 h-4" />} label="Exportar tareas a JSON" onClick={exportTasks} />
              <ActionButton dark={settings.darkMode} icon={<Upload className="w-4 h-4" />} label="Importar tareas desde JSON" onClick={importTasks} />
              <ActionButton dark={settings.darkMode}
                icon={copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                label="Copiar resumen del día" onClick={copyDailySummary}
              />
            </div>
          </Section>

          {/* Zona peligrosa */}
          <Section title="Zona peligrosa" icon={<Trash2 className="w-4 h-4 text-red-400" />} dark={settings.darkMode}>
            <div className="space-y-1">
              <ActionButton dark={settings.darkMode} icon={<RotateCcw className="w-4 h-4" />} label="Cargar datos demo"
                onClick={() => { loadDemo(); toast.success('Datos demo cargados') }} />
              <ActionButton dark={settings.darkMode} danger icon={<Trash2 className="w-4 h-4" />} label="Eliminar tareas completadas"
                onClick={() => { clearCompleted(); toast.success('Completadas eliminadas') }} />
              <ActionButton dark={settings.darkMode} danger icon={<Trash2 className="w-4 h-4" />} label="Eliminar todas las tareas"
                onClick={() => { if (confirm('¿Estás seguro?')) { clearAll(); toast.error('Todas las tareas eliminadas') } }} />
            </div>
          </Section>
        </div>
      </motion.div>
    </>
  )
}

function Section({ title, icon, children, dark }: {
  title: string; icon: React.ReactNode; children: React.ReactNode; dark?: boolean
}) {
  return (
    <div>
      <div className={cn('flex items-center gap-2 font-bold text-[11px] uppercase tracking-widest mb-3',
        dark ? 'text-white/40' : 'text-[rgba(60,60,67,.45)]')}>
        <span>{icon}</span>
        {title}
      </div>
      <div className={cn('rounded-2xl overflow-hidden divide-y',
        dark ? 'bg-white/[.07] divide-white/[.08]' : 'bg-black/[.04] divide-black/[.06]')}>
        {children}
      </div>
    </div>
  )
}

function Toggle({ label, description, icon, value, onChange, dark }: {
  label: string; description: string; icon: React.ReactNode
  value: boolean; onChange: (v: boolean) => void; dark?: boolean
}) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <span className={dark ? 'text-white/60' : 'text-[rgba(60,60,67,.55)]'}>{icon}</span>
        <div className="min-w-0">
          <p className={cn('text-[13.5px] font-semibold leading-none', dark ? 'text-white' : 'text-[#1C1C1E]')}>
            {label}
          </p>
          <p className={cn('text-[11px] mt-0.5', dark ? 'text-white/50' : 'text-[rgba(60,60,67,.50)]')}>
            {description}
          </p>
        </div>
      </div>
      <button onClick={() => onChange(!value)}
        className={cn('relative w-[51px] h-[31px] rounded-full transition-all duration-300',
          value
            ? 'bg-[#34C759]'
            : dark ? 'bg-white/20' : 'bg-[rgba(120,120,128,.22)]')}>
        <motion.div animate={{ x: value ? 22 : 2 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="absolute top-[3px] w-[25px] h-[25px] rounded-full bg-white shadow-md" />
      </button>
    </div>
  )
}

function ActionButton({ icon, label, onClick, danger, dark }: {
  icon: React.ReactNode; label: string; onClick: () => void; danger?: boolean; dark?: boolean
}) {
  return (
    <button onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-3 text-[13.5px] font-medium transition-all active:scale-[.98]',
        danger
          ? dark ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'
          : dark ? 'text-white/85 hover:bg-white/10'   : 'text-[#1C1C1E] hover:bg-black/[.05]'
      )}
    >
      <span className={cn(danger
        ? 'text-red-400'
        : dark ? 'text-white/45' : 'text-[rgba(60,60,67,.45)]'
      )}>{icon}</span>
      {label}
    </button>
  )
}
