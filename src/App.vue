<template>
  <div>
    <a href="#main-content" class="skip-link">Skip to main content</a>

    <div class="crisis-banner" role="banner">
      Crisis support: call <strong>Lifeline 13 11 14</strong> &nbsp;|&nbsp;
      <a href="https://www.lifeline.org.au" target="_blank" rel="noopener">Online chat</a>
    </div>

    <nav class="navbar" aria-label="Main navigation">
      <div class="navbar-inner">
        <RouterLink to="/" class="navbar-brand" aria-label="MindCare home">MindCare</RouterLink>
        <button class="nav-toggle" @click="navOpen = !navOpen" :aria-expanded="navOpen" aria-controls="nav-links" aria-label="Toggle navigation">&#9776;</button>
        <div class="navbar-links" :class="{ open: navOpen }" id="nav-links" role="menubar">
          <RouterLink to="/" role="menuitem">Home</RouterLink>
          <RouterLink to="/resources" role="menuitem">Resources</RouterLink>
          <RouterLink to="/map" role="menuitem">Find Services</RouterLink>
          <RouterLink to="/contact" role="menuitem">Contact</RouterLink>
          <RouterLink to="/chat" role="menuitem">AI Chat</RouterLink>
          <RouterLink to="/data" role="menuitem">Data Tables</RouterLink>
          <template v-if="auth.isAuthenticated">
            <RouterLink to="/dashboard" role="menuitem">Dashboard</RouterLink>
            <RouterLink to="/appointments" role="menuitem">Appointments</RouterLink>
            <RouterLink v-if="auth.currentUser?.role === 'professional'" to="/professional" role="menuitem">Professional</RouterLink>
            <RouterLink v-if="auth.currentUser?.role === 'admin'" to="/admin" role="menuitem">Admin</RouterLink>
            <a href="#" @click.prevent="handleLogout" role="menuitem">Logout</a>
          </template>
          <template v-else>
            <RouterLink to="/login" role="menuitem">Login</RouterLink>
            <RouterLink to="/register" role="menuitem">Register</RouterLink>
          </template>
        </div>
      </div>
    </nav>

    <main id="main-content">
      <RouterView />
    </main>

    <footer class="site-footer" role="contentinfo">
      <div class="footer-inner">
        <div class="footer-links">
          <RouterLink to="/contact">Contact Us</RouterLink>
          <RouterLink to="/map">Find Services</RouterLink>
          <RouterLink to="/resources">Resources</RouterLink>
          <a href="https://www.lifeline.org.au" target="_blank" rel="noopener">Crisis Support</a>
        </div>
      </div>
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

async function handleLogout() {
  await auth.logout()
  router.push('/')
}
</script>
