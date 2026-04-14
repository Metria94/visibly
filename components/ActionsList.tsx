'use client'

import { cn } from '@/lib/utils'

interface Action {
  title: string
  description: string
  impact: 'alto' | 'medio' | 'bajo'
  effort: 'alto' | 'medio' | 'bajo'
}

interface ActionsListProps {
  actions: Action[]
  loading?: boolean
}

function badgeColor(level: string) {
  switch (level) {
    case 'alto':
      return 'bg-red-100 text-red-700'
    case 'medio':
      return 'bg-yellow-100 text-yellow-700'
    case 'bajo':
      return 'bg-green-100 text-green-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        badgeColor(value)
      )}
    >
      {label}: {value}
    </span>
  )
}

export function ActionsList({ actions, loading = false }: ActionsListProps) {
  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="h-4 w-40 animate-pulse rounded bg-gray-200" />
        <div className="mt-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-lg border p-4">
              <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
              <div className="mt-2 h-3 w-full animate-pulse rounded bg-gray-100" />
              <div className="mt-1 h-3 w-3/4 animate-pulse rounded bg-gray-100" />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (actions.length === 0) return null

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
        Acciones Recomendadas por IA
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        {actions.map((action, idx) => (
          <div
            key={idx}
            className="flex flex-col gap-3 rounded-lg border border-purple-100 bg-purple-50 p-4"
          >
            <p className="font-semibold text-gray-900">{action.title}</p>
            <p className="text-sm text-gray-600">{action.description}</p>
            <div className="mt-auto flex flex-wrap gap-2">
              <Badge label="Impacto" value={action.impact} />
              <Badge label="Esfuerzo" value={action.effort} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
