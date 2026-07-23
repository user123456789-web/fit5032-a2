<template>
  <div class="container">
    <div class="page-header">
      <h1>My Dashboard</h1>
      <p>
        Welcome, {{ auth.currentUser.fullName }}
        <span class="badge">{{ roleLabel }}</span>
      </p>
    </div>

    <div class="card-grid">
      <RouterLink to="/resources" class="card" style="display:block;">
        <h3>&#128218; Resources</h3>
        <p>Browse mental health resources, exercises and guides.</p>
      </RouterLink>
      <RouterLink to="/my-space" class="card" style="display:block;">
        <h3>&#127807; My Space</h3>
        <p>Track your mood and log how you feel over time.</p>
      </RouterLink>
      <RouterLink v-if="auth.currentUser.role === 'professional'" to="/professional" class="card" style="display:block;">
        <h3>&#128203; Professional Portal</h3>
        <p>Clinical tools and resource analytics.</p>
      </RouterLink>
    </div>

    <button class="btn btn-outline" @click="handleLogout" style="margin-top:24px;">Logout</button>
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
