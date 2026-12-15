<template>
  <v-app>
    <MenuBar v-if="authStore.estaAutenticado" v-model="drawerMobile" />

    <v-app-bar
      v-if="authStore.estaAutenticado"
      class="app-bar-glass"
      elevation="0"
      border="b"
    >
      <v-app-bar-nav-icon
        class="d-md-none"
        min-width="44"
        min-height="44"
        @click="drawerMobile = !drawerMobile"
      ></v-app-bar-nav-icon>

      <v-app-bar-title class="font-weight-bold">
        <div class="d-flex align-center ga-2 text-primary">
          <v-icon icon="mdi-car-wrench"></v-icon>
          <span>Oficina CarFix</span>
        </div>
      </v-app-bar-title>

      <v-spacer></v-spacer>

      <div class="d-none d-lg-flex align-center ga-1 mr-3">
        <v-btn to="/" variant="text" prepend-icon="mdi-home" min-height="44">Início</v-btn>
        <v-btn to="/gerenciamento" variant="text" prepend-icon="mdi-car-wrench" min-height="44">Veículos</v-btn>
        <v-btn to="/tipos-servico" variant="text" prepend-icon="mdi-wrench-cog" min-height="44">Serviços</v-btn>
        <v-btn to="/consulta" variant="text" prepend-icon="mdi-car-search" min-height="44">Consulta</v-btn>
      </div>

      <div class="d-flex align-center ga-2 pr-2">
        <div class="d-none d-sm-flex align-center ga-2 text-body-2 text-grey-darken-2 mr-1">
          <v-avatar color="primary" size="32">
            <span class="text-caption font-weight-bold text-white">{{ inicialUsuario }}</span>
          </v-avatar>
          <span class="font-weight-medium">{{ authStore.usuario?.nome }}</span>
        </div>

        <v-btn
          color="error"
          variant="tonal"
          prepend-icon="mdi-logout"
          min-height="44"
          @click="sair"
        >
          Sair
        </v-btn>
      </div>
    </v-app-bar>

    <v-main class="bg-grey-lighten-4">
      <v-container class="py-6 px-4" max-width="1280">
        <router-view />
      </v-container>
    </v-main>
  </v-app>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import MenuBar from '@/components/MenuBar.vue'

const router = useRouter()
const authStore = useAuthStore()
const drawerMobile = ref(false)

const inicialUsuario = computed(() => {
  const nome = authStore.usuario?.nome || 'U'
  return nome.charAt(0).toUpperCase()
})

async function sair() {
  authStore.logout()
  await router.push('/login')
}
</script>

<style>
html, body {
  font-family: 'Roboto', sans-serif;
}

.app-bar-glass {
  background-color: rgba(255, 255, 255, 0.85) !important;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}
</style>
