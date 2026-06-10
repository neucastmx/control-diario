'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Sparkles, Mic, MicOff, Plus, Loader2, Wand2, Check } from 'lucide-react'
import { useTaskStore } from '@/store/tasks'
import { ALL_PROJECTS as BASE_PROJECTS } from '@/lib/utils'
import { organizeWithAI, type ParsedTask } from '@/services/ai'
import { CATEGORY_CONFIG, PRIORITY_CONFIG, ALL_CATEGORIES, cn } from '@/lib/utils'
import { type Category, type Priority } from '@/types'
import { toast } from 'sonner'

interface QuickCaptureProps { onClose: () => void }

export function QuickCapture({ onClose }: QuickCaptureProps) {
  const { addTasks, settings, customProjects } = useTaskStore()
  const ALL_PROJECTS = [...new Set([...BASE_PROJECTS, ...customProjects])].sort()
  const [rawText, setRawText] = useState('')
  const [parsed, setParsed] = useState<ParsedTask[] | null>(null)
  const [loading, setLoading] = useState(false)
  const [recording, setRecording] = useState(false)
  const [mode, setMode] = useState<'capture' | 'review'>('capture')
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const recognitionRef = useRef<SpeechRecognition | null>(null)

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  async function handleOrganize() {
    if (!rawText.trim()) return
    setLoading(true)
    try {
      const tasks = await organizeWithAI(rawText, settings.openaiApiKey)
      setParsed(tasks)
      setMode('review')
    } catch {
      toast.error('Error al procesar. Intenta de nuevo.')
    } finally {
      setLoading(false)
    }
  }

  function handleAdd() {
    if (!parsed) return
    addTasks(parsed.map((t) => ({
      ...t,
      status: 'pendiente',
      tags: t.tags ?? [],
      origin: settings.openaiApiKey ? 'ia' : 'pegado',
    })))
    toast.success(`${parsed.length} tarea${parsed.length > 1 ? 's' : ''} agregada${parsed.length > 1 ? 's' : ''} ✓`)
    onClose()
  }

  function handleQuickAdd() {
    if (!rawText.trim()) return
    addTasks([{
      title: rawText.trim(),
      category: 'otros',
      priority: 'media',
      status: 'pendiente',
      tags: [],
      origin: 'manual',
    }])
    toast.success('Tarea agregada')
    onClose()
  }

  function toggleRecording() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast.error('Tu navegador no soporta reconocimiento de voz')
      return
    }

    if (recording) {
      recognitionRef.current?.stop()
      setRecording(false)
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()
    recognition.lang = 'es-MX'
    recognition.continuous = true
    recognition.interimResults = true

    recognition.onresult = (e) => {
      const transcript = Array.from(e.results)
        .map((r) => r[0].transcript)
        .join('')
      setRawText(transcript)
    }

    recognition.onend = () => setRecording(false)
    recognition.onerror = () => { setRecording(false); toast.error('Error de micrófono') }

    recognitionRef.current = recognition
    recognition.start()
    setRecording(true)
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 20 }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed inset-x-3 sm:inset-x-6 top-[10%] sm:top-1/2 sm:-translate-y-1/2
                   max-w-2xl mx-auto rounded-3xl shadow-2xl z-50 overflow-hidden"
        style={{
          background: 'rgba(252,250,255,0.88)',
          backdropFilter: 'blur(80px) saturate(200%)',
          border: '1px solid rgba(255,255,255,.75)',
          boxShadow: '0 16px 64px rgba(100,60,200,.20), inset 0 1.5px 0 rgba(255,255,255,.95)',
        }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 pt-4 pb-3
                        border-b border-[rgba(0,0,0,.07)]">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-violet-500 to-brand-600 rounded-xl flex items-center justify-center">
              <Wand2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-sm">Captura rápida</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {mode === 'capture' ? 'Escribe o dicta tus pendientes' : `${parsed?.length} tarea${parsed && parsed.length > 1 ? 's' : ''} detectada${parsed && parsed.length > 1 ? 's' : ''}`}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl">
            <X className="w-4 h-4" />
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'capture' ? (
            <motion.div key="capture" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Text area */}
              <div className="px-4 sm:px-6 pt-4 pb-3">
                <textarea
                  ref={textareaRef}
                  value={rawText}
                  onChange={(e) => setRawText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && e.metaKey) handleOrganize() }}
                  placeholder={'Escribe tus pendientes en bruto…\n\nEj: sacar cuentas bancomer, mandar correo a Karla, revisar blog Mitsubishi'}
                  className="w-full h-28 sm:h-36 text-[14px] text-[#1C1C1E] dark:text-white
                             bg-black/[.05] dark:bg-white/[.07] rounded-2xl p-4 resize-none outline-none
                             placeholder:text-[rgba(60,60,67,.40)] leading-relaxed"
                />
              </div>

              {/* Actions */}
              <div className="px-4 sm:px-6 pb-5 flex items-center gap-2">
                {settings.voiceEnabled && (
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={toggleRecording}
                    className={cn(
                      'w-10 h-10 flex items-center justify-center rounded-xl transition-all',
                      recording
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-200'
                    )}
                  >
                    {recording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </motion.button>
                )}

                <button
                  onClick={handleQuickAdd}
                  disabled={!rawText.trim()}
                  className="btn-ghost text-sm disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4 inline mr-1" />
                  Agregar sin IA
                </button>

                <div className="flex-1" />

                <button
                  onClick={handleOrganize}
                  disabled={!rawText.trim() || loading}
                  className={cn(
                    'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all active:scale-95',
                    rawText.trim() && !loading
                      ? 'bg-gradient-to-r from-violet-600 to-brand-600 text-white hover:opacity-90 shadow-md'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  )}
                >
                  {loading
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Procesando...</>
                    : <><Sparkles className="w-4 h-4" /> Organizar con IA</>
                  }
                </button>
              </div>

              <p className="text-center text-xs text-slate-400 dark:text-slate-500 pb-4">
                ⌘ + Enter para organizar · Separa por comas o saltos de línea
              </p>
            </motion.div>
          ) : (
            <motion.div key="review" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>
              <div className="px-6 py-4 max-h-80 overflow-y-auto space-y-2">
                {parsed?.map((task, i) => (
                  <ParsedTaskRow
                    key={i}
                    task={task}
                    onChange={(updated) => {
                      const next = [...(parsed ?? [])]
                      next[i] = updated
                      setParsed(next)
                    }}
                    onRemove={() => setParsed(parsed.filter((_, j) => j !== i))}
                  />
                ))}
              </div>

              <div className="px-6 pb-5 flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                <button onClick={() => { setMode('capture'); setParsed(null) }} className="btn-ghost text-sm">
                  ← Editar texto
                </button>
                <div className="flex-1" />
                <button
                  onClick={handleAdd}
                  className="flex items-center gap-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold transition-all active:scale-95"
                >
                  <Check className="w-4 h-4" />
                  Agregar {parsed?.length} tarea{parsed && parsed.length > 1 ? 's' : ''}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </>
  )
}

