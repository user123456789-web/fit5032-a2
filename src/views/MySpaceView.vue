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

    <!-- Safety Plan -->
    <div class="detail-box">
      <h2>&#128737; My Safety Plan</h2>
      <p style="margin-bottom:12px; font-size:0.9rem;">Fill in the sections below. Your plan is saved in your browser.</p>

      <div class="form-group">
        <label>1. Warning signs I notice when I am struggling</label>
        <textarea v-model="plan.warningSigns" rows="2" placeholder="e.g. I stop sleeping, I withdraw from friends..."></textarea>
      </div>
      <div class="form-group">
        <label>2. Things I can do to cope on my own</label>
        <textarea v-model="plan.copingStrategies" rows="2" placeholder="e.g. Go for a walk, listen to music..."></textarea>
      </div>
      <div class="form-group">
        <label>3. People I can ask for help</label>
        <textarea v-model="plan.supportPeople" rows="2" placeholder="Names and contact numbers..."></textarea>
      </div>
      <div class="form-group">
        <label>4. Crisis contacts</label>
        <textarea v-model="plan.crisisContacts" rows="2" placeholder="Lifeline 13 11 14, Beyond Blue 1300 22 4636, Emergency 000"></textarea>
      </div>
      <button class="btn" @click="savePlan">Save Plan</button>
      <button class="btn btn-outline" @click="clearPlan" style="margin-left:8px;">Clear</button>
      <p v-if="planMsg" style="color:green; font-size:0.85rem; margin-top:6px;">{{ planMsg }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'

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

const plan = reactive({ warningSigns: '', copingStrategies: '', supportPeople: '', crisisContacts: '' })
const planMsg = ref('')

function savePlan() {
  localStorage.setItem('mc_safety_plan', JSON.stringify(plan))
  planMsg.value = 'Plan saved!'
}

function clearPlan() {
  Object.keys(plan).forEach(k => plan[k] = '')
  localStorage.removeItem('mc_safety_plan')
  planMsg.value = 'Plan cleared.'
}

onMounted(() => {
  moodHistory.value = JSON.parse(localStorage.getItem('mc_mood') || '[]')
  const saved = JSON.parse(localStorage.getItem('mc_safety_plan') || 'null')
  if (saved) Object.assign(plan, saved)
})
</script>
