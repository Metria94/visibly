export interface ParsedResponse {
  brandMentioned: boolean
  mentionContext: string | null
  competitorsMentioned: string[]
}

export function parseResponse(
  responseText: string,
  brandName: string,
  competitors: string[]
): ParsedResponse {
  const lower = responseText.toLowerCase()
  const brandLower = brandName.toLowerCase()

  const brandMentioned = lower.includes(brandLower)

  let mentionContext: string | null = null
  if (brandMentioned) {
    const idx = lower.indexOf(brandLower)
    mentionContext = responseText.slice(Math.max(0, idx - 100), idx + 150)
  }

  const competitorsMentioned = competitors.filter((c) =>
    lower.includes(c.toLowerCase())
  )

  return { brandMentioned, mentionContext, competitorsMentioned }
}
