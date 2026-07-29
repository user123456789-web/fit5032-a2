const BASE = 'https://firestore.googleapis.com/v1/projects/a3-7b1f0/databases/(default)/documents'

export async function onRequestGet() {
  try {
    const res = await fetch(`${BASE}/resources`)
    const data = await res.json()
    const docs = data.documents || []

    const resources = docs.map(doc => {
      const id = doc.name.split('/').pop()
      const f = doc.fields || {}
      return {
        id,
        title: f.title?.stringValue || '',
        category: f.category?.stringValue || '',
        description: f.description?.stringValue || '',
        level: f.level?.stringValue || '',
      }
    })

    return Response.json({ resources, count: resources.length }, {
      headers: { 'Access-Control-Allow-Origin': '*' }
    })
  } catch {
    return Response.json({ error: 'Failed to fetch resources' }, { status: 500 })
  }
}
