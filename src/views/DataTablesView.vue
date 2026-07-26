<template>
  <div class="container">
    <div class="page-header">
      <h1>Data Explorer</h1>
      <p>Browse our directory of mental health professionals and community resources.</p>
    </div>

    <!-- Table 1: Professionals -->
    <section aria-labelledby="tbl1-heading">
      <div class="table-header-row">
        <h2 id="tbl1-heading">Mental Health Professionals</h2>
        <button class="btn btn-sm btn-outline" @click="exportCSV(filteredPros, 'professionals')">
          Export CSV
        </button>
      </div>

      <div class="table-toolbar">
        <div class="col-search-group">
          <input type="text" v-model="proSearch.name"    placeholder="Search name…"       aria-label="Search by name">
          <input type="text" v-model="proSearch.specialty" placeholder="Search specialty…" aria-label="Search by specialty">
          <input type="text" v-model="proSearch.suburb"  placeholder="Search suburb…"     aria-label="Search by suburb">
        </div>
        <select v-model="proPageSize" aria-label="Rows per page">
          <option :value="10">10 / page</option>
          <option :value="20">20 / page</option>
          <option :value="50">50 / page</option>
        </select>
      </div>

      <div class="table-wrap" role="region" aria-label="Professionals table" tabindex="0">
        <table class="data-table" aria-describedby="tbl1-heading">
          <thead>
            <tr>
              <th scope="col" @click="sortPro('name')"      :aria-sort="ariaSort(proSort, 'name')">      Name <span class="sort-icon">{{ sortIcon(proSort, 'name') }}</span></th>
              <th scope="col" @click="sortPro('specialty')" :aria-sort="ariaSort(proSort, 'specialty')"> Specialty <span class="sort-icon">{{ sortIcon(proSort, 'specialty') }}</span></th>
              <th scope="col" @click="sortPro('suburb')"    :aria-sort="ariaSort(proSort, 'suburb')">    Suburb <span class="sort-icon">{{ sortIcon(proSort, 'suburb') }}</span></th>
              <th scope="col" @click="sortPro('rating')"    :aria-sort="ariaSort(proSort, 'rating')">    Rating <span class="sort-icon">{{ sortIcon(proSort, 'rating') }}</span></th>
              <th scope="col" @click="sortPro('available')" :aria-sort="ariaSort(proSort, 'available')"> Available <span class="sort-icon">{{ sortIcon(proSort, 'available') }}</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in pagedPros" :key="row.id">
              <td>{{ row.name }}</td>
              <td><span class="badge">{{ row.specialty }}</span></td>
              <td>{{ row.suburb }}</td>
              <td>
                <span class="star-text" :aria-label="row.rating + ' out of 5 stars'">
                  {{ '★'.repeat(Math.round(row.rating)) }}{{ '☆'.repeat(5 - Math.round(row.rating)) }}
                </span>
                {{ row.rating.toFixed(1) }}
              </td>
              <td>
                <span :class="row.available ? 'pill-green' : 'pill-red'">
                  {{ row.available ? 'Available' : 'Fully booked' }}
                </span>
              </td>
            </tr>
            <tr v-if="pagedPros.length === 0">
              <td colspan="5" class="empty-row">No results found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination" aria-label="Professionals pagination">
        <button class="btn btn-sm btn-outline" @click="proPage--" :disabled="proPage <= 1" aria-label="Previous page">&#8592;</button>
        <span>Page {{ proPage }} of {{ proTotalPages }}</span>
        <button class="btn btn-sm btn-outline" @click="proPage++" :disabled="proPage >= proTotalPages" aria-label="Next page">&#8594;</button>
      </div>
    </section>

    <!-- Table 2: Resources -->
    <section aria-labelledby="tbl2-heading" style="margin-top: 48px;">
      <div class="table-header-row">
        <h2 id="tbl2-heading">Community Resources</h2>
        <button class="btn btn-sm btn-outline" @click="exportCSV(filteredRes, 'resources')">
          Export CSV
        </button>
      </div>

      <div class="table-toolbar">
        <div class="col-search-group">
          <input type="text" v-model="resSearch.title"    placeholder="Search title…"    aria-label="Search by title">
          <input type="text" v-model="resSearch.category" placeholder="Search category…" aria-label="Search by category">
          <input type="text" v-model="resSearch.format"   placeholder="Search format…"   aria-label="Search by format">
        </div>
        <select v-model="resPageSize" aria-label="Rows per page">
          <option :value="10">10 / page</option>
          <option :value="20">20 / page</option>
        </select>
      </div>

      <div class="table-wrap" role="region" aria-label="Resources table" tabindex="0">
        <table class="data-table" aria-describedby="tbl2-heading">
          <thead>
            <tr>
              <th scope="col" @click="sortRes('title')"    :aria-sort="ariaSort(resSort, 'title')">    Title <span class="sort-icon">{{ sortIcon(resSort, 'title') }}</span></th>
              <th scope="col" @click="sortRes('category')" :aria-sort="ariaSort(resSort, 'category')"> Category <span class="sort-icon">{{ sortIcon(resSort, 'category') }}</span></th>
              <th scope="col" @click="sortRes('format')"   :aria-sort="ariaSort(resSort, 'format')">   Format <span class="sort-icon">{{ sortIcon(resSort, 'format') }}</span></th>
              <th scope="col" @click="sortRes('views')"    :aria-sort="ariaSort(resSort, 'views')">    Views <span class="sort-icon">{{ sortIcon(resSort, 'views') }}</span></th>
              <th scope="col" @click="sortRes('free')"     :aria-sort="ariaSort(resSort, 'free')">     Cost <span class="sort-icon">{{ sortIcon(resSort, 'free') }}</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in pagedRes" :key="row.id">
              <td>{{ row.title }}</td>
              <td><span class="badge">{{ row.category }}</span></td>
              <td>{{ row.format }}</td>
              <td>{{ row.views.toLocaleString() }}</td>
              <td><span :class="row.free ? 'pill-green' : 'pill-amber'">{{ row.free ? 'Free' : 'Paid' }}</span></td>
            </tr>
            <tr v-if="pagedRes.length === 0">
              <td colspan="5" class="empty-row">No results found.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination" aria-label="Resources pagination">
        <button class="btn btn-sm btn-outline" @click="resPage--" :disabled="resPage <= 1" aria-label="Previous page">&#8592;</button>
        <span>Page {{ resPage }} of {{ resTotalPages }}</span>
        <button class="btn btn-sm btn-outline" @click="resPage++" :disabled="resPage >= resTotalPages" aria-label="Next page">&#8594;</button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import Papa from 'papaparse'

