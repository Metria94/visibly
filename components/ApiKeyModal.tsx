'use client'

import { useState } from 'react'
import { Key, Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ApiKeyModalProps {
  onSave: (key: string) => void
}

export function ApiKeyModal({ onSave }: ApiKeyModalProps) {
  const [value, setValue] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleSave() {
    const trimmed = value.trim()
    if (!trimmed.startsWith('sk-')) {
      setError('La key debe empezar por sk-')
      return
    }
    onSave(trimmed)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border bg-white p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100">
            <Key size={18} className="text-purple-700" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">OpenAI API Key</h2>
            <p className="text-xs text-gray-500">Se guarda solo en tu navegador, nunca en el servidor.</p>
          </div>
        </div>

        <div className="relative">
          <input
            type={show ? 'text' : 'password'}
            value={value}
            onChange={(e) => { setValue(e.target.value); setError(null) }}
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
            placeholder="sk-..."
            className={cn(
              'w-full rounded-lg border px-3 py-2.5 pr-10 font-mono text-sm outline-none focus:ring-2',
              error
                ? 'border-red-400 focus:border-red-400 focus:ring-red-200'
                : 'border-gray-300 focus:border-purple-500 focus:ring-purple-200'
            )}
            autoFocus
          />
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {show ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>

        {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}

        <p className="mt-3 text-xs text-gray-400">
          Consíguela en{' '}
          <span className="font-medium text-gray-600">platform.openai.com/api-keys</span>
        </p>

        <button
          onClick={handleSave}
          disabled={!value.trim()}
          className="mt-6 w-full rounded-xl bg-purple-700 py-2.5 text-sm font-semibold text-white hover:bg-purple-800 disabled:opacity-50"
        >
          Guardar y continuar
        </button>
      </div>
    </div>
  )
}
