<template>
  <div>
    <v-card class="pa-6 mb-6" color="primary" theme="dark" rounded="lg" elevation="2">
      <div class="d-flex flex-column flex-md-row justify-space-between align-md-center ga-4">
        <div>
          <h1 class="text-h4 font-weight-bold mb-2">Sistema de Gestão de Oficina Mecânica</h1>
          <p class="text-subtitle-1 mb-0 text-grey-lighten-2">
            Controle de ordens de serviço, manutenção de veículos e consulta avançada com filtros.
          </p>
        </div>
        <div class="d-flex ga-2">
          <v-btn to="/gerenciamento" color="white" variant="elevated" min-height="44" class="text-primary font-weight-bold">
            <v-icon icon="mdi-car-wrench" start></v-icon>
            Gerenciar Veículos
          </v-btn>
          <v-btn to="/consulta" color="white" variant="outlined" min-height="44">
            <v-icon icon="mdi-car-search" start></v-icon>
            Consultar
          </v-btn>
        </div>
      </div>
    </v-card>

    <v-row class="mb-6">
      <v-col cols="12" sm="4">
        <v-card elevation="1" class="pa-4 border">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-grey-darken-1">TOTAL DE VEÍCULOS</div>
              <div class="text-h4 font-weight-bold text-primary">{{ totalVeiculos }}</div>
            </div>
            <v-avatar color="blue-lighten-5" size="48">
              <v-icon icon="mdi-car-multiple" color="primary" size="28"></v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card elevation="1" class="pa-4 border">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-grey-darken-1">SERVIÇOS CONCLUÍDOS</div>
              <div class="text-h4 font-weight-bold text-success">{{ concluidos }}</div>
            </div>
            <v-avatar color="green-lighten-5" size="48">
              <v-icon icon="mdi-check-circle" color="success" size="28"></v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>

      <v-col cols="12" sm="4">
        <v-card elevation="1" class="pa-4 border">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-grey-darken-1">EM MANUTENÇÃO</div>
              <div class="text-h4 font-weight-bold text-warning">{{ emManutencao }}</div>
            </div>
            <v-avatar color="orange-lighten-5" size="48">
              <v-icon icon="mdi-wrench-clock" color="warning" size="28"></v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="6">
        <v-card class="h-100 pa-4" elevation="1" hover to="/gerenciamento">
          <v-card-item>
            <template v-slot:prepend>
              <v-avatar color="blue-lighten-5" size="44" class="mr-2">
                <v-icon icon="mdi-car-cog" color="primary" size="28"></v-icon>
              </v-avatar>
            </template>
            <v-card-title class="text-h6">Gerenciamento de Veículos</v-card-title>
            <v-card-subtitle>Cadastro, edição, exclusão e listagem em tabela</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            Cadastro e edição de ordens de serviço, controle de manutenções e busca rápida de endereço por CEP.
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" variant="text" min-height="44" append-icon="mdi-arrow-right">Acessar Gerenciamento</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="6">
        <v-card class="h-100 pa-4" elevation="1" hover to="/consulta">
          <v-card-item>
            <template v-slot:prepend>
              <v-avatar color="blue-lighten-5" size="44" class="mr-2">
                <v-icon icon="mdi-card-search-outline" color="primary" size="28"></v-icon>
              </v-avatar>
            </template>
            <v-card-title class="text-h6">Consulta de Ordens de Serviço</v-card-title>
            <v-card-subtitle>Busca rápida e filtros combinados</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            Visualização detalhada dos veículos com busca textual e filtros combinados por serviço, valor ou data.
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" variant="text" min-height="44" append-icon="mdi-arrow-right">Acessar Consulta</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mt-6 pa-4 bg-grey-lighten-4" elevation="0" border>
      <div class="text-caption text-grey-darken-2">
        <strong>FACET-SNP-310 – Frameworks Modernos para Desenvolvimento de Sistemas (2026.2)</strong><br />
        UNEMAT · Prof. Ivan Luiz Pedroso Pires · Aluno: Felipe Alves da Silva
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { obterVeiculos } from '@/services/storage'

const veiculos = ref([])

onMounted(() => {
  veiculos.value = obterVeiculos()
})

const totalVeiculos = computed(() => veiculos.value.length)
const concluidos = computed(() => veiculos.value.filter(v => v.concluido).length)
const emManutencao = computed(() => veiculos.value.filter(v => !v.concluido).length)
</script>

