'use client'

import { useEffect, useRef, useState } from 'react'
import { useTaskStore } from '@/store/tasks'
import {
  fetchAllTasks, upsertTask, upsertTasks,
  deleteTask as dbDeleteTask,
  fetchCustomProjects, addCustomProject, removeCustomProject,
  subscribeToTasks,
} from '@/services/sync'
import { isSupabaseConfigured } from '@/lib/supabase'

export function useSupabaseSync() {
  const store = useTaskStore()
  const [synced, setSynced] = useState(false)
  const [syncing, setSyncing] = useState(false)
  const isFirstLoad = useRef(true)
  const prevTasksRef = useRef(store.tasks)

  // ── Initial load: fetch from Supabase and populate store ──
  useEffect(() => {
    if (!isSupabaseConfigured) return

    async function load() {
      setSyncing(true)
      try {
        const [remoteTasks, remoteProjects] = await Promise.all([
          fetchAllTasks(),
          fetchCustomProjects(),
        ])
        if (remoteTasks !== null) {
          // If Supabase has tasks, use them. Otherwise push local tasks up.
          if (remoteTasks.length > 0) {
            useTaskStore.setState({ tasks: remoteTasks })
          } else if (store.tasks.length > 0) {
            // First time sync: push local tasks to cloud
            await upsertTasks(store.tasks)
          }
        }
        if (remoteProjects.length > 0) {
          useTaskStore.setState({ customProjects: remoteProjects })
        }
        setSynced(true)
      } catch (e) {
        console.error('[sync] initial load failed:', e)
      } finally {
        setSyncing(false)
        isFirstLoad.current = false
      }
    }

    load()
  }, [])

  // ── Real-time: listen for changes from other devices ──
  useEffect(() => {
    if (!isSupabaseConfigured) return
    const unsub = subscribeToTasks((tasks) => {
      // Only update if this device didn't trigger the change
      useTaskStore.setState({ tasks })
    })
    return unsub
  }, [])

  // ── Watch store changes and sync up ──
  useEffect(() => {
    if (!isSupabaseConfigured || isFirstLoad.current || !synced) return
    const prev = prevTasksRef.current
    const curr = store.tasks

    // Find added/updated tasks
    const changed = curr.filter((t) => {
      const p = prev.find((p) => p.id === t.id)
      return !p || JSON.stringify(p) !== JSON.stringify(t)
    })
    // Find deleted tasks
    const deleted = prev.filter((p) => !curr.find((c) => c.id === p.id))

    changed.forEach((t) => upsertTask(t))
    deleted.forEach((t) => dbDeleteTask(t.id))

    prevTasksRef.current = curr
  }, [store.tasks, synced])

  // ── Sync custom projects ──
  const prevProjectsRef = useRef(store.customProjects)
  useEffect(() => {
    if (!isSupabaseConfigured || isFirstLoad.current || !synced) return
    const prev = prevProjectsRef.current
    const curr = store.customProjects
    curr.filter((p) => !prev.includes(p)).forEach(addCustomProject)
    prev.filter((p) => !curr.includes(p)).forEach(removeCustomProject)
    prevProjectsRef.current = curr
  }, [store.customProjects, synced])

  return { synced, syncing, enabled: isSupabaseConfigured }
}
