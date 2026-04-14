'use client'

import { useState, KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { X, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useApiKeyContext } from '@/components/ApiKeyProvider'

function TagInput({
  label,
  placeholder,
  tags,
  onChange,
}: {
  label: string
  placeholder: string
  tags: string[]
  onChange: (tags: string[]) => void
}) {
  const [inputValue, setInputValue] = useState('')

  function addTag(value: string) {
    const trimmed = value.trim()
    if (trimmed && !tags.includes(trimmed)) {
      onChange([...tags, trimmed])
    }
    setInputValue('')
  }

  function handleKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag(inputValue)
    } else if (e.key === 'Backspace' && inputValue === '' && tags.length > 0) {
      onChange(tags.slice(0, -1))
    }
  }

  function removeTag(tag: string) {
    onChange(tags.filter((t) => t !== tag))
  }

  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">{label}</label>
      <div className="flex min-h-[42px] flex-wrap items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 focus-within:border-purple-500 focus-within:ring-2 focus-within:ring-purple-200">
        {tags.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 text-sm text-purple-800"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="rounded-full text-purple-500 hover:text-purple-800"
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => addTag(inputValue)}
          placeholder={tags.length === 0 ? placeholder : ''}
          className="flex-1 min-w-[120px] bg-transparent text-sm outline-none placeholder:text-gray-400"
        />
      </div>
      <p className="mt-1 text-xs text-gray-400">Pulsa Enter o coma para añadir</p>
    </div>
  )
}

export default function SetupPage() {
  const router = useRouter()
  const { authHeaders } = useApiKeyContext()
  const [name, setName] = useState('')
  const [sector, setSector] = useState('')
  const [competitors, setCompetitors] = useState<string[]>([])
  const [buyerPersonas, setBuyerPersonas] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name || !sector || competitors.length === 0 || buyerPersonas.length === 0) {
      setError('Rellena todos los campos y añade al menos un competidor y una buyer persona.')
      return
    }
    setError(null)
    setLoading(true)

    try {
      const brandRes = await fetch('/api/brands', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ name, sector, competitors, buyerPersonas }),
      })
      if (!brandRes.ok) throw new Error('Error al crear la marca')
      const brand = await brandRes.json() as { id: string }

      const analysisRes = await fetch('/api/analysis/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ brandId: brand.id }),
      })
      if (!analysisRes.ok) throw new Error('Error al lanzar el análisis')

      router.push(`/?brandId=${brand.id}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          <span className="text-purple-700">Visibly</span>
        </h1>
        <p className="mt-2 text-gray-500">
          Configura tu marca para medir su visibilidad en ChatGPT.
        </p>
      </div>

      <form
        onSubmit={(e) => { void handleSubmit(e) }}
        className="space-y-6 rounded-2xl border bg-white p-8 shadow-sm"
      >
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Nombre de la marca
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="ej. Acme Corp"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Sector</label>
          <input
            value={sector}
            onChange={(e) => setSector(e.target.value)}
            placeholder="ej. agencia de marketing digital en España"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
          />
        </div>

        <TagInput
          label="Competidores"
          placeholder="ej. HubSpot, Semrush..."
          tags={competitors}
          onChange={setCompetitors}
        />

        <TagInput
          label="Buyer Personas"
          placeholder="ej. CMO de startup SaaS..."
          tags={buyerPersonas}
          onChange={setBuyerPersonas}
        />

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-800 focus:outline-none focus:ring-2 focus:ring-purple-400',
            loading && 'cursor-not-allowed opacity-70'
          )}
        >
          {loading ? (
            <>
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Generando queries y analizando ChatGPT… (puede tardar 1-2 min)
            </>
          ) : (
            <>
              <Plus size={16} />
              Crear y lanzar análisis
            </>
          )}
        </button>
      </form>
    </div>
  )
}
