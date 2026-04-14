import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import OpenAI from 'openai'

interface Action {
  title: string
  description: string
  impact: 'alto' | 'medio' | 'bajo'
  effort: 'alto' | 'medio' | 'bajo'
}

async function generateActions(
  brandName: string,
  sector: string,
  score: number,
  bestCategory: string,
  worstCategory: string,
  topCompetitors: string[],
  apiKey?: string
): Promise<Action[]> {
  const client = new OpenAI({ apiKey: apiKey ?? process.env.OPENAI_API_KEY })

  const prompt = `La marca "${brandName}" del sector "${sector}" tiene estos datos de visibilidad en ChatGPT:
- Aparece en el ${score}% de las búsquedas relevantes
- Mejor en categoría: ${bestCategory}
- Peor en categoría: ${worstCategory}
- Competidores que aparecen más: ${topCompetitors.join(', ') || 'ninguno'}

Genera 3 acciones concretas para mejorar su visibilidad en ChatGPT.
Sé específico y accionable. Sin preamble.

Responde ÚNICAMENTE con JSON válido:
{
  "actions": [
    { "title": "...", "description": "...", "impact": "alto|medio|bajo", "effort": "alto|medio|bajo" }
  ]
}`

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.4,
    max_tokens: 600,
    messages: [{ role: 'user', content: prompt }],
  })

  const raw = response.choices[0].message.content ?? ''
  try {
    const parsed = JSON.parse(raw) as { actions: Action[] }
    return parsed.actions
  } catch {
    console.error('Failed to parse actions JSON:', raw)
    return []
  }
}

export async function GET(
  request: Request,
  { params }: { params: { brandId: string } }
) {
  const apiKey = request.headers.get('x-openai-key') ?? process.env.OPENAI_API_KEY
  const brand = await prisma.brand.findUnique({
    where: { id: params.brandId },
    include: {
      analyses: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          results: {
            include: { query: true },
          },
        },
      },
    },
  })

  if (!brand) {
    return NextResponse.json({ error: 'Brand not found' }, { status: 404 })
  }

  const latestAnalysis = brand.analyses[0]

  if (!latestAnalysis || latestAnalysis.results.length === 0) {
    return NextResponse.json({
      visibilityScore: 0,
      totalMentions: 0,
      totalQueries: 0,
      shareOfVoice: {},
      byCategory: { descubrimiento: 0, comparación: 0, validación: 0 },
      recentResults: [],
      actions: [],
      hasData: false,
    })
  }

  const results = latestAnalysis.results
  const totalQueries = results.length
  const totalMentions = results.filter((r) => r.brandMentioned).length
  const visibilityScore = Math.round((totalMentions / totalQueries) * 100)

  let competitors: string[] = []
  try {
    competitors = JSON.parse(brand.competitors) as string[]
  } catch {
    competitors = []
  }

  // Share of Voice
  const mentionCounts: Record<string, number> = { [brand.name]: totalMentions }
  for (const competitor of competitors) {
    mentionCounts[competitor] = 0
  }
  for (const result of results) {
    let mentioned: string[] = []
    try {
      mentioned = JSON.parse(result.competitorsMentioned) as string[]
    } catch {
      mentioned = []
    }
    for (const comp of mentioned) {
      if (mentionCounts[comp] !== undefined) {
        mentionCounts[comp]++
      } else {
        mentionCounts[comp] = 1
      }
    }
  }
  const totalAllMentions = Object.values(mentionCounts).reduce((a, b) => a + b, 0)
  const shareOfVoice: Record<string, number> = {}
  for (const [entity, count] of Object.entries(mentionCounts)) {
    shareOfVoice[entity] =
      totalAllMentions > 0 ? Math.round((count / totalAllMentions) * 100) : 0
  }

  // Visibility by category
  const categories = ['descubrimiento', 'comparación', 'validación'] as const
  const byCategory: Record<string, number> = {}
  for (const cat of categories) {
    const catResults = results.filter((r) => r.query.category === cat)
    if (catResults.length === 0) {
      byCategory[cat] = 0
    } else {
      const catMentions = catResults.filter((r) => r.brandMentioned).length
      byCategory[cat] = Math.round((catMentions / catResults.length) * 100)
    }
  }

  const sorted = Object.entries(byCategory).sort(([, a], [, b]) => b - a)
  const bestCategory = sorted[0]?.[0] ?? 'descubrimiento'
  const worstCategory = sorted[sorted.length - 1]?.[0] ?? 'validación'

  // Top competitors (most mentioned)
  const competitorMentions = competitors
    .map((c) => ({ name: c, count: mentionCounts[c] ?? 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 3)
    .map((c) => c.name)

  // Recent results
  const recentResults = results
    .slice(-5)
    .reverse()
    .map((r) => ({
      queryText: r.query.text,
      brandMentioned: r.brandMentioned,
      mentionContext: r.mentionContext,
    }))

  // Generate actions
  let actions: Action[] = []
  try {
    actions = await generateActions(
      brand.name,
      brand.sector,
      visibilityScore,
      bestCategory,
      worstCategory,
      competitorMentions,
      apiKey
    )
  } catch (err) {
    console.error('Failed to generate actions:', err)
  }

  return NextResponse.json({
    visibilityScore,
    totalMentions,
    totalQueries,
    shareOfVoice,
    byCategory,
    recentResults,
    actions,
    hasData: true,
  })
}
