<template>
  <div>
    <div class="crisis-banner">
      Crisis support: call <strong>Lifeline 13 11 14</strong> &nbsp;|&nbsp;
      <a href="https://www.lifeline.org.au" target="_blank">Online chat</a>
    </div>

    <nav class="navbar">
      <div class="navbar-inner">
        <RouterLink to="/" class="navbar-brand">MindCare</RouterLink>
        <button class="nav-toggle" @click="navOpen = !navOpen">&#9776;</button>
        <div class="navbar-links" :class="{ open: navOpen }">
          <RouterLink to="/">Home</RouterLink>
          <RouterLink to="/resources">Resources</RouterLink>
          <template v-if="auth.isAuthenticated">
            <RouterLink to="/dashboard">Dashboard</RouterLink>
            <RouterLink v-if="auth.currentUser.role === 'professional'" to="/professional">Professional</RouterLink>
            <a href="#" @click.prevent="handleLogout">Logout</a>
          </template>
          <template v-else>
            <RouterLink to="/login">Login</RouterLink>
            <RouterLink to="/register">Register</RouterLink>
          </template>
        </div>
      </div>
    </nav>

    <RouterView />

    <footer>
      <a href="#">Crisis Support</a>
      <a href="#">Privacy Policy</a>
      <a href="#">Contact</a>
      <p style="margin-top:6px;">&copy; 2026 MindCare Charity</p>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'

const auth = useAuthStore()
const router = useRouter()
const navOpen = ref(false)

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
