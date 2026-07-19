<template>
  <div class="container">
    <div class="page-header">
      <h1>My Dashboard</h1>
      <p>
        Welcome, {{ auth.currentUser.fullName }}
        <span class="badge">{{ roleLabel }}</span>
      </p>
    </div>

    <!-- Help Seeker -->
    <div v-if="auth.currentUser.role === 'help-seeker'" class="card-grid">
      <RouterLink to="/resources" class="card" style="display:block;">
        <h3>Self-Help Resources</h3>
        <p>Mindfulness, CBT worksheets, and guided audio.</p>
      </RouterLink>
      <div class="card">
        <h3>Mood Tracker</h3>
        <p>Log your daily mood and track how you feel over time.</p>
        <button class="btn btn-outline btn-sm" style="margin-top:8px;" @click="showMoodMsg = true">Coming soon</button>
        <p v-if="showMoodMsg" style="color:#888; font-size:0.82rem; margin-top:6px;">Mood tracking will be available in a future update.</p>
      </div>
      <div class="card">
        <h3>Safety Plan</h3>
        <p>Your personal plan for managing difficult moments.</p>
        <button class="btn btn-outline btn-sm" style="margin-top:8px;">Coming soon</button>
      </div>
    </div>

    <!-- Supporter -->
    <div v-if="auth.currentUser.role === 'supporter'" class="card-grid">
      <RouterLink to="/resources?category=self-help" class="card" style="display:block;">
        <h3>Support Guide</h3>
        <p>Learn how to support someone through difficult times.</p>
      </RouterLink>
      <RouterLink to="/resources" class="card" style="display:block;">
        <h3>Resources</h3>
        <p>Browse self-care and wellbeing resources.</p>
      </RouterLink>
    </div>

    <!-- Professional -->
    <div v-if="auth.currentUser.role === 'professional'" class="card-grid">
      <RouterLink to="/professional" class="card" style="display:block;">
        <h3>Professional Portal</h3>
        <p>Clinical tools and resource analytics. (Role-restricted)</p>
      </RouterLink>
      <RouterLink to="/resources" class="card" style="display:block;">
        <h3>Resource Library</h3>
        <p>Access evidence-based professional resources.</p>
      </RouterLink>
    </div>

    <button class="btn btn-outline" @click="handleLogout" style="margin-top:8px;">Logout</button>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()
const showMoodMsg = ref(false)

const roleLabel = computed(() => {
  const map = { 'help-seeker': 'Help Seeker', supporter: 'Supporter', professional: 'Professional' }
  return map[auth.currentUser.role] || auth.currentUser.role
})

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
