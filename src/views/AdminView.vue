<template>
  <div class="container">
    <div class="page-header">
      <h1>Admin Dashboard</h1>
      <p>Manage users, monitor activity, and view platform statistics.</p>
    </div>

    <!-- Stats row -->
    <div class="stats-row" role="list" aria-label="Platform statistics">
      <div class="stat-card" role="listitem">
        <span class="stat-num" aria-label="{{ totalUsers }} registered users">{{ totalUsers }}</span>
        <span class="stat-label">Registered Users</span>
      </div>
      <div class="stat-card" role="listitem">
        <span class="stat-num">{{ totalAppointments }}</span>
        <span class="stat-label">Appointments</span>
      </div>
      <div class="stat-card" role="listitem">
        <span class="stat-num">{{ totalResources }}</span>
        <span class="stat-label">Resources</span>
      </div>
      <div class="stat-card" role="listitem">
        <span class="stat-num">{{ avgRating }}</span>
        <span class="stat-label">Avg Rating</span>
      </div>
    </div>
    <p v-if="apiStatsLoaded" class="api-source-note" aria-live="polite">
      Stats fetched via serverless API — {{ apiEndpoint }}
    </p>

    <!-- Charts -->
    <div class="charts-row">
      <section class="chart-box" aria-labelledby="user-chart-heading">
        <h2 id="user-chart-heading">User Registrations (Monthly)</h2>
        <canvas id="users-chart" aria-label="Bar chart of monthly user registrations" role="img"></canvas>
      </section>
      <section class="chart-box" aria-labelledby="type-chart-heading">
        <h2 id="type-chart-heading">Users by Role</h2>
        <canvas id="role-chart" aria-label="Doughnut chart of user roles" role="img"></canvas>
      </section>
    </div>

    <!-- Appointments chart -->
    <section class="chart-box full-width" aria-labelledby="appt-chart-heading">
      <h2 id="appt-chart-heading">Appointments by Month</h2>
      <canvas id="appt-chart" aria-label="Line chart of monthly appointments" role="img"></canvas>
    </section>

    <!-- Users table -->
    <section aria-labelledby="users-table-heading" style="margin-top:40px;">
      <div class="table-header-row">
        <h2 id="users-table-heading">All Users</h2>
        <button class="btn btn-sm btn-outline" @click="exportUsers">Export CSV</button>
      </div>

      <div class="table-toolbar">
        <input type="text" v-model="userSearch" placeholder="Search users…" aria-label="Search users">
        <select v-model="roleFilter" aria-label="Filter by role">
          <option value="">All roles</option>
          <option value="help-seeker">Help Seeker</option>
          <option value="professional">Professional</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <div class="table-wrap" role="region" aria-label="Users table" tabindex="0">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Role</th>
              <th scope="col">Joined</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="u in filteredUsers" :key="u.uid || u.id">
              <td>{{ u.fullName }}</td>
              <td>{{ u.email }}</td>
              <td><span class="badge">{{ u.role }}</span></td>
              <td>{{ u.createdAt ? u.createdAt.slice(0, 10) : '—' }}</td>
              <td>
                <select
                  :value="u.role"
                  @change="changeRole(u, $event.target.value)"
                  :aria-label="'Change role for ' + u.fullName"
                  class="role-select"
                >
                  <option value="help-seeker">Help Seeker</option>
                  <option value="professional">Professional</option>
                  <option value="admin">Admin</option>
                </select>
              </td>
            </tr>
            <tr v-if="filteredUsers.length === 0">
              <td colspan="5" class="empty-row">No users found.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Recent appointments -->
    <section aria-labelledby="admin-appts-heading" style="margin-top:40px;">
      <h2 id="admin-appts-heading">All Appointments</h2>
      <div class="table-wrap" role="region" aria-label="All appointments" tabindex="0">
        <table class="data-table">
          <thead>
            <tr>
              <th scope="col">User</th>
              <th scope="col">Professional</th>
              <th scope="col">Date</th>
              <th scope="col">Time</th>
              <th scope="col">Type</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in allAppointments" :key="a.id">
              <td>{{ a.userName }}</td>
              <td>{{ a.professional }}</td>
              <td>{{ a.date }}</td>
              <td>{{ a.time }}</td>
              <td><span class="badge">{{ a.type }}</span></td>
            </tr>
            <tr v-if="allAppointments.length === 0">
              <td colspan="5" class="empty-row">No appointments yet.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick } from 'vue'
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { useAppointmentsStore } from '../stores/appointments'
import Chart from 'chart.js/auto'
import Papa from 'papaparse'

