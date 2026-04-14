'use client'

import { createContext, useContext, ReactNode } from 'react'
import { useApiKey } from '@/hooks/useApiKey'
import { ApiKeyModal } from '@/components/ApiKeyModal'

interface ApiKeyContextValue {
  apiKey: string | null
  clearApiKey: () => void
  authHeaders: () => Record<string, string>
}

const ApiKeyContext = createContext<ApiKeyContextValue | null>(null)

export function ApiKeyProvider({ children }: { children: ReactNode }) {
  const { apiKey, setApiKey, clearApiKey, ready } = useApiKey()

  function authHeaders(): Record<string, string> {
    return apiKey ? { 'x-openai-key': apiKey } : {}
  }

  // Wait until localStorage has been read to avoid flash
  if (!ready) return null

  return (
    <ApiKeyContext.Provider value={{ apiKey, clearApiKey, authHeaders }}>
      {!apiKey && <ApiKeyModal onSave={setApiKey} />}
      {children}
    </ApiKeyContext.Provider>
  )
}

export function useApiKeyContext() {
  const ctx = useContext(ApiKeyContext)
  if (!ctx) throw new Error('useApiKeyContext must be used inside ApiKeyProvider')
  return ctx
}
