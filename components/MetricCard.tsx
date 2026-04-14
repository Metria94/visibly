'use client'

import { cn } from '@/lib/utils'

interface MetricCardProps {
  title: string
  value: string | number
  subtitle?: string
  colorVariant?: 'green' | 'yellow' | 'red' | 'neutral' | 'purple'
  loading?: boolean
}

function getColorClasses(variant: MetricCardProps['colorVariant']) {
  switch (variant) {
    case 'green':
      return 'text-green-600 bg-green-50 border-green-200'
    case 'yellow':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200'
    case 'red':
      return 'text-red-600 bg-red-50 border-red-200'
    case 'purple':
      return 'text-purple-700 bg-purple-50 border-purple-200'
    default:
      return 'text-gray-700 bg-gray-50 border-gray-200'
  }
}

function getScoreVariant(score: number): MetricCardProps['colorVariant'] {
  if (score >= 60) return 'green'
  if (score >= 30) return 'yellow'
  return 'red'
}

export function MetricCard({
  title,
  value,
  subtitle,
  colorVariant,
  loading = false,
}: MetricCardProps) {
  const autoVariant =
    colorVariant ??
    (typeof value === 'number' && title.toLowerCase().includes('visibility')
      ? getScoreVariant(value as number)
      : 'neutral')

  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="h-4 w-24 animate-pulse rounded bg-gray-200" />
        <div className="mt-3 h-10 w-16 animate-pulse rounded bg-gray-200" />
        <div className="mt-2 h-3 w-32 animate-pulse rounded bg-gray-200" />
      </div>
    )
  }

  return (
    <div className={cn('rounded-xl border p-6 shadow-sm', getColorClasses(autoVariant))}>
      <p className="text-sm font-medium uppercase tracking-wide opacity-70">{title}</p>
      <p className="mt-1 text-4xl font-bold">{value}</p>
      {subtitle && <p className="mt-1 text-sm opacity-60">{subtitle}</p>}
    </div>
  )
}
