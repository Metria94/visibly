'use client'

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'visibly_openai_key'

export function useApiKey() {
  const [apiKey, setApiKeyState] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    setApiKeyState(stored)
    setReady(true)
  }, [])

  const setApiKey = useCallback((key: string) => {
    localStorage.setItem(STORAGE_KEY, key)
    setApiKeyState(key)
  }, [])

  const clearApiKey = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setApiKeyState(null)
  }, [])

  return { apiKey, setApiKey, clearApiKey, ready }
}
