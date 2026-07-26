<template>
  <div class="container">
    <div class="page-header">
      <h1>My Appointments</h1>
      <p>Book a session with one of our mental health professionals.</p>
    </div>

    <div class="appt-layout">
      <!-- Booking form -->
      <section class="appt-form-box" aria-labelledby="book-heading">
        <h2 id="book-heading">Book a New Appointment</h2>

        <div v-if="bookSuccess" class="alert-success" role="status">Appointment booked successfully!</div>
        <div v-if="bookError" class="alert-error" role="alert">{{ bookError }}</div>

        <form @submit.prevent="handleBook" novalidate>
          <div class="form-group">
            <label for="ap-pro">Professional <span aria-hidden="true">*</span></label>
            <select id="ap-pro" v-model="form.professional" :aria-invalid="errors.professional ? 'true' : 'false'" aria-describedby="ap-pro-err">
              <option value="">-- Select a professional --</option>
              <option v-for="p in professionals" :key="p" :value="p">{{ p }}</option>
            </select>
            <span class="field-error" id="ap-pro-err">{{ errors.professional }}</span>
          </div>

          <div class="form-group">
            <label for="ap-type">Appointment type <span aria-hidden="true">*</span></label>
            <select id="ap-type" v-model="form.type">
              <option value="initial">Initial Consultation</option>
              <option value="followup">Follow-up Session</option>
              <option value="crisis">Crisis Support</option>
              <option value="group">Group Session</option>
            </select>
          </div>

          <div class="form-group">
            <label for="ap-date">Date <span aria-hidden="true">*</span></label>
            <input type="date" id="ap-date" v-model="form.date" :min="minDate" :aria-invalid="errors.date ? 'true' : 'false'" aria-describedby="ap-date-err">
            <span class="field-error" id="ap-date-err">{{ errors.date }}</span>
          </div>

          <div class="form-group">
            <label for="ap-time">Time <span aria-hidden="true">*</span></label>
            <select id="ap-time" v-model="form.time" :aria-invalid="errors.time ? 'true' : 'false'" aria-describedby="ap-time-err">
              <option value="">-- Select a time slot --</option>
              <option v-for="slot in timeSlots" :key="slot" :value="slot">{{ slot }}</option>
            </select>
            <span class="field-error" id="ap-time-err">{{ errors.time }}</span>
          </div>

          <div class="form-group">
            <label for="ap-notes">Notes (optional)</label>
            <textarea id="ap-notes" v-model="form.notes" rows="3" placeholder="Any topics you'd like to discuss?"></textarea>
          </div>

          <button type="submit" class="btn btn-full" :disabled="store.loading">
            {{ store.loading ? 'Booking…' : 'Book Appointment' }}
          </button>
        </form>
      </section>

      <!-- Calendar + list -->
      <section class="appt-calendar-box" aria-labelledby="my-appts-heading">
        <h2 id="my-appts-heading">Upcoming Appointments</h2>

        <!-- Mini calendar -->
        <div class="mini-cal" role="application" aria-label="Appointment calendar">
          <div class="cal-header">
            <button class="btn btn-sm btn-outline" @click="prevMonth" aria-label="Previous month">&#8249;</button>
            <span>{{ calMonthLabel }}</span>
            <button class="btn btn-sm btn-outline" @click="nextMonth" aria-label="Next month">&#8250;</button>
          </div>
          <div class="cal-grid" role="grid">
            <div class="cal-day-label" v-for="d in ['Su','Mo','Tu','We','Th','Fr','Sa']" :key="d" role="columnheader">{{ d }}</div>
            <div
              v-for="cell in calCells"
              :key="cell.key"
              class="cal-cell"
              :class="{
                'other-month': !cell.thisMonth,
                'has-appt': cell.hasAppt,
                'today': cell.isToday,
                'selected': cell.dateStr === selectedDate,
              }"
              @click="cell.thisMonth && (selectedDate = cell.dateStr)"
              :role="cell.thisMonth ? 'gridcell' : 'presentation'"
              :aria-label="cell.thisMonth ? cell.dateStr + (cell.hasAppt ? ', has appointment' : '') : ''"
              :tabindex="cell.thisMonth ? 0 : -1"
              @keyup.enter="cell.thisMonth && (selectedDate = cell.dateStr)"
            >
              {{ cell.day }}
            </div>
          </div>
        </div>

        <!-- Appointment list -->
        <div v-if="store.loading" class="loading-text">Loading appointments…</div>
        <div v-else-if="upcomingAppts.length === 0" class="empty-appt">
          <p>No upcoming appointments. Book one above!</p>
        </div>
        <ul class="appt-list" v-else aria-label="Your appointments">
          <li v-for="a in upcomingAppts" :key="a.id" class="appt-item">
            <div class="appt-date-badge">
              <span class="appt-month">{{ a.date.slice(5, 7) }}/{{ a.date.slice(0, 4) }}</span>
              <span class="appt-day-num">{{ a.date.slice(8, 10) }}</span>
            </div>
            <div class="appt-details">
              <strong>{{ a.professional }}</strong>
              <span class="badge">{{ a.type }}</span>
              <p>{{ a.time }} · {{ a.date }}</p>
              <p v-if="a.notes" class="appt-notes">{{ a.notes }}</p>
            </div>
            <button class="btn btn-sm" style="background:#b91c1c;border-color:#b91c1c;" @click="cancelAppt(a.id)" aria-label="Cancel appointment">
              Cancel
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useAuthStore } from '../stores/auth'
import { useAppointmentsStore } from '../stores/appointments'

