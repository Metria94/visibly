'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts'

interface LlmBarChartProps {
  byCategory: Record<string, number>
  loading?: boolean
}

const CATEGORY_LABELS: Record<string, string> = {
  descubrimiento: 'Descubrimiento',
  comparación: 'Comparación',
  validación: 'Validación',
}

const CATEGORY_COLORS: Record<string, string> = {
  descubrimiento: '#7C3AED',
  comparación: '#A78BFA',
  validación: '#C4B5FD',
}

export function LlmBarChart({ byCategory, loading = false }: LlmBarChartProps) {
  if (loading) {
    return (
      <div className="rounded-xl border bg-white p-6 shadow-sm">
        <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
        <div className="mt-4 h-48 animate-pulse rounded bg-gray-100" />
      </div>
    )
  }

  const data = Object.entries(byCategory).map(([key, value]) => ({
    name: CATEGORY_LABELS[key] ?? key,
    value,
    key,
  }))

  return (
    <div className="rounded-xl border bg-white p-6 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
        Visibilidad por Categoría
      </h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ bottom: 8 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis
            domain={[0, 100]}
            tickFormatter={(v: number) => `${v}%`}
            tick={{ fontSize: 12 }}
          />
          <Tooltip formatter={(v: number) => [`${v}%`, 'Visibilidad']} />
          <Bar dataKey="value" radius={[4, 4, 0, 0]}>
            {data.map((entry) => (
              <Cell
                key={entry.key}
                fill={CATEGORY_COLORS[entry.key] ?? '#7C3AED'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
