const { onRequest } = require('firebase-functions/v2/https')
const { onDocumentCreated } = require('firebase-functions/v2/firestore')
const admin = require('firebase-admin')
const cors = require('cors')({ origin: true })

admin.initializeApp()
const db = admin.firestore()

// ── BR E.1: Cloud Function — REST API endpoint (BR F.1: API access)
// GET /api/stats — returns aggregate platform statistics
exports.getStats = onRequest(async (req, res) => {
  cors(req, res, async () => {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' })
    }

    const [usersSnap, apptSnap, resourcesSnap] = await Promise.all([
      db.collection('users').get(),
      db.collection('appointments').get(),
      db.collection('resources').get(),
    ])

    const roleCount = {}
    usersSnap.docs.forEach(d => {
      const r = d.data().role || 'unknown'
      roleCount[r] = (roleCount[r] || 0) + 1
    })

    res.json({
      totalUsers: usersSnap.size,
      totalAppointments: apptSnap.size,
      totalResources: resourcesSnap.size,
      usersByRole: roleCount,
      generatedAt: new Date().toISOString(),
    })
  })
})

// GET /api/resources — public resource listing (BR F.1: API access)
exports.getResources = onRequest(async (req, res) => {
  cors(req, res, async () => {
    if (req.method !== 'GET') {
      return res.status(405).json({ error: 'Method not allowed' })
    }

    const snap = await db.collection('resources').orderBy('title').get()
    const resources = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    res.json({ resources, count: resources.length })
  })
})

// BR E.1: Firestore trigger — send welcome email when new user is created
exports.onUserCreated = onDocumentCreated('users/{userId}', async (event) => {
  const user = event.data.data()
  console.log(`New user registered: ${user.email} (${user.role})`)

  // In production: integrate with an email service here
  // e.g., SendGrid, Mailgun, or Nodemailer via SMTP
  await db.collection('notifications').add({
    type: 'welcome',
    userId: event.params.userId,
    email: user.email,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })
})

// BR E.1: Firestore trigger — log new appointments
exports.onAppointmentCreated = onDocumentCreated('appointments/{apptId}', async (event) => {
  const appt = event.data.data()
  console.log(`New appointment: ${appt.userName} with ${appt.professional} on ${appt.date}`)

  await db.collection('activity_log').add({
    type: 'appointment_booked',
    apptId: event.params.apptId,
    userId: appt.userId,
    professional: appt.professional,
    date: appt.date,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  })
})
