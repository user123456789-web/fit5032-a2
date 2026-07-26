<template>
  <div class="form-wrap">
    <h1>Log In</h1>

    <div v-if="errorMsg" class="alert-error" role="alert">{{ errorMsg }}</div>
    <div v-if="successMsg" class="alert-success" role="status">{{ successMsg }}</div>

    <form @submit.prevent="handleSubmit" novalidate>
      <div class="form-group">
        <label for="email">Email address</label>
        <input
          type="email"
          id="email"
          v-model.trim="form.email"
          placeholder="your@email.com"
          autocomplete="email"
          :aria-invalid="errors.email ? 'true' : 'false'"
          aria-describedby="email-error"
        >
        <span class="field-error" id="email-error">{{ errors.email }}</span>
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input
          type="password"
          id="password"
          v-model="form.password"
          placeholder="Password"
          autocomplete="current-password"
          :aria-invalid="errors.password ? 'true' : 'false'"
          aria-describedby="password-error"
        >
        <span class="field-error" id="password-error">{{ errors.password }}</span>
      </div>

      <button type="submit" class="btn btn-full" :disabled="submitting">
        {{ submitting ? 'Logging in…' : 'Log In' }}
      </button>
    </form>

    <p style="margin-top:14px; font-size:0.9rem; text-align:center;">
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
const successMsg = ref('')
const submitting = ref(false)

function validate() {
  let ok = true
  errors.email = ''
  errors.password = ''
  if (!form.email) {
    errors.email = 'Email is required.'
    ok = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address.'
    ok = false
  }
  if (!form.password) {
    errors.password = 'Password is required.'
    ok = false
  }
  return ok
}

async function handleSubmit() {
  errorMsg.value = ''
  if (!validate()) return
  submitting.value = true
  const result = await auth.login(form.email, form.password)
  submitting.value = false
  if (!result.success) {
    errorMsg.value = result.error
    return
  }
  router.push('/dashboard')
}

</script>
