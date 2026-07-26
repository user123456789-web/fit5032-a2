import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth as firebaseAuth, db } from '../firebase'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref(null)
  const loading = ref(true)

  const isAuthenticated = computed(() => !!currentUser.value)

  onAuthStateChanged(firebaseAuth, async (user) => {
    if (user) {
      const snap = await getDoc(doc(db, 'users', user.uid))
      if (snap.exists()) {
        currentUser.value = { uid: user.uid, ...snap.data() }
      } else {
        currentUser.value = {
          uid: user.uid,
          email: user.email,
          fullName: user.displayName || user.email,
          role: 'help-seeker',
        }
      }
    } else {
      currentUser.value = null
    }
    loading.value = false
  })

  async function register(fullName, email, password, role) {
    try {
      const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password)
      const userData = {
        fullName: fullName.trim(),
        email: email.toLowerCase().trim(),
        role: role || 'help-seeker',
        createdAt: new Date().toISOString(),
      }
      await setDoc(doc(db, 'users', cred.user.uid), userData)
      currentUser.value = { uid: cred.user.uid, ...userData }
      return { success: true }
    } catch (err) {
      return { success: false, error: firebaseErrorMsg(err.code) }
    }
  }

  async function login(email, password) {
    try {
      await signInWithEmailAndPassword(firebaseAuth, email, password)
      return { success: true }
    } catch (err) {
      return { success: false, error: firebaseErrorMsg(err.code) }
    }
  }

  async function logout() {
    await signOut(firebaseAuth)
    currentUser.value = null
  }

  function firebaseErrorMsg(code) {
    const map = {
      'auth/email-already-in-use': 'An account with this email already exists.',
      'auth/invalid-email': 'Invalid email address.',
      'auth/weak-password': 'Password must be at least 6 characters.',
      'auth/user-not-found': 'No account found with this email.',
      'auth/wrong-password': 'Incorrect password.',
      'auth/invalid-credential': 'Invalid email or password.',
      'auth/popup-closed-by-user': 'Sign-in popup was closed.',
    }
    return map[code] || 'Something went wrong. Please try again.'
  }

  return { currentUser, loading, isAuthenticated, register, login, logout }
})
