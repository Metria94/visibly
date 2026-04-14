import OpenAI from 'openai'

export interface GeneratedQuery {
  text: string
  category: 'descubrimiento' | 'comparación' | 'validación'
  buyerPersona: string
}

async function attemptGenerate(
  client: OpenAI,
  sector: string,
  buyerPersonas: string[]
): Promise<GeneratedQuery[]> {
  const prompt = `Eres un experto en comportamiento de búsqueda online.
Genera 15 queries realistas que escribiría un usuario en ChatGPT buscando
soluciones en el sector: ${sector}.

Perfiles que deben representarse: ${buyerPersonas.join(', ')}

Reglas:
- Las queries NO mencionan la marca directamente
- Naturales, como las escribiría un humano real
- 5 queries por categoría: "descubrimiento", "comparación", "validación"
- Mezcla español e inglés
- Máximo 12 palabras por query

Responde ÚNICAMENTE con este JSON, sin texto adicional ni markdown:
{
  "queries": [
    { "text": "...", "category": "descubrimiento|comparación|validación", "buyerPersona": "..." }
  ]
}`

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.3,
    max_tokens: 1200,
    messages: [
      { role: 'user', content: prompt },
    ],
  })

  const raw = response.choices[0].message.content ?? ''
  const parsed = JSON.parse(raw) as { queries: GeneratedQuery[] }
  return parsed.queries
}

export async function generateQueries(
  sector: string,
  buyerPersonas: string[],
  apiKey?: string
): Promise<GeneratedQuery[]> {
  const client = new OpenAI({ apiKey: apiKey ?? process.env.OPENAI_API_KEY })

  try {
    return await attemptGenerate(client, sector, buyerPersonas)
  } catch (firstError) {
    console.error('Query generation attempt 1 failed:', firstError)
    try {
      return await attemptGenerate(client, sector, buyerPersonas)
    } catch (secondError) {
      console.error('Query generation attempt 2 failed:', secondError)
      throw new Error(
        `Failed to generate queries after 2 attempts: ${String(secondError)}`
      )
    }
  }
}
