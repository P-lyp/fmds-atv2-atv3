<template>
  <v-app>
    <MenuBar v-model="drawerMobile" />

    <v-app-bar color="primary" elevation="1">
      <v-app-bar-nav-icon class="d-md-none" @click="drawerMobile = !drawerMobile"></v-app-bar-nav-icon>

      <v-app-bar-title class="font-weight-bold d-flex align-center ga-2">
        <v-icon icon="mdi-car-wrench" class="mr-2"></v-icon>
        <span>Oficina CarFix · Gestão de Veículos</span>
      </v-app-bar-title>

      <v-spacer></v-spacer>

      <div class="d-none d-sm-flex align-center">
        <v-btn to="/" variant="text" class="mr-1" prepend-icon="mdi-home" min-height="44">Início</v-btn>
        <v-btn to="/gerenciamento" variant="text" class="mr-1" prepend-icon="mdi-car-wrench" min-height="44">Gerenciar</v-btn>
        <v-btn to="/consulta" variant="text" prepend-icon="mdi-car-search" min-height="44">Consulta</v-btn>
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
import { ref } from 'vue'
import MenuBar from '@/components/MenuBar.vue'

const drawerMobile = ref(false)
</script>

<style>
html, body {
  font-family: 'Roboto', sans-serif;
}
</style>

