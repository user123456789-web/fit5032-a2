<template>
  <div class="form-wrap">
    <h1>Log In</h1>

    <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>

    <form @submit.prevent="handleSubmit">
      <!-- Validation type 1: required field -->
      <div class="form-group">
        <label for="email">Email</label>
        <input type="email" id="email" v-model="form.email" placeholder="your@email.com">
        <div class="field-error">{{ errors.email }}</div>
      </div>

      <!-- Validation type 2: minimum length -->
      <div class="form-group">
        <label for="password">Password</label>
        <input type="password" id="password" v-model="form.password" placeholder="Password">
        <div class="field-error">{{ errors.password }}</div>
      </div>

      <button type="submit" class="btn btn-full">Log In</button>
    </form>

    <p style="margin-top:12px; font-size:0.9rem;">
      No account? <RouterLink to="/register">Register here</RouterLink>
    </p>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })
const errorMsg = ref('')

function validate() {
  let valid = true
  errors.email = ''
  errors.password = ''

  // Validation type 1: required + email format
  if (!form.email) {
    errors.email = 'Email is required.'
    valid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address.'
    valid = false
  }

  // Validation type 2: required field
  if (!form.password) {
    errors.password = 'Password is required.'
    valid = false
  }

  return valid
}

function handleSubmit() {
  errorMsg.value = ''
  if (!validate()) return

  const result = auth.login(form.email, form.password)
  if (!result.success) {
    errorMsg.value = result.error
    return
  }
  router.push('/dashboard')
}
</script>
