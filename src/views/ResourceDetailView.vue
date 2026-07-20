<template>
  <div class="container">
    <p style="margin:16px 0;"><RouterLink to="/resources">&larr; Back to Resources</RouterLink></p>

    <div v-if="!resource">
      <p>Resource not found.</p>
    </div>

    <template v-else>
      <div class="detail-box">
        <span class="badge">{{ resource.category }}</span>
        <span class="badge">{{ resource.level }}</span>
        <h1 style="margin-top:8px;">{{ resource.title }}</h1>
        <p style="color:#888; font-size:0.85rem; margin-bottom:12px;">{{ resource.duration }} &bull; By {{ resource.author }}</p>
        <p>{{ resource.description }}</p>
      </div>

      <!-- Rating section (BR C.3) -->
      <div class="detail-box">
        <div class="rating-cols">
          <!-- User rating input -->
          <div>
            <h2>Rate This Resource</h2>
            <div v-if="auth.isAuthenticated">
              <div class="star-rating" style="margin: 10px 0;">
                <span
                  v-for="n in 5" :key="n"
                  :class="{ active: n <= hoverStar || n <= selectedStar }"
                  @click="selectedStar = n"
                  @mouseenter="hoverStar = n"
                  @mouseleave="hoverStar = 0"
                >&#9733;</span>
              </div>
              <div class="form-group" style="margin-top:8px;">
                <textarea v-model="comment" rows="3" placeholder="Comments (optional)"></textarea>
              </div>
              <button class="btn" @click="submitRating">Submit Rating</button>
              <p v-if="ratingMsg" :style="{ color: ratingSuccess ? 'green' : '#e74c3c', marginTop: '6px', fontSize: '0.85rem' }">
                {{ ratingMsg }}
              </p>
            </div>
            <div v-else>
              <p><RouterLink to="/login">Log in</RouterLink> to rate this resource.</p>
            </div>
          </div>

          <!-- Aggregate rating -->
          <div>
            <h2>Overall Rating</h2>
            <p class="avg-score">{{ aggregate.average }} / 5</p>
            <p style="color:#888; font-size:0.85rem; margin-bottom:10px;">{{ aggregate.total }} ratings</p>
            <div v-for="n in [5,4,3,2,1]" :key="n" class="bar-row">
              <span style="width:30px;">{{ n }}&#9733;</span>
              <div class="bar-track">
                <div class="bar-fill" :style="{ width: aggregate.distribution[n] + '%', backgroundColor: barColor(n) }"></div>
              </div>
              <span style="width:36px; text-align:right;">{{ aggregate.counts[n] }}</span>
            </div>
          </div>
        </div>

        <!-- Reviews -->
        <div style="margin-top:20px;">
          <h2>User Reviews</h2>
          <p v-if="aggregate.reviews.length === 0" style="color:#888; font-size:0.85rem;">No reviews yet.</p>
          <div v-for="rev in aggregate.reviews" :key="rev.id" class="review-item">
            <strong>{{ getUserName(rev.userId) }} <span style="color:#f0a500;">{{ '★'.repeat(rev.stars) }}</span></strong>
            <small>{{ formatDate(rev.createdAt) }}</small>
            <p v-if="rev.comment">{{ rev.comment }}</p>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { useResourceStore } from '../stores/resources'
import { useRatingStore } from '../stores/ratings'
import { useAuthStore } from '../stores/auth'

const route = useRoute()
const resourceStore = useResourceStore()
const ratingStore = useRatingStore()
const auth = useAuthStore()

const resource = computed(() => resourceStore.getById(route.params.id))
const aggregate = computed(() => ratingStore.getAggregate(route.params.id))

const selectedStar = ref(0)
const hoverStar = ref(0)
const comment = ref('')
const ratingMsg = ref('')
const ratingSuccess = ref(false)

// Pre-fill user's existing rating
const existing = auth.isAuthenticated
  ? ratingStore.getUserRating(route.params.id, auth.currentUser.id)
  : null
if (existing) {
  selectedStar.value = existing.stars
  comment.value = existing.comment
}

function submitRating() {
  ratingMsg.value = ''
  if (selectedStar.value === 0) {
    ratingMsg.value = 'Please select a star rating first.'
    ratingSuccess.value = false
    return
  }
  ratingStore.submitRating(route.params.id, auth.currentUser.id, selectedStar.value, comment.value)
  ratingMsg.value = 'Rating submitted!'
  ratingSuccess.value = true
}

function barColor(n) {
  if (n >= 4) return '#27ae60'
  if (n === 3) return '#f0a500'
  if (n === 2) return '#e67e22'
  return '#e74c3c'
}

function getUserName(userId) {
  const user = auth.users.find(u => u.id === userId)
  return user ? user.fullName : 'Anonymous'
}

function formatDate(iso) {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })
}
</script>
