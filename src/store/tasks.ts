import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import { type Task, type AppSettings, type View, type JarvisMessage, type Priority, type Status, type Category, type Project } from '@/types'
import { DEMO_TASKS } from '@/data/demo'
import { isToday, isPast } from 'date-fns'

interface TaskStore {
  tasks: Task[]
  customProjects: string[]          // user-created project names
  settings: AppSettings
  currentView: View
  searchQuery: string
  filterPriority: Priority | null
  filterCategory: Category | null
  filterProject: Project | null
  jarvisMessages: JarvisMessage[]
  jarvisOpen: boolean
  captureOpen: boolean

  addProject: (name: string) => void
  removeProject: (name: string) => void

  // Task actions
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'order'>) => void
  addTasks: (tasks: Omit<Task, 'id' | 'createdAt' | 'order'>[]) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  duplicateTask: (id: string) => void
  reorderTasks: (activeId: string, overId: string) => void
  completeTask: (id: string) => void
  restoreTask: (id: string) => void
  clearCompleted: () => void
  loadDemo: () => void
  clearAll: () => void

  // UI actions
  setView: (view: View) => void
  setSearch: (q: string) => void
  setFilterPriority: (p: Priority | null) => void
  setFilterCategory: (c: Category | null) => void
  setFilterProject: (p: Project | null) => void
  setJarvisOpen: (open: boolean) => void
  setCaptureOpen: (open: boolean) => void

  // Settings
  updateSettings: (s: Partial<AppSettings>) => void

  // Jarvis
  addJarvisMessage: (msg: Omit<JarvisMessage, 'id' | 'timestamp'>) => void
  clearJarvisHistory: () => void

  // Computed
  getFilteredTasks: () => Task[]
  getStats: () => {
    total: number
    alta: number
    enProceso: number
    completadosHoy: number
    vencidos: number
    activos: number
  }
}

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: DEMO_TASKS,
      customProjects: [],
      settings: {
        userName: 'Daniel',
        darkMode: false,
        voiceEnabled: true,
        storageMode: 'local',
      },
      currentView: 'hoy',
      searchQuery: '',
      filterPriority: null,
      filterCategory: null,
      filterProject: null,
      jarvisMessages: [],
      jarvisOpen: false,
      captureOpen: false,

      addProject: (name) => set((state) => ({
        customProjects: state.customProjects.includes(name)
          ? state.customProjects
          : [...state.customProjects, name],
      })),

      removeProject: (name) => set((state) => ({
        customProjects: state.customProjects.filter((p) => p !== name),
      })),

      addTask: (task) => set((state) => ({
        tasks: [...state.tasks, {
          ...task,
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          order: state.tasks.length,
        }],
      })),

      addTasks: (tasks) => set((state) => ({
        tasks: [...state.tasks, ...tasks.map((t, i) => ({
          ...t,
          id: uuidv4(),
          createdAt: new Date().toISOString(),
          order: state.tasks.length + i,
        }))],
      })),

      updateTask: (id, updates) => set((state) => ({
        tasks: state.tasks.map((t) => t.id === id ? { ...t, ...updates } : t),
      })),

      deleteTask: (id) => set((state) => ({
        tasks: state.tasks.filter((t) => t.id !== id),
      })),

      duplicateTask: (id) => set((state) => {
        const task = state.tasks.find((t) => t.id === id)
        if (!task) return state
        return {
          tasks: [...state.tasks, {
            ...task,
            id: uuidv4(),
            title: `${task.title} (copia)`,
            createdAt: new Date().toISOString(),
            status: 'pendiente',
            completedAt: undefined,
            order: state.tasks.length,
          }],
        }
      }),

      reorderTasks: (activeId, overId) => set((state) => {
        const tasks = [...state.tasks]
        const activeIndex = tasks.findIndex((t) => t.id === activeId)
        const overIndex = tasks.findIndex((t) => t.id === overId)
        if (activeIndex === -1 || overIndex === -1) return state
        const [removed] = tasks.splice(activeIndex, 1)
        tasks.splice(overIndex, 0, removed)
        return { tasks: tasks.map((t, i) => ({ ...t, order: i })) }
      }),

      completeTask: (id) => set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, status: 'completado', completedAt: new Date().toISOString() } : t
        ),
      })),

      restoreTask: (id) => set((state) => ({
        tasks: state.tasks.map((t) =>
          t.id === id ? { ...t, status: 'pendiente', completedAt: undefined } : t
        ),
      })),

      clearCompleted: () => set((state) => ({
        tasks: state.tasks.filter((t) => t.status !== 'completado'),
      })),

      loadDemo: () => set({ tasks: DEMO_TASKS }),
      clearAll: () => set({ tasks: [] }),

      setView: (currentView) => set({ currentView }),
      setSearch: (searchQuery) => set({ searchQuery }),
      setFilterPriority: (filterPriority) => set({ filterPriority }),
      setFilterCategory: (filterCategory) => set({ filterCategory }),
      setFilterProject: (filterProject) => set({ filterProject }),
      setJarvisOpen: (jarvisOpen) => set({ jarvisOpen }),
      setCaptureOpen: (captureOpen) => set({ captureOpen }),

      updateSettings: (s) => set((state) => ({
        settings: { ...state.settings, ...s },
      })),

      addJarvisMessage: (msg) => set((state) => ({
        jarvisMessages: [...state.jarvisMessages, {
          ...msg,
          id: uuidv4(),
          timestamp: new Date().toISOString(),
        }],
      })),

      clearJarvisHistory: () => set({ jarvisMessages: [] }),

      getFilteredTasks: () => {
        const { tasks, currentView, searchQuery, filterPriority, filterCategory, filterProject } = get()
        let filtered = tasks

        // View filter
        switch (currentView) {
          case 'hoy':
            filtered = filtered.filter((t) =>
              t.status !== 'completado' && (
                !t.dueDate || isToday(new Date(t.dueDate)) ||
                t.priority === 'alta' || t.status === 'en_proceso'
              )
            )
            break
          case 'alta':
            filtered = filtered.filter((t) => t.priority === 'alta' && t.status !== 'completado')
            break
          case 'en_proceso':
            filtered = filtered.filter((t) => t.status === 'en_proceso')
            break
          case 'personal':
            filtered = filtered.filter((t) => t.category === 'personal' && t.status !== 'completado')
            break
          case 'trabajo':
            filtered = filtered.filter((t) => t.category === 'trabajo' && t.status !== 'completado')
            break
          case 'proyectos':
            filtered = filtered.filter((t) => t.category === 'proyectos' && t.status !== 'completado')
            break
          case 'completados':
            filtered = filtered.filter((t) => t.status === 'completado')
            break
          case 'vencidos':
            filtered = filtered.filter((t) =>
              t.dueDate && isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate)) && t.status !== 'completado'
            )
            break
          case 'sin_fecha':
            filtered = filtered.filter((t) => !t.dueDate && t.status !== 'completado')
            break
          default:
            if (currentView.startsWith('project:')) {
              const project = currentView.replace('project:', '')
              filtered = filtered.filter((t) => t.project === project && t.status !== 'completado')
            }
            break
        }

        // Additional filters
        if (filterPriority) filtered = filtered.filter((t) => t.priority === filterPriority)
        if (filterCategory) filtered = filtered.filter((t) => t.category === filterCategory)
        if (filterProject)  filtered = filtered.filter((t) => t.project === filterProject)
        if (searchQuery) {
          const q = searchQuery.toLowerCase()
          filtered = filtered.filter((t) =>
            t.title.toLowerCase().includes(q) ||
            t.description?.toLowerCase().includes(q) ||
            t.tags.some((tag) => tag.toLowerCase().includes(q))
          )
        }

        return filtered
      },

      getStats: () => {
        const { tasks } = get()
        const active = tasks.filter((t) => t.status !== 'completado')
        return {
          total: active.length,
          alta: active.filter((t) => t.priority === 'alta').length,
          enProceso: active.filter((t) => t.status === 'en_proceso').length,
          completadosHoy: tasks.filter((t) => t.completedAt && isToday(new Date(t.completedAt))).length,
          vencidos: active.filter((t) =>
            t.dueDate && isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate))
          ).length,
          activos: tasks.filter((t) =>
            t.project && t.status !== 'completado'
          ).reduce((acc, t) => {
            if (t.project && !acc.has(t.project)) acc.add(t.project)
            return acc
          }, new Set<string>()).size,
        }
      },
    }),
    {
      name: 'control-diario-store',
      partialize: (state) => ({
        tasks: state.tasks,
        customProjects: state.customProjects,
        settings: state.settings,
        jarvisMessages: state.jarvisMessages,
      }),
    }
  )
)
