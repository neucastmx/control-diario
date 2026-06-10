'use client'

import { useEffect, useState } from 'react'
import { Plus } from 'lucide-react'
import { Sidebar }        from '@/components/layout/Sidebar'
import { BottomNav }      from '@/components/layout/BottomNav'
import { Header }         from '@/components/layout/Header'
import { TaskList }       from '@/components/tasks/TaskList'
import { QuickCapture }   from '@/components/capture/QuickCapture'
import { JarvisPanel }    from '@/components/jarvis/JarvisPanel'
import { DashboardStats } from '@/components/dashboard/DashboardStats'
import { SettingsPanel }  from '@/components/settings/SettingsPanel'
import { useTaskStore }   from '@/store/tasks'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { canNotify, checkDueTasksAndNotify, scheduleMorningReminder } from '@/services/notifications'
import { useSupabaseSync } from '@/hooks/useSupabaseSync'

export default function HomePage() {
  const { currentView, captureOpen, setCaptureOpen, jarvisOpen, settings, tasks } = useTaskStore()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [mounted, setMounted] = useState(false)
  const { syncing, synced, enabled: supabaseEnabled } = useSupabaseSync()

  useEffect(() => {
    setMounted(true)
    if (canNotify()) {
      checkDueTasksAndNotify(tasks)
      scheduleMorningReminder(tasks)
    }
  }, [])
  if (!mounted) return null

  return (
    <div className="min-h-screen flex">
      <Sidebar onOpenSettings={() => setSettingsOpen(true)} />

      <div className="flex-1 flex flex-col min-h-screen lg:ml-60">
        <Header onOpenSettings={() => setSettingsOpen(true)} syncing={syncing} synced={synced} supabaseEnabled={supabaseEnabled} />

        <main className="flex-1 flex overflow-hidden">
          <div className="flex-1 flex flex-col overflow-hidden">
            <AnimatePresence>
              {currentView === 'hoy' && (
                <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                  <DashboardStats />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Extra bottom padding so FAB + floating nav don't obscure last card */}
            <div className="flex-1 overflow-y-auto px-3 sm:px-4 lg:px-6 pb-28 lg:pb-8">
              <TaskList />
            </div>
          </div>

          {/* Jarvis — desktop side panel */}
          <AnimatePresence>
            {jarvisOpen && (
              <motion.div
                initial={{ width: 0, opacity: 0 }} animate={{ width: 340, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }} transition={{ duration: 0.28, ease: 'easeInOut' }}
                className="lg:flex hidden flex-col overflow-hidden
                           border-l border-[rgba(255,255,255,.40)] dark:border-[rgba(255,255,255,.06)]"
                style={{ background: 'rgba(248,245,255,0.60)', backdropFilter: 'blur(80px) saturate(180%)' }}
              >
                <JarvisPanel />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Floating bottom nav pill */}
      <BottomNav onOpenSettings={() => setSettingsOpen(true)} />

      {/* FAB — glass style, sits above the floating nav */}
      <motion.button whileTap={{ scale: 0.88 }} onClick={() => setCaptureOpen(true)}
        className="fixed bottom-24 right-5 z-40 lg:hidden
                   w-14 h-14 rounded-2xl text-white flex items-center justify-center"
        style={{
          background: 'linear-gradient(145deg,#818CF8,#4F46E5)',
          boxShadow: '0 4px 24px rgba(99,102,241,.55), inset 0 1.5px 0 rgba(255,255,255,.30)',
        }}
      >
        <Plus className="w-6 h-6" strokeWidth={2.5} />
      </motion.button>

      <AnimatePresence>
        {captureOpen  && <QuickCapture onClose={() => setCaptureOpen(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
      </AnimatePresence>

      {/* Jarvis — mobile bottom sheet */}
      <AnimatePresence>
        {jarvisOpen && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-x-0 bottom-0 z-50 lg:hidden rounded-t-3xl overflow-hidden"
            style={{
              height: '78vh',
              background: 'rgba(248,245,255,0.82)',
              backdropFilter: 'blur(80px) saturate(200%)',
              borderTop: '1px solid rgba(255,255,255,.70)',
              boxShadow: '0 -4px 40px rgba(100,60,200,.15), inset 0 1px 0 rgba(255,255,255,.90)',
            }}
          >
            <JarvisPanel />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