// ── Sample data ─────────────────────────────────────────────────────────────
const PROFESSIONALS = Array.from({ length: 35 }, (_, i) => ({
  id: i + 1,
  name: ['Dr. Sarah Chen', 'Dr. James Okafor', 'Ms. Priya Nair', 'Mr. David Walsh', 'Dr. Emily Torres',
    'Dr. Liam Nguyen', 'Ms. Aisha Patel', 'Dr. Mark Robinson', 'Dr. Fatima Al-Hassan', 'Ms. Sophie Brown',
    'Dr. Chris Lee', 'Mr. Oliver Kim', 'Dr. Natasha Singh', 'Dr. Ahmed Youssef', 'Ms. Hannah White',
    'Dr. Michael Green', 'Dr. Laura Martinez', 'Mr. Daniel Cooper', 'Dr. Rebecca Hall', 'Dr. Jason Ford',
    'Ms. Amy Zhang', 'Dr. Ben Carter', 'Dr. Grace Wilson', 'Mr. Tom Baker', 'Dr. Mia Jackson',
    'Dr. Ryan Edwards', 'Ms. Nina Scott', 'Dr. Leo Harris', 'Dr. Zoe Walker', 'Mr. Sam Turner',
    'Dr. Helen Morris', 'Dr. Kevin Clark', 'Ms. Rosa Lewis', 'Dr. Anthony Young', 'Dr. Emma Hill'][i],
  specialty: ['Psychologist', 'Psychiatrist', 'Counsellor', 'Social Worker', 'Therapist'][i % 5],
  suburb: ['Melbourne CBD', 'Fitzroy', 'Collingwood', 'Richmond', 'Prahran', 'St Kilda', 'Brunswick'][i % 7],
  rating: Number((3.5 + (i % 15) * 0.1).toFixed(1)),
  available: i % 3 !== 0,
}))

