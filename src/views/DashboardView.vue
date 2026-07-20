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
        <h3>&#128218; Self-Help Resources</h3>
        <p>Mindfulness, CBT worksheets, and guided audio.</p>
      </RouterLink>
      <RouterLink to="/my-space" class="card" style="display:block;">
        <h3>&#127807; Mood Tracking</h3>
        <p>Log your daily mood and track how you feel over time.</p>
      </RouterLink>
      <RouterLink to="/my-space" class="card" style="display:block;">
        <h3>&#128737; Safety Plan</h3>
        <p>Your personal plan for managing difficult moments.</p>
      </RouterLink>
      <div class="card">
        <h3>&#128172; Community Forum</h3>
        <p>Connect with others who share similar experiences.</p>
        <span style="font-size:0.78rem; color:#888;">Coming soon</span>
      </div>
    </div>

    <!-- Supporter -->
    <div v-if="auth.currentUser.role === 'supporter'" class="card-grid">
      <div class="card">
        <h3>&#128202; Progress Overview</h3>
        <p>Track your supported person's journey and milestones.</p>
        <span style="font-size:0.78rem; color:#888;">Coming soon</span>
      </div>
      <RouterLink to="/resources?category=self-help" class="card" style="display:block;">
        <h3>&#128214; Support Guide</h3>
        <p>Learn effective support techniques and conversation scripts.</p>
      </RouterLink>
      <RouterLink to="/resources" class="card" style="display:block;">
        <h3>&#129320; Self-Care Resources</h3>
        <p>Don't forget to take care of yourself too.</p>
      </RouterLink>
      <div class="card">
        <h3>&#129309; Supporters Forum</h3>
        <p>Share experiences with other supporters.</p>
        <span style="font-size:0.78rem; color:#888;">Coming soon</span>
      </div>
    </div>

    <!-- Professional -->
    <div v-if="auth.currentUser.role === 'professional'" class="card-grid">
      <RouterLink to="/professional" class="card" style="display:block;">
        <h3>&#128203; Professional Portal</h3>
        <p>Clinical tools, resource analytics and case discussion.</p>
      </RouterLink>
      <div class="card">
        <h3>&#128200; Progress Data</h3>
        <p>Analyse client trends and treatment progress.</p>
        <span style="font-size:0.78rem; color:#888;">Coming soon</span>
      </div>
      <RouterLink to="/resources" class="card" style="display:block;">
        <h3>&#128218; Resource Library</h3>
        <p>Access evidence-based professional resources.</p>
      </RouterLink>
      <div class="card">
        <h3>&#128279; Referral Tool</h3>
        <p>Find and recommend local mental health services.</p>
        <span style="font-size:0.78rem; color:#888;">Coming soon</span>
      </div>
    </div>

    <button class="btn btn-outline" @click="handleLogout" style="margin-top:8px;">Logout</button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const roleLabel = computed(() => {
  const map = { 'help-seeker': 'Help Seeker', supporter: 'Supporter', professional: 'Professional' }
  return map[auth.currentUser.role] || auth.currentUser.role
})

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
