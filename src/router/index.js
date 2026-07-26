import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from '../stores/auth'

import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'
import DashboardView from '../views/DashboardView.vue'
import ResourcesView from '../views/ResourcesView.vue'
import ResourceDetailView from '../views/ResourceDetailView.vue'
import ProfessionalView from '../views/ProfessionalView.vue'
import MySpaceView from '../views/MySpaceView.vue'
import AccessDeniedView from '../views/AccessDeniedView.vue'
import ContactView from '../views/ContactView.vue'
import DataTablesView from '../views/DataTablesView.vue'
import MapView from '../views/MapView.vue'
import AppointmentsView from '../views/AppointmentsView.vue'
import AdminView from '../views/AdminView.vue'
import ChatView from '../views/ChatView.vue'

const routes = [
  { path: '/',               name: 'home',         component: HomeView },
  { path: '/login',          name: 'login',        component: LoginView },
  { path: '/register',       name: 'register',     component: RegisterView },
  { path: '/dashboard',      name: 'dashboard',    component: DashboardView,     meta: { requiresAuth: true } },
  { path: '/resources',      name: 'resources',    component: ResourcesView },
  { path: '/resources/:id',  name: 'resource',     component: ResourceDetailView },
  { path: '/professional',   name: 'professional', component: ProfessionalView,  meta: { requiresAuth: true, role: 'professional' } },
  { path: '/my-space',       name: 'my-space',     component: MySpaceView,       meta: { requiresAuth: true } },
  { path: '/access-denied',  name: 'access-denied',component: AccessDeniedView },
  { path: '/contact',        name: 'contact',      component: ContactView },
  { path: '/data',           name: 'data',         component: DataTablesView },
  { path: '/map',            name: 'map',          component: MapView },
  { path: '/appointments',   name: 'appointments', component: AppointmentsView,  meta: { requiresAuth: true } },
  { path: '/admin',          name: 'admin',        component: AdminView,         meta: { requiresAuth: true, role: 'admin' } },
  { path: '/chat',           name: 'chat',         component: ChatView },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return next({ name: 'login' })
  }

  if (to.meta.role && auth.currentUser?.role !== to.meta.role) {
    return next({ name: 'access-denied' })
  }

  next()
})

export default router
