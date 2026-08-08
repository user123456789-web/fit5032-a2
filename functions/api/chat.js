export async function onRequestPost(ctx) {
  const body = await ctx.request.json()
  const apiKey = ctx.env.VITE_GEMINI_API_KEY
  const baseUrl = ctx.env.VITE_OPENAI_BASE_URL || 'https://ctmoai.com'
  const model = ctx.env.VITE_OPENAI_MODEL || 'gpt-5.5'

  const res = await fetch(`${baseUrl}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ ...body, model }),
  })

  const data = await res.json()
  return Response.json(data, {
    headers: { 'Access-Control-Allow-Origin': '*' },
  })
}

export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  })
}
