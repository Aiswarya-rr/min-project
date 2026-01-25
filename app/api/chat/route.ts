import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY!,
  baseURL: 'https://openrouter.ai/api/v1',
})

export async function POST(request: Request) {
  const { messages } = await request.json()

  const completion = await client.chat.completions.create({
    model: 'openai/gpt-3.5-turbo',
    messages,
  })

  return Response.json({ message: completion.choices[0].message.content })
}