const apptStore = useAppointmentsStore()
const users = ref([])
const userSearch = ref('')
const roleFilter = ref('')

const totalResources = ref(0)
const avgRating = '4.2'
const apiStatsLoaded = ref(false)
const apiEndpoint = '/api/stats'

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const totalUsers = computed(() => users.value.length)
const totalAppointments = computed(() => apptStore.appointments.length)
const allAppointments = computed(() =>
  apptStore.appointments.slice().sort((a, b) => b.date.localeCompare(a.date))
)

const filteredUsers = computed(() => {
  return users.value.filter(u => {
    const matchSearch = !userSearch.value ||
      u.fullName.toLowerCase().includes(userSearch.value.toLowerCase()) ||
      u.email.toLowerCase().includes(userSearch.value.toLowerCase())
    const matchRole = !roleFilter.value || u.role === roleFilter.value
    return matchSearch && matchRole
  })
})

async function loadData() {
  const snap = await getDocs(collection(db, 'users'))
  users.value = snap.docs.map(d => ({ uid: d.id, ...d.data() }))
  await apptStore.fetchAllAppointments()

  try {
    const res = await fetch(apiEndpoint)
    const data = await res.json()
    totalResources.value = data.totalResources ?? 0
    apiStatsLoaded.value = true
  } catch {
    totalResources.value = 28
  }

  await nextTick()
  renderCharts()
}

function renderCharts() {
  const regData = Array(12).fill(0)
  users.value.forEach(u => {
    const m = u.createdAt ? parseInt(u.createdAt.slice(5, 7)) - 1 : -1
    if (m >= 0 && m < 12) regData[m]++
  })
  const ctx1 = document.getElementById('users-chart')
  if (ctx1) {
    new Chart(ctx1, {
      type: 'bar',
      data: {
        labels: MONTHS,
        datasets: [{ label: 'Registrations', data: regData, backgroundColor: '#2c7a7b' }],
      },
      options: { responsive: true, plugins: { legend: { display: false } } },
    })
  }

  // Role distribution
  const roleCount = { 'help-seeker': 0, professional: 0, admin: 0 }
  users.value.forEach(u => { if (roleCount[u.role] !== undefined) roleCount[u.role]++ })
  const ctx2 = document.getElementById('role-chart')
  if (ctx2) {
    new Chart(ctx2, {
      type: 'doughnut',
      data: {
        labels: ['Help Seekers', 'Professionals', 'Admins'],
        datasets: [{
          data: [roleCount['help-seeker'], roleCount.professional, roleCount.admin],
          backgroundColor: ['#2c7a7b', '#f0a500', '#b91c1c'],
        }],
      },
      options: { responsive: true },
    })
  }

  // Appointments by month
  const apptByMonth = Array(12).fill(0)
  apptStore.appointments.forEach(a => {
    const m = parseInt(a.date.slice(5, 7)) - 1
    if (m >= 0 && m < 12) apptByMonth[m]++
  })
  const ctx3 = document.getElementById('appt-chart')
  if (ctx3) {
    new Chart(ctx3, {
      type: 'line',
      data: {
        labels: MONTHS,
        datasets: [{
          label: 'Appointments',
          data: apptByMonth,
          borderColor: '#2c7a7b',
          backgroundColor: 'rgba(44,122,123,0.1)',
          fill: true,
          tension: 0.3,
        }],
      },
      options: { responsive: true },
    })
  }
}

async function changeRole(user, newRole) {
  if (!user.uid) return
  await updateDoc(doc(db, 'users', user.uid), { role: newRole })
  user.role = newRole
}

function exportUsers() {
  const csv = Papa.unparse(filteredUsers.value.map(u => ({
    Name: u.fullName, Email: u.email, Role: u.role, Joined: u.createdAt?.slice(0, 10) || '',
  })))
  const blob = new Blob([csv], { type: 'text/csv' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `users-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
}

onMounted(loadData)
</script>

<style scoped>
.api-source-note {
  font-size: 0.78rem;
  color: #6b7280;
  margin-top: -8px;
  margin-bottom: 16px;
}
</style>
