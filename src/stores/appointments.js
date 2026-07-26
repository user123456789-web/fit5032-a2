import { defineStore } from 'pinia'
import { ref } from 'vue'
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'

export const useAppointmentsStore = defineStore('appointments', () => {
  const appointments = ref([])
  const loading = ref(false)

  async function fetchAppointments(uid) {
    loading.value = true
    try {
      const q = uid
        ? query(collection(db, 'appointments'), where('userId', '==', uid))
        : collection(db, 'appointments')
      const snap = await getDocs(q)
      appointments.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    } finally {
      loading.value = false
    }
  }

  async function fetchAllAppointments() {
    loading.value = true
    try {
      const snap = await getDocs(collection(db, 'appointments'))
      appointments.value = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    } finally {
      loading.value = false
    }
  }

  // Check for slot conflicts (same professional, same date & time)
  function hasConflict(professional, date, time, excludeId = null) {
    return appointments.value.some(
      a => a.professional === professional
        && a.date === date
        && a.time === time
        && a.id !== excludeId
    )
  }

  async function book(appointmentData) {
    if (hasConflict(appointmentData.professional, appointmentData.date, appointmentData.time)) {
      return { success: false, error: 'This time slot is already booked. Please choose another.' }
    }
    try {
      const docRef = await addDoc(collection(db, 'appointments'), {
        ...appointmentData,
        createdAt: new Date().toISOString(),
      })
      appointments.value.push({ id: docRef.id, ...appointmentData })
      return { success: true }
    } catch {
      return { success: false, error: 'Failed to book appointment.' }
    }
  }

  async function cancel(id) {
    try {
      await deleteDoc(doc(db, 'appointments', id))
      appointments.value = appointments.value.filter(a => a.id !== id)
      return { success: true }
    } catch {
      return { success: false, error: 'Failed to cancel appointment.' }
    }
  }

  return { appointments, loading, fetchAppointments, fetchAllAppointments, hasConflict, book, cancel }
})
