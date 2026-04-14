import OpenAI from 'openai'

export async function callGPT(queryText: string, apiKey?: string): Promise<string> {
  const client = new OpenAI({ apiKey: apiKey ?? process.env.OPENAI_API_KEY })

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    temperature: 0.1,
    max_tokens: 800,
    messages: [
      {
        role: 'system',
        content: 'Eres un asistente de búsqueda. Responde con precisión y detalle.',
      },
      {
        role: 'user',
        content: queryText,
      },
    ],
  })

  return response.choices[0].message.content ?? ''
}
