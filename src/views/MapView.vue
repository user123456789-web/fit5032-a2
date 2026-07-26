<template>
  <div class="container">
    <div class="page-header">
      <h1>Find Mental Health Services</h1>
      <p>Search for mental health services near you and get directions.</p>
    </div>

    <div class="map-layout">
      <aside class="map-sidebar" aria-label="Service search">
        <h2>Search Services</h2>

        <div class="form-group">
          <label for="map-search">Search by suburb or postcode</label>
          <div class="input-row">
            <input
              type="text"
              id="map-search"
              v-model.trim="searchQuery"
              placeholder="e.g. Fitzroy, 3065"
              @keyup.enter="searchLocation"
              aria-describedby="map-search-hint"
            >
            <button class="btn btn-sm" @click="searchLocation" :disabled="searching" aria-label="Search">
              {{ searching ? '…' : 'Go' }}
            </button>
          </div>
          <span class="field-hint" id="map-search-hint">Press Enter or click Go to search</span>
        </div>

        <div class="form-group">
          <label for="service-type">Service type</label>
          <select id="service-type" v-model="selectedType" @change="filterMarkers">
            <option value="">All types</option>
            <option value="psychologist">Psychologist</option>
            <option value="psychiatrist">Psychiatrist</option>
            <option value="counsellor">Counsellor</option>
            <option value="crisis">Crisis centre</option>
            <option value="hospital">Hospital</option>
          </select>
        </div>

        <div v-if="searchError" class="alert-error" role="alert">{{ searchError }}</div>

        <div class="service-list" aria-label="Found services" aria-live="polite">
          <div v-if="filteredServices.length === 0 && !searching" class="empty-services">
            <p>No services found. Try a different search.</p>
          </div>
          <div
            v-for="s in filteredServices"
            :key="s.id"
            class="service-item"
            :class="{ active: selectedService?.id === s.id }"
            @click="selectService(s)"
            role="button"
            tabindex="0"
            :aria-pressed="selectedService?.id === s.id"
            @keyup.enter="selectService(s)"
            @keyup.space.prevent="selectService(s)"
          >
            <strong>{{ s.name }}</strong>
            <span class="badge" style="margin-left:6px;">{{ s.type }}</span>
            <p>{{ s.address }}</p>
            <p v-if="s.phone"><a :href="'tel:' + s.phone">{{ s.phone }}</a></p>
          </div>
        </div>

        <div v-if="selectedService" class="route-panel">
          <h3>Directions to {{ selectedService.name }}</h3>
          <p><strong>Distance:</strong> {{ routeInfo.distance }}</p>
          <p><strong>Travel time:</strong> {{ routeInfo.duration }}</p>
          <button class="btn btn-sm" @click="clearRoute">Clear route</button>
        </div>
      </aside>

      <div class="map-container">
        <div id="leaflet-map" aria-label="Map showing mental health services" role="application"></div>
        <p class="map-credit">Map data © <a href="https://www.openstreetmap.org" target="_blank" rel="noopener">OpenStreetMap</a> contributors</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Fix default marker icons (Leaflet + bundler issue)
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

// ── Sample services data ──────────────────────────────────────────────────────
const SERVICES = [
  { id: 1, name: 'Melbourne Mental Health Clinic', type: 'psychologist', address: '100 Collins St, Melbourne', phone: '03 9001 2345', lat: -37.8136, lng: 144.9631 },
  { id: 2, name: 'Beyond Blue Support Line', type: 'crisis', address: '395 Collins St, Melbourne', phone: '1300 22 4636', lat: -37.8142, lng: 144.9586 },
  { id: 3, name: 'Fitzroy Mental Health Service', type: 'counsellor', address: '62 Smith St, Fitzroy', phone: '03 9417 1234', lat: -37.8000, lng: 144.9786 },
  { id: 4, name: 'Richmond Psychiatry Centre', type: 'psychiatrist', address: '245 Bridge Rd, Richmond', phone: '03 9428 5678', lat: -37.8174, lng: 144.9928 },
  { id: 5, name: 'St Vincent\'s Mental Health', type: 'hospital', address: '41 Victoria Parade, Fitzroy', phone: '03 9231 2211', lat: -37.8028, lng: 144.9773 },
  { id: 6, name: 'Orygen Youth Health', type: 'counsellor', address: '35 Poplar Rd, Parkville', phone: '1800 888 320', lat: -37.7944, lng: 144.9534 },
  { id: 7, name: 'EACH Mental Health', type: 'psychologist', address: '750 Whitehorse Rd, Mitcham', phone: '1300 003 224', lat: -37.8178, lng: 145.1958 },
  { id: 8, name: 'Prahran Mission Counselling', type: 'counsellor', address: '8 Izett St, Prahran', phone: '03 9510 2233', lat: -37.8504, lng: 144.9913 },
]

