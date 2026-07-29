const BASE = 'https://firestore.googleapis.com/v1/projects/a3-7b1f0/databases/(default)/documents'

export async function onRequestGet() {
  try {
    const [usersRes, apptRes, resourcesRes] = await Promise.all([
      fetch(`${BASE}/users`),
      fetch(`${BASE}/appointments`),
      fetch(`${BASE}/resources`),
    ])

    const [usersData, apptData, resourcesData] = await Promise.all([
      usersRes.json(),
      apptRes.json(),
      resourcesRes.json(),
    ])

    const users = usersData.documents || []
    const roleCount = {}
    users.forEach(doc => {
      const role = doc.fields?.role?.stringValue || 'unknown'
      roleCount[role] = (roleCount[role] || 0) + 1
    })

    return Response.json({
      totalUsers: users.length,
      totalAppointments: (apptData.documents || []).length,
      totalResources: (resourcesData.documents || []).length,
      usersByRole: roleCount,
    }, {
      headers: { 'Access-Control-Allow-Origin': '*' }
    })
  } catch {
    return Response.json({ error: 'Failed to fetch stats' }, { status: 500 })
  }
}
