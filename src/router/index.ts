import { createRouter, createWebHistory } from 'vue-router'
import Index from '@/pages/index.vue'
import Gerenciamento from '@/pages/gerenciamento.vue'
import Consulta from '@/pages/consulta.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'Inicio',
      component: Index
    },
    {
      path: '/gerenciamento',
      name: 'Gerenciamento',
      component: Gerenciamento
    },
    {
      path: '/consulta',
      name: 'Consulta',
      component: Consulta
    }
  ]
})

export default router

