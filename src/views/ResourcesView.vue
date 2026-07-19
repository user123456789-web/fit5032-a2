<template>
  <div class="container">
    <div class="page-header">
      <h1>Resources</h1>
      <p>Browse mental health resources. Search or filter by category.</p>
    </div>

    <div class="toolbar">
      <input type="text" v-model="searchQuery" placeholder="Search resources..." @input="doSearch">
      <button class="btn" @click="doSearch">Search</button>
      <button class="btn btn-outline btn-sm" @click="setCategory('')">All</button>
      <button class="btn btn-outline btn-sm" @click="setCategory('mindfulness')">Mindfulness</button>
      <button class="btn btn-outline btn-sm" @click="setCategory('cbt')">CBT</button>
      <button class="btn btn-outline btn-sm" @click="setCategory('self-help')">Self-Help</button>
      <button class="btn btn-outline btn-sm" @click="setCategory('audio')">Audio</button>
    </div>

    <div v-if="filtered.length === 0">
      <p>No resources found.</p>
    </div>

    <div class="resource-list">
      <div v-for="r in filtered" :key="r.id" class="resource-card">
        <span class="badge">{{ r.category }}</span>
        <span class="badge">{{ r.level }}</span>
        <h3>{{ r.title }}</h3>
        <p>{{ r.description.substring(0, 100) }}...</p>
        <p style="font-size:0.78rem; color:#888;">{{ r.duration }} &bull; {{ r.author }}</p>
        <RouterLink :to="'/resources/' + r.id" class="btn btn-sm" style="margin-top:8px; display:inline-block;">View</RouterLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useResourceStore } from '../stores/resources'

const store = useResourceStore()
const route = useRoute()

const searchQuery = ref('')
const activeCategory = ref('')
const filtered = ref([])

function setCategory(cat) {
  activeCategory.value = cat
  doSearch()
}

function doSearch() {
  filtered.value = store.search(searchQuery.value, activeCategory.value)
}

onMounted(() => {
  if (route.query.category) activeCategory.value = route.query.category
  doSearch()
})
</script>
