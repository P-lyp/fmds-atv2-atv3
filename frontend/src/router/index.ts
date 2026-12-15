import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import Index from '@/pages/index.vue'
import Login from '@/pages/login.vue'
import Gerenciamento from '@/pages/gerenciamento.vue'
import TiposServico from '@/pages/tipos-servico.vue'
import Consulta from '@/pages/consulta.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: Login,
      meta: { publico: true },
    },
    {
      path: '/',
      name: 'Inicio',
      component: Index,
    },
    {
      path: '/gerenciamento',
      name: 'Gerenciamento',
      component: Gerenciamento,
    },
    {
      path: '/tipos-servico',
      name: 'TiposServico',
      component: TiposServico,
    },
    {
      path: '/consulta',
      name: 'Consulta',
      component: Consulta,
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (!authStore.inicializado) {
    authStore.inicializar()
  }

  const rotaPublica = Boolean(to.meta.publico)

  if (!rotaPublica && !authStore.estaAutenticado) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  if (to.path === '/login' && authStore.estaAutenticado) {
    return { path: '/' }
  }

  return true
})

export default router
