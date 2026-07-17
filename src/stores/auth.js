import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useAuthStore = defineStore('auth', () => {
  // Load persisted users and current user from localStorage
  const users = ref(JSON.parse(localStorage.getItem('mc_users') || '[]'))
  const currentUser = ref(JSON.parse(localStorage.getItem('mc_current_user') || 'null'))

  const isAuthenticated = computed(() => !!currentUser.value)

  function register(fullName, email, password, role) {
    const existing = users.value.find(u => u.email === email.toLowerCase().trim())
    if (existing) {
      return { success: false, error: 'An account with this email already exists.' }
    }

    const newUser = {
      id: Date.now().toString(),
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      password,
      role,
      createdAt: new Date().toISOString()
    }

    users.value.push(newUser)
    localStorage.setItem('mc_users', JSON.stringify(users.value))

    // Auto login after register
    const sessionUser = { id: newUser.id, fullName: newUser.fullName, email: newUser.email, role: newUser.role }
    currentUser.value = sessionUser
    localStorage.setItem('mc_current_user', JSON.stringify(sessionUser))

    return { success: true }
  }

  function login(email, password) {
    const user = users.value.find(
      u => u.email === email.toLowerCase().trim() && u.password === password
    )
    if (!user) {
      return { success: false, error: 'Invalid email or password.' }
    }

    const sessionUser = { id: user.id, fullName: user.fullName, email: user.email, role: user.role }
    currentUser.value = sessionUser
    localStorage.setItem('mc_current_user', JSON.stringify(sessionUser))

    return { success: true }
  }

  function logout() {
    currentUser.value = null
    localStorage.removeItem('mc_current_user')
  }

  return { users, currentUser, isAuthenticated, register, login, logout }
})