const auth = useAuthStore()
const store = useAppointmentsStore()

const professionals = [
  'Dr. Sarah Chen', 'Dr. James Okafor', 'Ms. Priya Nair',
  'Dr. Emily Torres', 'Dr. Liam Nguyen', 'Dr. Mark Robinson',
]

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00',
]

const form = reactive({ professional: '', type: 'initial', date: '', time: '', notes: '' })
const errors = reactive({ professional: '', date: '', time: '' })
const bookSuccess = ref(false)
const bookError = ref('')
const selectedDate = ref('')

const minDate = new Date().toISOString().slice(0, 10)

// ── Calendar state ────────────────────────────────────────────────────────────
const calYear = ref(new Date().getFullYear())
const calMonth = ref(new Date().getMonth())

const calMonthLabel = computed(() => {
  return new Date(calYear.value, calMonth.value).toLocaleString('default', { month: 'long', year: 'numeric' })
})

function prevMonth() {
  if (calMonth.value === 0) { calMonth.value = 11; calYear.value-- }
  else calMonth.value--
}
function nextMonth() {
  if (calMonth.value === 11) { calMonth.value = 0; calYear.value++ }
  else calMonth.value++
}

const apptDates = computed(() => new Set(store.appointments.map(a => a.date)))
const today = new Date().toISOString().slice(0, 10)

const calCells = computed(() => {
  const first = new Date(calYear.value, calMonth.value, 1)
  const last  = new Date(calYear.value, calMonth.value + 1, 0)
  const cells = []
  const startDay = first.getDay()

  for (let i = 0; i < startDay; i++) {
    const d = new Date(calYear.value, calMonth.value, -startDay + 1 + i)
    cells.push({ key: `p${i}`, day: d.getDate(), thisMonth: false, hasAppt: false, isToday: false, dateStr: '' })
  }
  for (let d = 1; d <= last.getDate(); d++) {
    const ds = `${calYear.value}-${String(calMonth.value + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    cells.push({ key: ds, day: d, thisMonth: true, hasAppt: apptDates.value.has(ds), isToday: ds === today, dateStr: ds })
  }
  while (cells.length % 7 !== 0) {
    const extra = cells.length - startDay - last.getDate() + 1
    cells.push({ key: `n${extra}`, day: extra, thisMonth: false, hasAppt: false, isToday: false, dateStr: '' })
  }
  return cells
})

const upcomingAppts = computed(() =>
  store.appointments
    .filter(a => a.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
)

onMounted(() => store.fetchAppointments(auth.currentUser?.uid))

function validate() {
  let ok = true
  errors.professional = ''
  errors.date = ''
  errors.time = ''
  if (!form.professional) { errors.professional = 'Please select a professional.'; ok = false }
  if (!form.date) { errors.date = 'Please select a date.'; ok = false }
  else if (form.date < minDate) { errors.date = 'Date cannot be in the past.'; ok = false }
  if (!form.time) { errors.time = 'Please select a time slot.'; ok = false }
  return ok
}

async function handleBook() {
  bookSuccess.value = false
  bookError.value = ''
  if (!validate()) return

  const result = await store.book({
    userId: auth.currentUser.uid,
    userName: auth.currentUser.fullName,
    professional: form.professional,
    type: form.type,
    date: form.date,
    time: form.time,
    notes: form.notes,
  })

  if (!result.success) {
    bookError.value = result.error
    return
  }

  bookSuccess.value = true
  Object.assign(form, { professional: '', type: 'initial', date: '', time: '', notes: '' })
  calYear.value = new Date().getFullYear()
  calMonth.value = new Date().getMonth()
}

async function cancelAppt(id) {
  if (!confirm('Cancel this appointment?')) return
  await store.cancel(id)
}
</script>
