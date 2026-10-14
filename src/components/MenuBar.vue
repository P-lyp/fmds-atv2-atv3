<template>
  <v-navigation-drawer
    v-model="drawerInterno"
    :rail="!mobile"
    :expand-on-hover="!mobile"
    :temporary="mobile"
    :permanent="!mobile"
    color="grey-lighten-4"
  >
    <v-sheet class="pa-4 text-center" color="primary">
      <div class="d-flex align-center justify-center ga-2">
        <v-icon icon="mdi-car-wrench" size="large" color="white"></v-icon>
        <span class="text-subtitle-1 font-weight-bold text-white text-truncate">Oficina CarFix</span>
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
        active-color="primary"
        min-height="44"
        @click="aoClicarItem"
      ></v-list-item>
    </v-list>
  </v-navigation-drawer>
</template>

<script setup>
import { computed } from 'vue'
import { useDisplay } from 'vuetify'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

const { mobile } = useDisplay()

const drawerInterno = computed({
  get: () => (mobile.value ? props.modelValue : true),
  set: (val) => {
    emit('update:modelValue', val)
  }
})

function aoClicarItem() {
  if (mobile.value) {
    emit('update:modelValue', false)
  }
}

const links = [
  ['mdi-home', 'Página Inicial', '/'],
  ['mdi-car-wrench', 'Gerenciar Veículos', '/gerenciamento'],
  ['mdi-car-search', 'Consultar Acervo', '/consulta']
]
</script>