const RESOURCES = Array.from({ length: 28 }, (_, i) => ({
  id: i + 1,
  title: ['Mindfulness Basics', 'CBT Workbook', 'Anxiety Relief Audio', 'Sleep Better Guide', 'Breathing Exercises',
    'Stress Management 101', 'Depression Recovery', 'Building Resilience', 'Grief & Loss Support', 'PTSD Resources',
    'Self-Esteem Workshop', 'Positive Psychology', 'Meditation for Beginners', 'Anger Management', 'Relationship Skills',
    'Suicide Prevention', 'Eating Disorders', 'OCD Resources', 'Bipolar Support', 'ADHD Guide',
    'Youth Mental Health', 'Carer Support', 'Workplace Wellbeing', 'Aboriginal Mental Health', 'LGBTQ+ Resources',
    'Culturally Safe Care', 'Elderly Mental Health', 'Chronic Pain & Mental Health'][i],
  category: ['Anxiety', 'Depression', 'Trauma', 'Wellness', 'Crisis'][i % 5],
  format: ['PDF', 'Audio', 'Video', 'Online Course', 'Worksheet'][i % 5],
  views: 1200 + i * 317,
  free: i % 4 !== 0,
}))

// ── Table 1: Professionals ───────────────────────────────────────────────────
const proSearch = reactive({ name: '', specialty: '', suburb: '' })
const proSort = reactive({ key: 'name', dir: 'asc' })
const proPage = ref(1)
const proPageSize = ref(10)

watch([proSearch, proPageSize], () => { proPage.value = 1 })

const filteredPros = computed(() => {
  let data = PROFESSIONALS.filter(r =>
    r.name.toLowerCase().includes(proSearch.name.toLowerCase()) &&
    r.specialty.toLowerCase().includes(proSearch.specialty.toLowerCase()) &&
    r.suburb.toLowerCase().includes(proSearch.suburb.toLowerCase())
  )
  data.sort((a, b) => {
    const v = compare(a[proSort.key], b[proSort.key])
    return proSort.dir === 'asc' ? v : -v
  })
  return data
})

const proTotalPages = computed(() => Math.max(1, Math.ceil(filteredPros.value.length / proPageSize.value)))
const pagedPros = computed(() => {
  const s = (proPage.value - 1) * proPageSize.value
  return filteredPros.value.slice(s, s + proPageSize.value)
})

function sortPro(key) {
  if (proSort.key === key) proSort.dir = proSort.dir === 'asc' ? 'desc' : 'asc'
  else { proSort.key = key; proSort.dir = 'asc' }
  proPage.value = 1
}

// ── Table 2: Resources ───────────────────────────────────────────────────────
const resSearch = reactive({ title: '', category: '', format: '' })
const resSort = reactive({ key: 'title', dir: 'asc' })
const resPage = ref(1)
const resPageSize = ref(10)

watch([resSearch, resPageSize], () => { resPage.value = 1 })

const filteredRes = computed(() => {
  let data = RESOURCES.filter(r =>
    r.title.toLowerCase().includes(resSearch.title.toLowerCase()) &&
    r.category.toLowerCase().includes(resSearch.category.toLowerCase()) &&
    r.format.toLowerCase().includes(resSearch.format.toLowerCase())
  )
  data.sort((a, b) => {
    const v = compare(a[resSort.key], b[resSort.key])
    return resSort.dir === 'asc' ? v : -v
  })
  return data
})

const resTotalPages = computed(() => Math.max(1, Math.ceil(filteredRes.value.length / resPageSize.value)))
const pagedRes = computed(() => {
  const s = (resPage.value - 1) * resPageSize.value
  return filteredRes.value.slice(s, s + resPageSize.value)
})

function sortRes(key) {
  if (resSort.key === key) resSort.dir = resSort.dir === 'asc' ? 'desc' : 'asc'
  else { resSort.key = key; resSort.dir = 'asc' }
  resPage.value = 1
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function compare(a, b) {
  if (typeof a === 'string') return a.localeCompare(b)
  return a < b ? -1 : a > b ? 1 : 0
}

function sortIcon(s, key) {
  if (s.key !== key) return '⇅'
  return s.dir === 'asc' ? '↑' : '↓'
}

function ariaSort(s, key) {
  if (s.key !== key) return 'none'
  return s.dir === 'asc' ? 'ascending' : 'descending'
}

function exportCSV(data, filename) {
  const csv = Papa.unparse(data.map(({ id, ...rest }) => rest))
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
</script>
