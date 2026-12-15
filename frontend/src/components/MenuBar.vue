<template>
  <v-navigation-drawer
    v-model="drawerInterno"
    :rail="!mobile"
    :expand-on-hover="!mobile"
    :temporary="mobile"
    :permanent="!mobile"
    color="grey-lighten-5"
  >
    <v-sheet class="pa-4 text-center" color="primary">
      <div class="d-flex align-center justify-center ga-2">
        <v-icon icon="mdi-car-wrench" size="large" color="white"></v-icon>
        <span class="text-subtitle-1 font-weight-bold text-white">Oficina CarFix</span>
      </div>
    </v-sheet>

    <v-divider></v-divider>

    <v-list density="compact" nav>
      <v-list-item
        v-for="[icon, text, url] in links"
        :key="url"
        :prepend-icon="icon"
        :title="text"
        :to="url"
        link
        color="primary"
        min-height="48"
        @click="aoClicarItem"
      ></v-list-item>
    </v-list>

    <template v-slot:append>
      <v-divider></v-divider>
      <v-list density="compact" nav>
        <v-list-item
          v-if="authStore.usuario"
          prepend-icon="mdi-account-circle-outline"
          :title="authStore.usuario.nome"
          :subtitle="authStore.usuario.email"
          min-height="48"
        ></v-list-item>
        <v-list-item
          prepend-icon="mdi-logout"
          title="Sair"
          base-color="error"
          min-height="48"
          @click="sair"
        ></v-list-item>
      </v-list>
    </template>
  </v-navigation-drawer>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'
import { useAuthStore } from '@/stores/auth'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue'])

const router = useRouter()
const authStore = useAuthStore()
const { mobile } = useDisplay()

const drawerInterno = computed({
  get: () => (mobile.value ? props.modelValue : true),
  set: (val) => {
    emit('update:modelValue', val)
  },
})

function aoClicarItem() {
  if (mobile.value) {
    emit('update:modelValue', false)
  }
}

async function sair() {
  aoClicarItem()
  authStore.logout()
  await router.push('/login')
}

const links = [
  ['mdi-home', 'Página Inicial', '/'],
  ['mdi-car-wrench', 'Gerenciar Veículos', '/gerenciamento'],
  ['mdi-wrench-cog', 'Tipos de Serviço', '/tipos-servico'],
  ['mdi-car-search', 'Consulta Avançada', '/consulta'],
]
</script>
