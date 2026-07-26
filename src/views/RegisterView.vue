<template>
  <div class="form-wrap">
    <h1>Create Account</h1>

    <div v-if="errorMsg" class="alert-error">{{ errorMsg }}</div>

    <form @submit.prevent="handleSubmit">
      <!-- Validation type 1: required + min length -->
      <div class="form-group">
        <label for="fullName">Full Name</label>
        <input type="text" id="fullName" v-model="form.fullName" placeholder="Your full name">
        <div class="field-error">{{ errors.fullName }}</div>
      </div>

      <!-- Validation type 2: email format -->
      <div class="form-group">
        <label for="email">Email</label>
        <input type="email" id="email" v-model="form.email" placeholder="your@email.com">
        <div class="field-error">{{ errors.email }}</div>
      </div>

      <!-- Validation type 3: min length (8 chars) -->
      <div class="form-group">
        <label for="password">Password</label>
        <input type="password" id="password" v-model="form.password" placeholder="At least 8 characters">
        <div class="field-error">{{ errors.password }}</div>
      </div>

      <!-- Validation type 4: match confirmation -->
      <div class="form-group">
        <label for="confirmPassword">Confirm Password</label>
        <input type="password" id="confirmPassword" v-model="form.confirmPassword" placeholder="Re-enter password">
        <div class="field-error">{{ errors.confirmPassword }}</div>
      </div>

      <!-- Validation type 5: required select -->
      <div class="form-group">
        <label for="role">I am a:</label>
        <select id="role" v-model="form.role">
          <option value="">-- Select role --</option>
          <option value="help-seeker">Person seeking support</option>
          <option value="supporter">Family / Supporter</option>
          <option value="professional">Health Professional</option>
        </select>
        <div class="field-error">{{ errors.role }}</div>
      </div>

      <!-- Validation type 6: checkbox required -->
      <div class="form-group">
        <label style="display:flex; align-items:center; gap:8px; font-weight:normal;">
          <input type="checkbox" v-model="form.terms" style="width:auto;">
          I agree to the <a href="#">Terms &amp; Privacy Policy</a>
        </label>
        <div class="field-error">{{ errors.terms }}</div>
      </div>

      <button type="submit" class="btn btn-full">Create Account</button>
    </form>

    <p style="margin-top:12px; font-size:0.9rem;">
      Already have an account? <RouterLink to="/login">Log in</RouterLink>
    </p>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'

const auth = useAuthStore()
const router = useRouter()

const form = reactive({ fullName: '', email: '', password: '', confirmPassword: '', role: '', terms: false })
const errors = reactive({ fullName: '', email: '', password: '', confirmPassword: '', role: '', terms: '' })
const errorMsg = ref('')

function validate() {
  let valid = true
  Object.keys(errors).forEach(k => errors[k] = '')

  // Type 1: required + min length
  if (!form.fullName || form.fullName.trim().length < 2) {
    errors.fullName = 'Full name must be at least 2 characters.'
    valid = false
  }

  // Type 2: email format regex
  if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Please enter a valid email address.'
    valid = false
  }

  // Type 3: minimum length
  if (!form.password || form.password.length < 8) {
    errors.password = 'Password must be at least 8 characters.'
    valid = false
  }

  // Type 4: match validation
  if (form.password !== form.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.'
    valid = false
  }

  // Type 5: required select
  if (!form.role) {
    errors.role = 'Please select a role.'
    valid = false
  }

  // Type 6: checkbox required
  if (!form.terms) {
    errors.terms = 'You must agree to the Terms & Privacy Policy.'
    valid = false
  }

  return valid
}

async function handleSubmit() {
  errorMsg.value = ''
  if (!validate()) return

  const result = await auth.register(form.fullName, form.email, form.password, form.role)
  if (!result.success) {
    errorMsg.value = result.error
    return
  }
  router.push('/dashboard')
}
</script>
