import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const brands = await prisma.brand.findMany({
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(brands)
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { name, sector, competitors, buyerPersonas } = body as {
    name?: string
    sector?: string
    competitors?: string[]
    buyerPersonas?: string[]
  }

  if (!name || !sector || !Array.isArray(competitors) || !Array.isArray(buyerPersonas)) {
    return NextResponse.json(
      { error: 'name, sector, competitors and buyerPersonas are required' },
      { status: 400 }
    )
  }

  const brand = await prisma.brand.create({
    data: {
      name,
      sector,
      competitors: JSON.stringify(competitors),
      buyerPersonas: JSON.stringify(buyerPersonas),
    },
  })

  return NextResponse.json(brand, { status: 201 })
}
