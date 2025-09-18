'use client'

import React, { createContext, useContext, useState, ReactNode } from 'react'

interface LoadingContextType {
  isLoading: boolean
  navigationTarget: string | null
  setLoading: (loading: boolean, target?: string) => void
  withLoading: <T>(asyncFn: () => Promise<T>) => Promise<T>
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined)

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false)
  const [navigationTarget, setNavigationTarget] = useState<string | null>(null)

  const setLoading = (loading: boolean, target?: string) => {
    setIsLoading(loading)
    setNavigationTarget(target || null)
  }

  const withLoading = async <T,>(asyncFn: () => Promise<T>): Promise<T> => {
    try {
      setIsLoading(true)
      const result = await asyncFn()
      return result
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <LoadingContext.Provider value={{ isLoading, navigationTarget, setLoading, withLoading }}>
      {children}
    </LoadingContext.Provider>
  )
}

export function useLoading() {
  const context = useContext(LoadingContext)
  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider')
  }
  return context
}

// useLoadingContext alias for consistency
export const useLoadingContext = useLoading
