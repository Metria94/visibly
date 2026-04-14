import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { generateQueries } from '@/lib/query-generator'
import { callGPT } from '@/lib/openai'
import { parseResponse } from '@/lib/response-parser'

const CONCURRENCY = 5

async function runWithSemaphore<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number
): Promise<PromiseSettledResult<T>[]> {
  const results: PromiseSettledResult<T>[] = new Array(tasks.length)
  let nextIndex = 0

  async function worker() {
    while (nextIndex < tasks.length) {
      const index = nextIndex++
      try {
        results[index] = { status: 'fulfilled', value: await tasks[index]() }
      } catch (reason) {
        results[index] = { status: 'rejected', reason }
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, worker))
  return results
}

export async function POST(request: Request) {
  const apiKey = request.headers.get('x-openai-key') ?? process.env.OPENAI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'OpenAI API key is required' }, { status: 401 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { brandId } = body as { brandId?: string }

  if (!brandId) {
    return NextResponse.json({ error: 'brandId is required' }, { status: 400 })
  }

  const brand = await prisma.brand.findUnique({ where: { id: brandId } })
  if (!brand) {
    return NextResponse.json({ error: 'Brand not found' }, { status: 404 })
  }

  let competitors: string[] = []
  let buyerPersonas: string[] = []
  try {
    competitors = JSON.parse(brand.competitors) as string[]
    buyerPersonas = JSON.parse(brand.buyerPersonas) as string[]
  } catch {
    return NextResponse.json({ error: 'Corrupted brand data' }, { status: 500 })
  }

  // Generate queries
  let generatedQueries: Awaited<ReturnType<typeof generateQueries>>
  try {
    generatedQueries = await generateQueries(brand.sector, buyerPersonas, apiKey)
  } catch (err) {
    console.error('Query generation failed:', err)
    return NextResponse.json({ error: 'Failed to generate queries' }, { status: 500 })
  }

  // Create analysis record
  const analysis = await prisma.analysis.create({
    data: { brandId },
  })

  // Upsert queries and collect db query records
  const dbQueries = await Promise.all(
    generatedQueries.map((q) =>
      prisma.query.create({
        data: {
          text: q.text,
          category: q.category,
          buyerPersona: q.buyerPersona,
        },
      })
    )
  )

  // Run GPT calls with semaphore (max 5 concurrent)
  const tasks = dbQueries.map((dbQuery) => async () => {
    const responseText = await callGPT(dbQuery.text, apiKey)
    const parsed = parseResponse(responseText, brand.name, competitors)

    await prisma.result.create({
      data: {
        analysisId: analysis.id,
        queryId: dbQuery.id,
        responseText,
        brandMentioned: parsed.brandMentioned,
        mentionContext: parsed.mentionContext,
        competitorsMentioned: JSON.stringify(parsed.competitorsMentioned),
      },
    })
  })

  const settled = await runWithSemaphore(tasks, CONCURRENCY)
  const failed = settled.filter((r) => r.status === 'rejected')
  if (failed.length > 0) {
    failed.forEach((f) => console.error('Query task failed:', (f as PromiseRejectedResult).reason))
  }

  return NextResponse.json({
    analysisId: analysis.id,
    totalQueries: dbQueries.length,
    completed: true,
    errors: failed.length,
  })
}
