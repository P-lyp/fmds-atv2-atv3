<template>
  <div>
    <v-sheet class="mb-4" color="transparent">
      <h1 class="text-h5 font-weight-bold d-flex align-center ga-2 text-primary">
        <v-icon icon="mdi-car-search"></v-icon>
        Página de Consulta e Filtros
      </h1>
      <p class="text-body-2 text-grey-darken-1 mb-0">
        Consulte todas as ordens de serviço e veículos cadastrados aplicando múltiplos filtros combinados.
      </p>
    </v-sheet>

    <FiltrosConsulta
      :filtros="filtros"
      :tipos-de-servico="tiposDeServicoDisponiveis"
      @update:filtros="filtros = $event"
      @limpar="limparFiltros"
    />

    <v-card class="pa-3 mb-4 d-flex flex-wrap align-center justify-space-between ga-2 bg-grey-lighten-4" elevation="0" border>
      <div class="d-flex align-center ga-2">
        <v-chip color="primary" variant="elevated" class="font-weight-bold">
          {{ totalEncontrados }} {{ totalEncontrados === 1 ? 'veículo encontrado' : 'veículos encontrados' }}
        </v-chip>
        <span v-if="filtrosAtivos" class="text-caption text-grey-darken-2">
          (Filtros ativos aplicados)
        </span>
      </div>

      <v-btn-toggle v-model="modoVisualizacao" mandatory density="compact" color="primary">
        <v-btn value="cards" prepend-icon="mdi-view-grid-outline" min-height="44">Cards</v-btn>
        <v-btn value="tabela" prepend-icon="mdi-table" min-height="44">Tabela</v-btn>
      </v-btn-toggle>
    </v-card>

    <v-alert
      v-if="totalEncontrados === 0"
      type="info"
      variant="tonal"
      class="my-6"
      icon="mdi-information-outline"
      title="Nenhum veículo encontrado"
    >
      Não encontramos registros que atendam aos filtros combinados selecionados.
      Tente ajustar a busca geral ou clique em <strong>Limpar Filtros</strong> para exibir todos os veículos.
      <div class="mt-3">
        <v-btn size="small" variant="outlined" color="primary" min-height="44" @click="limparFiltros">
          Limpar Filtros
        </v-btn>
      </div>
    </v-alert>

    <v-row v-else-if="modoVisualizacao === 'cards'">
      <v-col
        v-for="veiculo in veiculosFiltrados"
        :key="veiculo.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-card class="h-100 d-flex flex-column" elevation="2" border>
          <v-card-item class="bg-grey-lighten-5 pb-2">
            <template v-slot:prepend>
              <v-avatar color="primary" size="36">
                <v-icon icon="mdi-car" color="white" size="20"></v-icon>
              </v-avatar>
            </template>
            <v-card-title class="text-subtitle-1 font-weight-bold text-truncate">
              {{ veiculo.modelo }}
            </v-card-title>
            <v-card-subtitle class="d-flex align-center justify-space-between pt-1">
              <v-chip size="x-small" variant="outlined" color="primary" class="font-weight-bold">
                {{ veiculo.placa }}
              </v-chip>
              <span class="text-caption font-weight-medium">Ano: {{ veiculo.ano }}</span>
            </v-card-subtitle>
          </v-card-item>

          <v-divider></v-divider>

          <v-card-text class="pt-3 flex-grow-1">
            <div class="d-flex flex-column ga-2 text-body-2">
              <div class="d-flex justify-space-between">
                <span class="text-grey-darken-1">Proprietário:</span>
                <span class="font-weight-medium text-truncate ml-2">{{ veiculo.proprietarioNome }}</span>
              </div>

              <div class="d-flex justify-space-between">
                <span class="text-grey-darken-1">Serviço:</span>
                <v-chip size="x-small" color="blue-darken-3" variant="flat" class="text-white">
                  {{ veiculo.tipoServico }}
                </v-chip>
              </div>

              <div class="d-flex justify-space-between">
                <span class="text-grey-darken-1">Valor do Serviço:</span>
                <span class="font-weight-bold text-success">{{ formatarMoeda(veiculo.valorServico) }}</span>
              </div>

              <div class="d-flex justify-space-between">
                <span class="text-grey-darken-1">Quilometragem:</span>
                <span>{{ Number(veiculo.quilometragem || 0).toLocaleString('pt-BR') }} KM</span>
              </div>

              <div class="d-flex justify-space-between">
                <span class="text-grey-darken-1">Data de Entrada:</span>
                <span>{{ formatarData(veiculo.dataEntrada) }}</span>
              </div>

              <div class="d-flex justify-space-between align-center">
                <span class="text-grey-darken-1">Localização:</span>
                <span v-if="veiculo.cidade">
                  {{ veiculo.cidade }}/{{ veiculo.uf }} <small class="text-grey">({{ veiculo.cep }})</small>
                </span>
                <span v-else class="text-grey-lighten-1">Não informado</span>
              </div>
            </div>
          </v-card-text>

          <v-divider></v-divider>

          <v-card-actions class="bg-grey-lighten-5 px-3 py-2 justify-space-between align-center">
            <span class="text-caption text-grey-darken-1">Status:</span>
            <v-chip
              size="small"
              :color="veiculo.concluido ? 'success' : 'warning'"
              variant="elevated"
              class="font-weight-medium"
            >
              <v-icon start :icon="veiculo.concluido ? 'mdi-check-circle' : 'mdi-wrench'"></v-icon>
              {{ veiculo.concluido ? 'Concluído' : 'Em Manutenção' }}
            </v-chip>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>

    <v-card v-else elevation="1">
      <v-data-table
        :headers="headersTabela"
        :items="veiculosFiltrados"
        :items-per-page="10"
        hover
      >
        <template v-slot:item.placa="{ item }">
          <v-chip size="small" variant="outlined" color="primary" class="font-weight-bold">
            {{ item.placa }}
          </v-chip>
        </template>

        <template v-slot:item.valorServico="{ item }">
          <span class="font-weight-bold text-success">{{ formatarMoeda(item.valorServico) }}</span>
        </template>

        <template v-slot:item.quilometragem="{ item }">
          <span>{{ Number(item.quilometragem || 0).toLocaleString('pt-BR') }} KM</span>
        </template>

        <template v-slot:item.dataEntrada="{ item }">
          <span>{{ formatarData(item.dataEntrada) }}</span>
        </template>

        <template v-slot:item.concluido="{ item }">
          <v-chip
            size="small"
            :color="item.concluido ? 'success' : 'warning'"
            variant="tonal"
          >
            {{ item.concluido ? 'Concluído' : 'Em Manutenção' }}
          </v-chip>
        </template>

        <template v-slot:item.cidade="{ item }">
          <span v-if="item.cidade">{{ item.cidade }}/{{ item.uf }} <span v-if="item.cep" class="text-caption text-grey">({{ item.cep }})</span></span>
          <span v-else class="text-grey-lighten-1">-</span>
        </template>
      </v-data-table>
    </v-card>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { obterVeiculos } from '@/services/storage'
