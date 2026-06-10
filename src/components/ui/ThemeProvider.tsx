'use client'

import { useEffect } from 'react'
import { useTaskStore } from '@/store/tasks'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const darkMode = useTaskStore((s) => s.settings.darkMode)

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [darkMode])

  return <>{children}</>
}
