<template>
  <div>
    <v-card class="pa-6 mb-6" color="primary" theme="dark" rounded="lg" elevation="2">
      <div class="d-flex flex-column flex-md-row justify-space-between align-md-center ga-4">
        <div>
          <div class="text-overline text-blue-lighten-3 mb-1">
            Bem-vindo, {{ authStore.usuario?.nome }}
          </div>
          <h1 class="text-h4 font-weight-bold mb-2">Sistema de Gestão de Oficina Mecânica</h1>
          <p class="text-subtitle-1 mb-0 text-grey-lighten-2">
            Controle de ordens de serviço, tipos de serviço e consulta integrada à API Express + MySQL.
          </p>
        </div>
        <div class="d-flex flex-wrap ga-2">
          <v-btn to="/gerenciamento" color="white" variant="elevated" min-height="44" class="text-primary font-weight-bold">
            <v-icon icon="mdi-car-wrench" start></v-icon>
            Gerenciar Veículos
          </v-btn>
          <v-btn to="/tipos-servico" color="white" variant="outlined" min-height="44">
            <v-icon icon="mdi-wrench-cog" start></v-icon>
            Tipos de Serviço
          </v-btn>
          <v-btn to="/consulta" color="white" variant="outlined" min-height="44">
            <v-icon icon="mdi-car-search" start></v-icon>
            Consultar
          </v-btn>
        </div>
      </div>
    </v-card>

    <v-progress-linear v-if="carregando" indeterminate color="primary" class="mb-4"></v-progress-linear>

    <v-alert v-if="erro" type="error" variant="tonal" class="mb-4">
      {{ erro }}
    </v-alert>

    <v-row class="mb-6">
      <v-col cols="12" sm="6" md="3">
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

      <v-col cols="12" sm="6" md="3">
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

      <v-col cols="12" sm="6" md="3">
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

      <v-col cols="12" sm="6" md="3">
        <v-card elevation="1" class="pa-4 border">
          <div class="d-flex align-center justify-space-between">
            <div>
              <div class="text-caption text-grey-darken-1">TIPOS DE SERVIÇO</div>
              <div class="text-h4 font-weight-bold text-secondary">{{ totalTipos }}</div>
            </div>
            <v-avatar color="blue-grey-lighten-5" size="48">
              <v-icon icon="mdi-wrench-cog" color="secondary" size="28"></v-icon>
            </v-avatar>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" md="4">
        <v-card class="h-100 pa-4" elevation="1" hover to="/gerenciamento">
          <v-card-item>
            <template v-slot:prepend>
              <v-avatar color="blue-lighten-5" size="44" class="mr-2">
                <v-icon icon="mdi-car-cog" color="primary" size="28"></v-icon>
              </v-avatar>
            </template>
            <v-card-title class="text-h6">Veículos e Ordens</v-card-title>
            <v-card-subtitle>CRUD completo com filtros</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            Cadastro e edição de ordens de serviço com seleção de tipo de serviço e busca de endereço por CEP (ViaCEP).
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" variant="text" min-height="44" append-icon="mdi-arrow-right">Acessar Veículos</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="h-100 pa-4" elevation="1" hover to="/tipos-servico">
          <v-card-item>
            <template v-slot:prepend>
              <v-avatar color="blue-lighten-5" size="44" class="mr-2">
                <v-icon icon="mdi-wrench-cog" color="primary" size="28"></v-icon>
              </v-avatar>
            </template>
            <v-card-title class="text-h6">Tipos de Serviço</v-card-title>
            <v-card-subtitle>Categorias e valores base</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            Gerenciamento dos tipos de serviço disponíveis na oficina, vinculados aos veículos cadastrados.
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" variant="text" min-height="44" append-icon="mdi-arrow-right">Acessar Serviços</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="h-100 pa-4" elevation="1" hover to="/consulta">
          <v-card-item>
            <template v-slot:prepend>
              <v-avatar color="blue-lighten-5" size="44" class="mr-2">
                <v-icon icon="mdi-card-search-outline" color="primary" size="28"></v-icon>
              </v-avatar>
            </template>
            <v-card-title class="text-h6">Consulta Avançada</v-card-title>
            <v-card-subtitle>Filtros combinados na API</v-card-subtitle>
          </v-card-item>
          <v-card-text>
            Visualização detalhada dos veículos em cards ou tabela com múltiplos filtros enviados ao servidor.
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" variant="text" min-height="44" append-icon="mdi-arrow-right">Acessar Consulta</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-card class="mt-6 pa-4 bg-grey-lighten-5" elevation="0" border>
      <div class="text-caption text-grey-darken-2">
        <strong>FACET-SNP-310 – Frameworks Modernos para Desenvolvimento de Sistemas (2026.2)</strong><br />
        UNEMAT · Prof. Ivan Luiz Pedroso Pires · Aluno: Felipe Alves da Silva
      </div>
    </v-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { extrairMensagemErro, listarTiposServico, listarVeiculos } from '@/services/api'

const authStore = useAuthStore()
const veiculos = ref([])
const tiposServico = ref([])
const carregando = ref(false)
const erro = ref('')

onMounted(async () => {
  carregando.value = true
  try {
    const [listaVeiculos, listaTipos] = await Promise.all([
      listarVeiculos(),
      listarTiposServico(),
    ])
    veiculos.value = listaVeiculos
    tiposServico.value = listaTipos
  } catch (e) {
    erro.value = extrairMensagemErro(e, 'Não foi possível carregar os indicadores.')
  } finally {
    carregando.value = false
  }
})

const totalVeiculos = computed(() => veiculos.value.length)
const concluidos = computed(() => veiculos.value.filter((v) => v.concluido).length)
const emManutencao = computed(() => veiculos.value.filter((v) => !v.concluido).length)
const totalTipos = computed(() => tiposServico.value.length)
</script>
