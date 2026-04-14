import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: { id: string } }
) {
  const brand = await prisma.brand.findUnique({
    where: { id: params.id },
    include: {
      analyses: {
        orderBy: { createdAt: 'desc' },
        take: 5,
      },
    },
  })

  if (!brand) {
    return NextResponse.json({ error: 'Brand not found' }, { status: 404 })
  }

  return NextResponse.json(brand)
}