import FiltrosConsulta from '@/components/FiltrosConsulta.vue'

const veiculos = ref([])
const modoVisualizacao = ref('cards')

const filtros = ref({
  buscaGeral: '',
  tipoServico: null,
  status: 'todos',
  valorMin: '',
  valorMax: '',
  dataDe: '',
  dataAte: ''
})

const tiposDeServicoDisponiveis = [
  'Revisão Geral',
  'Troca de Óleo',
  'Freios e Suspensão',
  'Motor e Câmbio',
  'Elétrica',
  'Alinhamento e Balanceamento'
]

const headersTabela = [
  { title: 'Placa', key: 'placa', align: 'start' },
  { title: 'Modelo', key: 'modelo', align: 'start' },
  { title: 'Proprietário', key: 'proprietarioNome', align: 'start' },
  { title: 'Ano', key: 'ano', align: 'center' },
  { title: 'KM', key: 'quilometragem', align: 'end' },
  { title: 'Serviço', key: 'tipoServico', align: 'start' },
  { title: 'Valor', key: 'valorServico', align: 'end' },
  { title: 'Entrada', key: 'dataEntrada', align: 'center' },
  { title: 'Cidade/UF', key: 'cidade', align: 'start' },
  { title: 'Status', key: 'concluido', align: 'center' }
]

function carregarDados() {
  veiculos.value = obterVeiculos()
}

onMounted(() => {
  carregarDados()
})

const filtrosAtivos = computed(() => {
  const f = filtros.value
  return !!(
    (f.buscaGeral && f.buscaGeral.trim() !== '') ||
    f.tipoServico ||
    f.status !== 'todos' ||
    f.valorMin !== '' ||
    f.valorMax !== '' ||
    f.dataDe !== '' ||
    f.dataAte !== ''
  )
})

const veiculosFiltrados = computed(() => {
  return veiculos.value.filter((item) => {
    const f = filtros.value

    if (f.buscaGeral && f.buscaGeral.trim() !== '') {
      const termo = f.buscaGeral.trim().toLowerCase()
      const matchModelo = (item.modelo || '').toLowerCase().includes(termo)
      const matchPlaca = (item.placa || '').toLowerCase().includes(termo)
      const matchProprietario = (item.proprietarioNome || '').toLowerCase().includes(termo)
      const matchCidade = (item.cidade || '').toLowerCase().includes(termo)

      if (!matchModelo && !matchPlaca && !matchProprietario && !matchCidade) {
        return false
      }
    }

    if (f.tipoServico && item.tipoServico !== f.tipoServico) {
      return false
    }

    if (f.status === 'concluido' && !item.concluido) {
      return false
    }
    if (f.status === 'manutencao' && item.concluido) {
      return false
    }

    if (f.valorMin !== '' && f.valorMin !== null && !isNaN(Number(f.valorMin))) {
      if (item.valorServico < Number(f.valorMin)) {
        return false
      }
    }
    if (f.valorMax !== '' && f.valorMax !== null && !isNaN(Number(f.valorMax))) {
      if (item.valorServico > Number(f.valorMax)) {
        return false
      }
    }

    if (f.dataDe && item.dataEntrada < f.dataDe) {
      return false
    }
    if (f.dataAte && item.dataEntrada > f.dataAte) {
      return false
    }

    return true
  })
})

const totalEncontrados = computed(() => veiculosFiltrados.value.length)

function limparFiltros() {
  filtros.value = {
    buscaGeral: '',
    tipoServico: null,
    status: 'todos',
    valorMin: '',
    valorMax: '',
    dataDe: '',
    dataAte: ''
  }
}

function formatarMoeda(valor) {
  if (valor === undefined || valor === null || isNaN(valor)) return 'R$ 0,00'
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatarData(dataStr) {
  if (!dataStr) return '-'
  const partes = dataStr.split('-')
  if (partes.length === 3) {
    return `${partes[2]}/${partes[1]}/${partes[0]}`
  }
  return dataStr
}
</script>