const map = ref(null)
const markers = ref([])
const routeLayer = ref(null)
const searchQuery = ref('')
const selectedType = ref('')
const selectedService = ref(null)
const searching = ref(false)
const searchError = ref('')
const userMarker = ref(null)
const userLat = ref(-37.8136)
const userLng = ref(144.9631)

const routeInfo = ref({ distance: '', duration: '' })

const filteredServices = computed(() => {
  if (!selectedType.value) return SERVICES
  return SERVICES.filter(s => s.type === selectedType.value)
})

onMounted(() => {
  map.value = L.map('leaflet-map').setView([-37.8136, 144.9631], 13)

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19,
  }).addTo(map.value)

  addServiceMarkers(SERVICES)
})

onUnmounted(() => {
  if (map.value) {
    map.value.remove()
    map.value = null
  }
})

function addServiceMarkers(services) {
  markers.value.forEach(m => m.remove())
  markers.value = []

  services.forEach(s => {
    const marker = L.marker([s.lat, s.lng])
      .addTo(map.value)
      .bindPopup(`<strong>${s.name}</strong><br>${s.address}<br>${s.phone || ''}`)

    marker.on('click', () => selectService(s))
    markers.value.push(marker)
  })
}

function filterMarkers() {
  addServiceMarkers(filteredServices.value)
  selectedService.value = null
  clearRoute()
}

async function searchLocation() {
  if (!searchQuery.value) return
  searching.value = true
  searchError.value = ''

  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery.value + ', Australia')}&limit=1`,
      { headers: { 'Accept-Language': 'en' } }
    )
    const data = await res.json()

    if (data.length === 0) {
      searchError.value = 'Location not found. Please try a different search.'
      return
    }

    userLat.value = parseFloat(data[0].lat)
    userLng.value = parseFloat(data[0].lon)

    map.value.setView([userLat.value, userLng.value], 14)

    if (userMarker.value) userMarker.value.remove()
    userMarker.value = L.marker([userLat.value, userLng.value], {
      icon: L.divIcon({ className: 'user-pin', html: '<div style="background:#2c7a7b;width:16px;height:16px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>' }),
    }).addTo(map.value).bindPopup('Your location').openPopup()

  } catch {
    searchError.value = 'Search failed. Please check your connection.'
  } finally {
    searching.value = false
  }
}

function selectService(service) {
  selectedService.value = service
  map.value.setView([service.lat, service.lng], 15)

  // Calculate approximate route (straight-line distance)
  const R = 6371
  const dLat = ((service.lat - userLat.value) * Math.PI) / 180
  const dLon = ((service.lng - userLng.value) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((userLat.value * Math.PI) / 180) *
      Math.cos((service.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))

  routeInfo.value = {
    distance: dist < 1 ? `${(dist * 1000).toFixed(0)} m` : `${dist.toFixed(1)} km`,
    duration: `~${Math.ceil(dist / 5 * 60)} min by car`,
  }

  // Draw line on map
  if (routeLayer.value) routeLayer.value.remove()
  routeLayer.value = L.polyline(
    [[userLat.value, userLng.value], [service.lat, service.lng]],
    { color: '#2c7a7b', weight: 3, dashArray: '8 6' }
  ).addTo(map.value)

  map.value.fitBounds(routeLayer.value.getBounds(), { padding: [40, 40] })
}

function clearRoute() {
  if (routeLayer.value) { routeLayer.value.remove(); routeLayer.value = null }
  selectedService.value = null
  routeInfo.value = { distance: '', duration: '' }
}
</script>
