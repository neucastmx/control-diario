'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Send, Loader2, X, Sparkles, Volume2, VolumeX, Trash2 } from 'lucide-react'
import { useTaskStore } from '@/store/tasks'
import { chatWithJarvis } from '@/services/ai'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

const QUICK_PROMPTS = [
  '¿Qué tengo urgente hoy?',
  'Dame mi plan de enfoque',
  '¿Qué puedo hacer rápido?',
  'Resumen del día',
  '¿Qué hay del Casino?',
  'Tareas personales',
]

export function JarvisPanel() {
  const { tasks, jarvisMessages, addJarvisMessage, clearJarvisHistory, settings, setJarvisOpen } =
    useTaskStore()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [speakEnabled, setSpeakEnabled] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [jarvisMessages])

  async function sendMessage(text?: string) {
    const msg = (text ?? input).trim()
    if (!msg || loading) return
    setInput('')
    addJarvisMessage({ role: 'user', content: msg })
    setLoading(true)
    try {
      const reply = await chatWithJarvis(msg, tasks, settings.openaiApiKey)
      addJarvisMessage({ role: 'assistant', content: reply })
      if (speakEnabled && 'speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(reply)
        u.lang = 'es-MX'; u.rate = 1.1
        window.speechSynthesis.speak(u)
      }
    } catch { toast.error('Error al conectar con Jarvis') }
    finally { setLoading(false) }
  }

  const labelColor = 'text-[#1C1C1E] dark:text-white'
  const subColor   = 'text-[rgba(60,60,67,.55)] dark:text-[rgba(235,235,245,.50)]'
  const borderCls  = 'border-[rgba(0,0,0,.08)] dark:border-[rgba(255,255,255,.08)]'
  const bubbleBg   = 'bg-[rgba(0,0,0,.05)] dark:bg-[rgba(255,255,255,.08)]'
  const inputBg    = 'bg-[rgba(0,0,0,.05)] dark:bg-[rgba(255,255,255,.08)]'

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b ${borderCls}`}>
        <div className="w-8 h-8 rounded-2xl flex items-center justify-center shrink-0"
          style={{ background: 'linear-gradient(145deg,#A78BFA,#7C3AED)' }}>
          <Bot className="w-4 h-4 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className={`font-bold text-[13px] ${labelColor}`}>Jarvis</h3>
          <p className={`text-[11px] ${subColor}`}>Tu asistente personal</p>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setSpeakEnabled(!speakEnabled)}
            className={cn('p-2 rounded-xl transition-colors',
              speakEnabled ? 'text-violet-600 bg-violet-100/60 dark:bg-violet-500/15' : `btn-ghost ${subColor}`)}>
            {speakEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
          {jarvisMessages.length > 0 && (
            <button onClick={clearJarvisHistory} className={`p-2 btn-ghost rounded-xl ${subColor}`}>
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button onClick={() => setJarvisOpen(false)} className={`p-2 btn-ghost rounded-xl lg:hidden ${subColor}`}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {jarvisMessages.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center py-8">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl flex items-center justify-center"
              style={{ background: 'rgba(139,92,246,.15)' }}>
              <Sparkles className="w-7 h-7 text-violet-500" />
            </div>
            <p className={`text-[13px] font-semibold ${labelColor}`}>Hola, soy Jarvis</p>
            <p className={`text-[12px] ${subColor} mt-1 max-w-[200px] mx-auto leading-relaxed`}>
              Tu asistente personal. Pregúntame sobre tus pendientes.
            </p>
            <div className="mt-5 flex flex-col gap-1.5">
              {QUICK_PROMPTS.map((p) => (
                <button key={p} onClick={() => sendMessage(p)}
                  className={`text-left text-[12px] font-medium ${subColor} ${bubbleBg}
                             hover:bg-[rgba(0,0,0,.08)] dark:hover:bg-[rgba(255,255,255,.12)]
                             rounded-2xl px-3.5 py-2.5 transition-colors`}>
                  {p}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence initial={false}>
          {jarvisMessages.map((msg) => (
            <motion.div key={msg.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
              <div className={cn(
                'max-w-[86%] rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed',
                msg.role === 'user'
                  ? 'text-white rounded-br-md'
                  : `${bubbleBg} ${labelColor} rounded-bl-md`,
              )}
                style={msg.role === 'user'
                  ? { background: 'linear-gradient(145deg,#818CF8,#4F46E5)' }
                  : undefined}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
                <p className={cn('text-[10px] mt-1',
                  msg.role === 'user' ? 'text-white/60 text-right' : subColor)}>
                  {format(new Date(msg.timestamp), 'HH:mm', { locale: es })}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className={`${bubbleBg} rounded-2xl rounded-bl-md px-4 py-3`}>
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div key={i} animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.1 }}
                    className="w-1.5 h-1.5 rounded-full bg-[rgba(60,60,67,.35)] dark:bg-[rgba(235,235,245,.35)]" />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick prompts strip */}
      {jarvisMessages.length > 0 && (
        <div className="px-4 pb-2 scroll-x flex gap-1.5">
          {QUICK_PROMPTS.slice(0, 3).map((p) => (
            <button key={p} onClick={() => sendMessage(p)}
              className={`shrink-0 text-[11px] font-semibold ${subColor} ${bubbleBg}
                         hover:bg-[rgba(0,0,0,.08)] dark:hover:bg-[rgba(255,255,255,.12)]
                         rounded-full px-3 py-1.5 transition-colors`}>
              {p}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className={`px-4 pb-5 pt-3 border-t ${borderCls}`}>
        <div className="flex gap-2 items-end">
          <textarea value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }}
            placeholder="Pregúntale a Jarvis…" rows={1}
            className={`flex-1 text-[13px] ${inputBg} ${labelColor}
                       rounded-2xl px-3.5 py-2.5 resize-none outline-none max-h-24
                       placeholder:${subColor}
                       focus:bg-[rgba(0,0,0,.07)] dark:focus:bg-[rgba(255,255,255,.11)]
                       transition-colors`} />
          <motion.button whileTap={{ scale: 0.88 }} onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            className={cn('w-9 h-9 flex items-center justify-center rounded-2xl transition-all shrink-0',
              input.trim() && !loading
                ? 'text-white shadow-lg shadow-indigo-500/30'
                : `${bubbleBg} text-[rgba(60,60,67,.35)] dark:text-[rgba(235,235,245,.30)] cursor-not-allowed`)}
            style={input.trim() && !loading
              ? { background: 'linear-gradient(145deg,#818CF8,#4F46E5)' }
              : undefined}>
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </motion.button>
        </div>
      </div>
    </div>
  )
}