function ParsedTaskRow({ task, onChange, onRemove }: {
  task: ParsedTask
  onChange: (t: ParsedTask) => void
  onRemove: () => void
}) {
  const priorityCfg  = PRIORITY_CONFIG[task.priority]
  const categoryCfg  = CATEGORY_CONFIG[task.category] ?? CATEGORY_CONFIG.otros

  return (
    <div className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl">
      <div className={cn('w-2 h-2 rounded-full mt-2 shrink-0', priorityCfg.dot)} />
      <div className="flex-1 min-w-0">
        <input
          value={task.title}
          onChange={(e) => onChange({ ...task, title: e.target.value })}
          className="w-full text-sm font-medium text-slate-800 dark:text-slate-200 bg-transparent outline-none"
        />
        <div className="flex flex-wrap gap-1 mt-1">
          <span className="chip bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-600 text-[10px]">
            {categoryCfg.emoji} {categoryCfg.label}
          </span>
          {task.project && (
            <span className="chip bg-brand-50 dark:bg-brand-950/40 text-brand-700 dark:text-brand-300 text-[10px]">
              {task.project}
            </span>
          )}
          <span className={cn('chip text-[10px]', priorityCfg.bg, priorityCfg.color)}>
            {priorityCfg.label}
          </span>
        </div>
      </div>
      <button onClick={onRemove} className="text-slate-300 dark:text-slate-600 hover:text-red-400 transition-colors mt-0.5">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}
