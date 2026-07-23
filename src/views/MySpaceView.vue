<template>
  <div class="container">
    <div class="page-header">
      <h1>My Space</h1>
      <p>Your personal wellbeing tools.</p>
    </div>

    <!-- Mood Tracker -->
    <div class="detail-box">
      <h2>&#127807; Mood Tracker</h2>
      <p style="margin-bottom:12px; font-size:0.9rem;">How are you feeling today?</p>

      <div style="display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px;">
        <button
          v-for="mood in moods" :key="mood.label"
          class="btn btn-outline btn-sm"
          :style="selectedMood === mood.label ? 'background:#2c7a7b; color:#fff;' : ''"
          @click="selectedMood = mood.label"
        >{{ mood.emoji }} {{ mood.label }}</button>
      </div>

      <div class="form-group">
        <label>Notes (optional)</label>
        <textarea v-model="moodNote" rows="2" placeholder="What's on your mind?"></textarea>
      </div>
      <button class="btn" @click="saveMood">Save Entry</button>
      <p v-if="moodMsg" style="color:green; font-size:0.85rem; margin-top:6px;">{{ moodMsg }}</p>

      <div style="margin-top:16px;">
        <h3>Recent Entries</h3>
        <p v-if="moodHistory.length === 0" style="color:#888; font-size:0.85rem;">No entries yet.</p>
        <div v-for="(entry, i) in moodHistory.slice(0,5)" :key="i" class="review-item">
          <strong>{{ entry.mood }}</strong>
          <small style="float:right;">{{ entry.date }}</small>
          <p v-if="entry.note">{{ entry.note }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const moods = [
  { label: 'Great', emoji: '😁' },
  { label: 'Good', emoji: '😊' },
  { label: 'Okay', emoji: '😐' },
  { label: 'Low', emoji: '😔' },
  { label: 'Struggling', emoji: '😢' }
]

const selectedMood = ref('')
const moodNote = ref('')
const moodMsg = ref('')
const moodHistory = ref([])

function saveMood() {
  if (!selectedMood.value) { alert('Please select a mood first.'); return }
  const entries = JSON.parse(localStorage.getItem('mc_mood') || '[]')
  entries.unshift({
    mood: selectedMood.value,
    note: moodNote.value,
    date: new Date().toLocaleDateString('en-AU')
  })
  localStorage.setItem('mc_mood', JSON.stringify(entries))
  moodHistory.value = entries
  moodMsg.value = 'Entry saved!'
  selectedMood.value = ''
  moodNote.value = ''
}

onMounted(() => {
  moodHistory.value = JSON.parse(localStorage.getItem('mc_mood') || '[]')
})
</script>
