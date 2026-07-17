import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useRatingStore = defineStore('ratings', () => {
  const ratings = ref(JSON.parse(localStorage.getItem('mc_ratings') || '[]'))

  function save() {
    localStorage.setItem('mc_ratings', JSON.stringify(ratings.value))
  }

  function submitRating(resourceId, userId, stars, comment) {
    // Upsert: remove existing rating by this user for this resource
    ratings.value = ratings.value.filter(
      r => !(r.resourceId === resourceId && r.userId === userId)
    )
    ratings.value.push({
      id: Date.now().toString(),
      resourceId,
      userId,
      stars: parseInt(stars),
      comment: comment || '',
      createdAt: new Date().toISOString()
    })
    save()
  }

  function getAggregate(resourceId) {
    const all = ratings.value.filter(r => r.resourceId === resourceId)
    const total = all.length
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    let sum = 0

    all.forEach(r => {
      counts[r.stars] = (counts[r.stars] || 0) + 1
      sum += r.stars
    })

    const average = total > 0 ? (sum / total).toFixed(1) : '0.0'
    const distribution = {}
    for (let i = 1; i <= 5; i++) {
      distribution[i] = total > 0 ? Math.round((counts[i] / total) * 100) : 0
    }

    const reviews = all
      .filter(r => r.comment)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))

    return { average, total, counts, distribution, reviews }
  }

  function getUserRating(resourceId, userId) {
    return ratings.value.find(r => r.resourceId === resourceId && r.userId === userId) || null
  }

  return { ratings, submitRating, getAggregate, getUserRating }
})
