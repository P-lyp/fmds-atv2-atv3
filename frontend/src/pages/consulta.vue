<template>
  <div>
    <v-sheet class="mb-4" color="transparent">
      <h1 class="text-h5 font-weight-bold d-flex align-center ga-2 text-primary">
        <v-icon icon="mdi-car-search"></v-icon>
        Página de Consulta e Filtros
      </h1>
      <p class="text-body-2 text-grey-darken-1 mb-0">
        Consulte ordens de serviço diretamente na API aplicando múltiplos filtros combinados.
      </p>
    </v-sheet>

    <FiltrosConsulta
      :filtros="filtros"
      :tipos-de-servico="tiposDeServico"
      @update:filtros="atualizarFiltros"
      @limpar="limparFiltros"
    />

    <v-progress-linear
      v-if="carregando"
      indeterminate
      color="primary"
      class="mb-4"
    ></v-progress-linear>

    <v-alert
      v-if="erroApi"
      type="error"
      variant="tonal"
      class="mb-4"
      closable
      @click:close="erroApi = ''"
    >
      {{ erroApi }}
    </v-alert>

    <v-card class="pa-3 mb-4 d-flex flex-wrap align-center justify-space-between ga-2 bg-grey-lighten-5" elevation="0" border>
      <div class="d-flex align-center ga-2">
        <v-chip color="primary" variant="elevated" class="font-weight-bold">
          {{ totalEncontrados }} {{ totalEncontrados === 1 ? 'veículo encontrado' : 'veículos encontrados' }}
        </v-chip>
        <span v-if="filtrosAtivos" class="text-caption text-grey-darken-2">
          (Filtros ativos aplicados na API)
        </span>
      </div>

      <v-btn-toggle v-model="modoVisualizacao" mandatory density="compact" color="primary">
        <v-btn value="cards" prepend-icon="mdi-view-grid-outline" min-height="44">Cards</v-btn>
        <v-btn value="tabela" prepend-icon="mdi-table" min-height="44">Tabela</v-btn>
      </v-btn-toggle>
    </v-card>

    <v-alert
      v-if="!carregando && totalEncontrados === 0"
      type="info"
      variant="tonal"
      class="my-6"
      icon="mdi-information-outline"
      title="Nenhum veículo encontrado"
    >
      Não encontramos registros na API que atendam aos filtros combinados selecionados.
      <div class="mt-3">
        <v-btn size="small" variant="outlined" color="primary" min-height="44" @click="limparFiltros">
          Limpar Filtros
        </v-btn>
      </div>
    </v-alert>

    <v-row v-else-if="modoVisualizacao === 'cards'">
      <v-col
        v-for="veiculo in veiculos"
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
            <v-card-title class="text-subtitle-1 font-weight-bold">
              {{ veiculo.modelo }}
            </v-card-title>
            <v-card-subtitle class="d-flex align-center justify-space-between pt-1">
              <span class="font-weight-bold text-primary">{{ veiculo.placa }}</span>
              <span class="text-caption font-weight-medium">Ano: {{ veiculo.ano }}</span>
            </v-card-subtitle>
          </v-card-item>

          <v-divider></v-divider>

          <v-card-text class="pt-3 flex-grow-1">
            <div class="d-flex flex-column ga-2 text-body-2">
              <div class="d-flex justify-space-between ga-2">
                <span class="text-grey-darken-1">Proprietário:</span>
                <span class="font-weight-medium text-right">{{ veiculo.proprietarioNome }}</span>
              </div>

              <div class="d-flex justify-space-between ga-2">
                <span class="text-grey-darken-1">Serviço:</span>
                <span class="font-weight-medium text-primary">{{ veiculo.tipoServicoNome }}</span>
              </div>

              <div class="d-flex justify-space-between ga-2">
                <span class="text-grey-darken-1">Valor do Serviço:</span>
                <span class="font-weight-bold text-success">{{ formatarMoeda(veiculo.valorServico) }}</span>
              </div>

              <div class="d-flex justify-space-between ga-2">
                <span class="text-grey-darken-1">Quilometragem:</span>
                <span>{{ Number(veiculo.quilometragem || 0).toLocaleString('pt-BR') }} KM</span>
              </div>

              <div class="d-flex justify-space-between ga-2">
                <span class="text-grey-darken-1">Data de Entrada:</span>
                <span>{{ formatarData(veiculo.dataEntrada) }}</span>
              </div>

              <div class="d-flex justify-space-between align-center ga-2">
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
              variant="tonal"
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
        :items="veiculos"
        :loading="carregando"
        :items-per-page="10"
        hover
      >
        <template v-slot:item.placa="{ item }">
          <span class="font-weight-bold text-primary">{{ item.placa }}</span>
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
import { computed, onMounted, ref } from 'vue'
import { extrairMensagemErro, listarTiposServico, listarVeiculos } from '@/services/api'
import FiltrosConsulta from '@/components/FiltrosConsulta.vue'

const veiculos = ref([])
const tiposDeServico = ref([])
const modoVisualizacao = ref('cards')
const carregando = ref(false)
const erroApi = ref('')
let buscaTimeout = null

const filtros = ref({
  busca: '',
  tipoServicoId: null,
  concluido: 'todos',
  valorMin: '',
  valorMax: '',
  dataDe: '',
  dataAte: '',
})

const headersTabela = [
  { title: 'Placa', key: 'placa', align: 'start' },
  { title: 'Modelo', key: 'modelo', align: 'start' },
  { title: 'Proprietário', key: 'proprietarioNome', align: 'start' },
  { title: 'Ano', key: 'ano', align: 'center' },
  { title: 'KM', key: 'quilometragem', align: 'end' },
  { title: 'Serviço', key: 'tipoServicoNome', align: 'start' },
  { title: 'Valor', key: 'valorServico', align: 'end' },
  { title: 'Entrada', key: 'dataEntrada', align: 'center' },
  { title: 'Cidade/UF', key: 'cidade', align: 'start' },
  { title: 'Status', key: 'concluido', align: 'center' },
]

async function carregarVeiculos() {
  carregando.value = true
  erroApi.value = ''
  try {
    veiculos.value = await listarVeiculos(filtros.value)
  } catch (error) {
    erroApi.value = extrairMensagemErro(error, 'Erro ao consultar veículos na API.')
  } finally {
    carregando.value = false
  }
}

async function carregarTipos() {
  try {
    tiposDeServico.value = await listarTiposServico()
  } catch (error) {
    erroApi.value = extrairMensagemErro(error, 'Erro ao carregar tipos de serviço.')
  }
}

function atualizarFiltros(novosFiltros) {
  filtros.value = novosFiltros
  clearTimeout(buscaTimeout)
  buscaTimeout = setTimeout(() => {
    carregarVeiculos()
  }, 250)
}

onMounted(async () => {
  await Promise.all([carregarTipos(), carregarVeiculos()])
})

const filtrosAtivos = computed(() => {
  const f = filtros.value
  return !!(
    (f.busca && f.busca.trim() !== '') ||
    f.tipoServicoId ||
    f.concluido !== 'todos' ||
    f.valorMin !== '' ||
    f.valorMax !== '' ||
    f.dataDe !== '' ||
    f.dataAte !== ''
  )
})

const totalEncontrados = computed(() => veiculos.value.length)

function limparFiltros() {
  filtros.value = {
    busca: '',
    tipoServicoId: null,
    concluido: 'todos',
    valorMin: '',
    valorMax: '',
    dataDe: '',
    dataAte: '',
  }
  carregarVeiculos()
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
