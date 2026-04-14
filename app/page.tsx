'use client'

import { useEffect, useState, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { RefreshCw, Plus, ChevronDown, Key } from 'lucide-react'
import { MetricCard } from '@/components/MetricCard'
import { SovChart } from '@/components/SovChart'
import { LlmBarChart } from '@/components/LlmBarChart'
import { ActionsList } from '@/components/ActionsList'
import { useApiKeyContext } from '@/components/ApiKeyProvider'

interface Brand {
  id: string
  name: string
  sector: string
}

interface DashboardData {
  visibilityScore: number
  totalMentions: number
  totalQueries: number
  shareOfVoice: Record<string, number>
  byCategory: Record<string, number>
  recentResults: Array<{
    queryText: string
    brandMentioned: boolean
    mentionContext: string | null
  }>
  actions: Array<{
    title: string
    description: string
    impact: 'alto' | 'medio' | 'bajo'
    effort: 'alto' | 'medio' | 'bajo'
  }>
  hasData: boolean
}

function DashboardPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const brandIdParam = searchParams.get('brandId')
  const { authHeaders, clearApiKey } = useApiKeyContext()

  const [brands, setBrands] = useState<Brand[]>([])
  const [selectedBrandId, setSelectedBrandId] = useState<string | null>(brandIdParam)
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(false)
  const [runningAnalysis, setRunningAnalysis] = useState(false)

  // Load all brands
  useEffect(() => {
    void fetch('/api/brands')
      .then((r) => r.json())
      .then((data: Brand[]) => {
        setBrands(data)
        if (!selectedBrandId && data.length > 0) {
          setSelectedBrandId(data[0].id)
        }
      })
  }, [])

  const loadDashboard = useCallback(async (brandId: string) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/dashboard/${brandId}`, { headers: authHeaders() })
      const data = await res.json() as DashboardData
      setDashboard(data)
    } catch (err) {
      console.error('Failed to load dashboard:', err)
    } finally {
      setLoading(false)
    }
  }, [authHeaders])

  useEffect(() => {
    if (selectedBrandId) {
      void loadDashboard(selectedBrandId)
    }
  }, [selectedBrandId, loadDashboard])

  async function runAnalysis() {
    if (!selectedBrandId) return
    setRunningAnalysis(true)
    try {
      await fetch('/api/analysis/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeaders() },
        body: JSON.stringify({ brandId: selectedBrandId }),
      })
      await loadDashboard(selectedBrandId)
    } catch (err) {
      console.error('Analysis failed:', err)
    } finally {
      setRunningAnalysis(false)
    }
  }

  const selectedBrand = brands.find((b) => b.id === selectedBrandId)

  // No brands yet
  if (!loading && brands.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4">
        <h1 className="text-3xl font-bold text-gray-900">
          Bienvenido a <span className="text-purple-700">Visibly</span>
        </h1>
        <p className="text-center text-gray-500">
          Configura tu primera marca para empezar a medir su visibilidad en ChatGPT.
        </p>
        <Link
          href="/setup"
          className="flex items-center gap-2 rounded-xl bg-purple-700 px-8 py-4 text-base font-semibold text-white hover:bg-purple-800"
        >
          <Plus size={18} />
          Configurar primera marca
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            <span className="text-purple-700">Visibly</span>
          </h1>
          {selectedBrand && (
            <p className="mt-0.5 text-sm text-gray-500">
              {selectedBrand.name} · {selectedBrand.sector}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Brand selector */}
          {brands.length > 1 && (
            <div className="relative">
              <select
                value={selectedBrandId ?? ''}
                onChange={(e) => {
                  setSelectedBrandId(e.target.value)
                  router.push(`/?brandId=${e.target.value}`)
                }}
                className="appearance-none rounded-lg border border-gray-300 bg-white px-3 py-2 pr-8 text-sm font-medium text-gray-700 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-200"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              />
            </div>
          )}

          <button
            onClick={() => { void runAnalysis() }}
            disabled={runningAnalysis}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw size={14} className={runningAnalysis ? 'animate-spin' : ''} />
            {runningAnalysis ? 'Analizando...' : 'Nuevo análisis'}
          </button>

          <button
            onClick={clearApiKey}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-500 hover:bg-gray-50"
            title="Cambiar API key"
          >
            <Key size={14} />
          </button>

          <Link
            href="/setup"
            className="flex items-center gap-2 rounded-lg bg-purple-700 px-4 py-2 text-sm font-medium text-white hover:bg-purple-800"
          >
            <Plus size={14} />
            Nueva marca
          </Link>
        </div>
      </div>

      {/* No data yet */}
      {!loading && dashboard && !dashboard.hasData && (
        <div className="flex flex-col items-center gap-6 rounded-2xl border-2 border-dashed border-purple-200 bg-purple-50 py-20">
          <p className="text-lg font-medium text-gray-700">
            Aún no hay análisis para esta marca.
          </p>
          <button
            onClick={() => { void runAnalysis() }}
            disabled={runningAnalysis}
            className="flex items-center gap-2 rounded-xl bg-purple-700 px-8 py-4 text-base font-semibold text-white hover:bg-purple-800 disabled:opacity-60"
          >
            <RefreshCw size={18} className={runningAnalysis ? 'animate-spin' : ''} />
            {runningAnalysis ? 'Lanzando análisis...' : 'Lanzar primer análisis'}
          </button>
        </div>
      )}

      {/* Dashboard */}
      {(loading || (dashboard && dashboard.hasData)) && (
        <div className="space-y-6">
          {/* Row 1 — Metric Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <MetricCard
              title="Visibility Score"
              value={loading ? '—' : `${dashboard?.visibilityScore ?? 0}%`}
              subtitle="% de queries donde aparece la marca"
              loading={loading}
            />
            <MetricCard
              title="Total Menciones"
              value={loading ? '—' : dashboard?.totalMentions ?? 0}
              subtitle={`de ${dashboard?.totalQueries ?? 0} queries analizadas`}
              colorVariant="purple"
              loading={loading}
            />
            {/* Top competitor vs brand */}
            {!loading && dashboard && (
              <MetricCard
                title="Competidor principal"
                value={(() => {
                  const sov = dashboard.shareOfVoice
                  const entries = Object.entries(sov).filter(
                    ([k]) => k !== selectedBrand?.name
                  )
                  if (entries.length === 0) return '—'
                  const top = entries.sort(([, a], [, b]) => b - a)[0]
                  return `${top[0]}: ${top[1]}%`
                })()}
                subtitle={`vs tu marca: ${dashboard.shareOfVoice[selectedBrand?.name ?? ''] ?? 0}%`}
                colorVariant="neutral"
              />
            )}
            {loading && <MetricCard title="Competidor principal" value="—" loading />}
          </div>

          {/* Row 2 — Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            <SovChart
              shareOfVoice={dashboard?.shareOfVoice ?? {}}
              brandName={selectedBrand?.name ?? ''}
              loading={loading}
            />
            <LlmBarChart byCategory={dashboard?.byCategory ?? {}} loading={loading} />
          </div>

          {/* Row 3 — Actions */}
          <ActionsList actions={dashboard?.actions ?? []} loading={loading} />

          {/* Recent results */}
          {!loading && dashboard && dashboard.recentResults.length > 0 && (
            <div className="rounded-xl border bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-gray-500">
                Últimas queries analizadas
              </h3>
              <div className="divide-y">
                {dashboard.recentResults.map((r, idx) => (
                  <div key={idx} className="py-3">
                    <div className="flex items-start justify-between gap-4">
                      <p className="text-sm text-gray-700">{r.queryText}</p>
                      <span
                        className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
                          r.brandMentioned
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 text-gray-500'
                        }`}
                      >
                        {r.brandMentioned ? 'Mencionado' : 'No mencionado'}
                      </span>
                    </div>
                    {r.mentionContext && (
                      <p className="mt-1 text-xs italic text-gray-400">
                        &ldquo;…{r.mentionContext}…&rdquo;
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function DashboardPageWrapper() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center text-gray-400">Cargando...</div>}>
      <DashboardPage />
    </Suspense>
  )
}
