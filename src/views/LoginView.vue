<template>
  <div class="form-wrap">
    <h1>Log In</h1>

    <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>

    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label for="email">Email</label>
        <input type="email" id="email" v-model="form.email" placeholder="your@email.com">
      </div>

      <div class="form-group">
        <label for="password">Password</label>
        <input type="password" id="password" v-model="form.password" placeholder="Password">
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
const errorMsg = ref('')

function handleSubmit() {
  errorMsg.value = ''
  const result = auth.login(form.email, form.password)
  if (!result.success) {
    errorMsg.value = result.error
    return
  }
  router.push('/dashboard')
}
</script>
