<template>
  <div>
    <v-sheet class="d-flex flex-column flex-sm-row justify-space-between align-sm-center mb-4 ga-2" color="transparent">
      <div>
        <h1 class="text-h5 font-weight-bold d-flex align-center ga-2 text-primary">
          <v-icon icon="mdi-car-wrench"></v-icon>
          Gerenciamento de Veículos
        </h1>
        <p class="text-body-2 text-grey-darken-1 mb-0">
          Cadastre, edite, exclua e filtre ordens de serviço integradas à API.
        </p>
      </div>

      <v-btn
        id="btn-novo-veiculo"
        color="primary"
        prepend-icon="mdi-plus"
        variant="elevated"
        min-height="44"
        @click="abrirModalCadastro"
      >
        Novo Veículo
      </v-btn>
    </v-sheet>

    <v-card class="pa-4 mb-4" elevation="1">
      <v-row dense align="center">
        <v-col cols="12" md="5">
          <v-text-field
            v-model="filtros.busca"
            label="Buscar por modelo, placa, proprietário ou cidade"
            prepend-inner-icon="mdi-magnify"
            placeholder="Digite para filtrar..."
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
            @update:model-value="agendarBusca"
          />
        </v-col>

        <v-col cols="12" sm="6" md="3">
          <v-select
            v-model="filtros.tipoServicoId"
            :items="tiposServico"
            item-title="nome"
            item-value="id"
            label="Tipo de Serviço"
            prepend-inner-icon="mdi-wrench"
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
            @update:model-value="carregarVeiculos"
          />
        </v-col>

        <v-col cols="12" sm="6" md="2">
          <v-select
            v-model="filtros.concluido"
            :items="opcoesStatus"
            item-title="titulo"
            item-value="valor"
            label="Status"
            variant="outlined"
            density="comfortable"
            hide-details
            @update:model-value="carregarVeiculos"
          />
        </v-col>

        <v-col cols="12" md="2" class="d-flex justify-end">
          <v-btn
            variant="outlined"
            color="secondary"
            prepend-icon="mdi-filter-remove-outline"
            min-height="44"
            block
            @click="limparFiltros"
          >
            Limpar
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <v-card elevation="1">
      <v-data-table
        :headers="headers"
        :items="veiculos"
        :loading="carregando"
        :items-per-page="10"
        hover
        loading-text="Carregando veículos da API..."
        no-data-text="Nenhum veículo encontrado."
      >
        <template v-slot:item.placa="{ item }">
          <span class="font-weight-bold text-primary">{{ item.placa }}</span>
        </template>

        <template v-slot:item.quilometragem="{ item }">
          <span>{{ Number(item.quilometragem || 0).toLocaleString('pt-BR') }} KM</span>
        </template>

        <template v-slot:item.valorServico="{ item }">
          <span class="font-weight-medium">
            {{ formatarMoeda(item.valorServico) }}
          </span>
        </template>

        <template v-slot:item.dataEntrada="{ item }">
          <span>{{ formatarData(item.dataEntrada) }}</span>
        </template>

        <template v-slot:item.concluido="{ item }">
          <v-chip
            size="small"
            :color="item.concluido ? 'success' : 'warning'"
            variant="tonal"
            class="font-weight-medium"
          >
            <v-icon start :icon="item.concluido ? 'mdi-check-circle' : 'mdi-wrench'"></v-icon>
            {{ item.concluido ? 'Concluído' : 'Em Manutenção' }}
          </v-chip>
        </template>

        <template v-slot:item.cidade="{ item }">
          <span v-if="item.cidade">{{ item.cidade }}/{{ item.uf }}</span>
          <span v-else class="text-grey-lighten-1">-</span>
        </template>

        <template v-slot:item.acoes="{ item }">
          <div class="d-flex ga-1 justify-end">
            <v-tooltip text="Editar" location="top">
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-pencil"
                  size="default"
                  variant="text"
                  color="primary"
                  min-width="44"
                  min-height="44"
                  @click="abrirModalEdicao(item)"
                ></v-btn>
              </template>
            </v-tooltip>

            <v-tooltip text="Excluir" location="top">
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-delete"
                  size="default"
                  variant="text"
                  color="error"
                  min-width="44"
                  min-height="44"
                  @click="confirmarExclusao(item)"
                ></v-btn>
              </template>
            </v-tooltip>
          </div>
        </template>

        <template v-slot:no-data>
          <div class="pa-6 text-center">
            <v-icon icon="mdi-car-off" size="48" color="grey-lighten-1" class="mb-2"></v-icon>
            <div class="text-body-1 text-grey-darken-1 mb-3">Nenhum veículo encontrado com os filtros atuais.</div>
            <v-btn color="primary" prepend-icon="mdi-plus" min-height="44" @click="abrirModalCadastro">
              Cadastrar Veículo
            </v-btn>
          </div>
        </template>
      </v-data-table>
    </v-card>

    <FormVeiculoDialog
      v-model="modalFormAberto"
      :veiculo-para-editar="veiculoSelecionado"
      :tipos-de-servico="tiposServico"
      :salvando="salvando"
      @salvar="salvarVeiculo"
      @cancelar="fecharModalForm"
    />

    <ConfirmDialog
      v-model="modalConfirmAberto"
      title="Excluir Veículo"
      :message="mensagemConfirmacao"
      @confirm="executarExclusao"
      @cancel="modalConfirmAberto = false"
    />

    <v-snackbar
      v-model="snackbar.ativo"
      :color="snackbar.cor"
      :timeout="4000"
      location="top right"
    >
      <div class="d-flex align-center ga-2">
        <v-icon :icon="snackbar.icone"></v-icon>
        <span>{{ snackbar.texto }}</span>
      </div>
      <template v-slot:actions>
        <v-btn variant="text" icon="mdi-close" min-width="44" min-height="44" @click="snackbar.ativo = false"></v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import {
  atualizarVeiculo,
  cadastrarVeiculo,
  extrairMensagemErro,
  listarTiposServico,
  listarVeiculos,
  removerVeiculo,
} from '@/services/api'
import FormVeiculoDialog from '@/components/FormVeiculoDialog.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const veiculos = ref([])
const tiposServico = ref([])
const carregando = ref(false)
const salvando = ref(false)
const modalFormAberto = ref(false)
const modalConfirmAberto = ref(false)
const veiculoSelecionado = ref(null)
const veiculoParaExcluir = ref(null)
const mensagemConfirmacao = ref('')
let buscaTimeout = null

const filtros = ref({
  busca: '',
  tipoServicoId: null,
  concluido: 'todos',
})

const opcoesStatus = [
  { titulo: 'Todos', valor: 'todos' },
  { titulo: 'Concluídos', valor: 'concluido' },
  { titulo: 'Em Manutenção', valor: 'manutencao' },
]

const snackbar = ref({
  ativo: false,
  texto: '',
  cor: 'success',
  icone: 'mdi-check-circle',
})

const headers = [
  { title: 'Placa', key: 'placa', align: 'start', sortable: true },
  { title: 'Modelo', key: 'modelo', align: 'start', sortable: true },
  { title: 'Proprietário', key: 'proprietarioNome', align: 'start', sortable: true },
  { title: 'Ano', key: 'ano', align: 'center', sortable: true },
  { title: 'KM', key: 'quilometragem', align: 'end', sortable: true },
  { title: 'Serviço', key: 'tipoServicoNome', align: 'start', sortable: true },
  { title: 'Valor', key: 'valorServico', align: 'end', sortable: true },
  { title: 'Entrada', key: 'dataEntrada', align: 'center', sortable: true },
  { title: 'Cidade/UF', key: 'cidade', align: 'start', sortable: true },
  { title: 'Status', key: 'concluido', align: 'center', sortable: true },
  { title: 'Ações', key: 'acoes', align: 'end', sortable: false },
]

function exibirSnackbar(texto, cor = 'success', icone = 'mdi-check-circle') {
  snackbar.value = { ativo: true, texto, cor, icone }
}

async function carregarTipos() {
  try {
    tiposServico.value = await listarTiposServico()
  } catch (error) {
    exibirSnackbar(extrairMensagemErro(error, 'Erro ao carregar tipos de serviço.'), 'error', 'mdi-alert-circle')
  }
}

async function carregarVeiculos() {
  carregando.value = true
  try {
    veiculos.value = await listarVeiculos(filtros.value)
  } catch (error) {
    exibirSnackbar(extrairMensagemErro(error, 'Erro ao carregar veículos.'), 'error', 'mdi-alert-circle')
  } finally {
    carregando.value = false
  }
}

function agendarBusca() {
  clearTimeout(buscaTimeout)
  buscaTimeout = setTimeout(() => {
    carregarVeiculos()
  }, 300)
}

function limparFiltros() {
  filtros.value = {
    busca: '',
    tipoServicoId: null,
    concluido: 'todos',
  }
  carregarVeiculos()
}

onMounted(async () => {
  await Promise.all([carregarTipos(), carregarVeiculos()])
})

function abrirModalCadastro() {
  veiculoSelecionado.value = null
  modalFormAberto.value = true
}

function abrirModalEdicao(item) {
  veiculoSelecionado.value = { ...item }
  modalFormAberto.value = true
}

function fecharModalForm() {
  modalFormAberto.value = false
  veiculoSelecionado.value = null
}

async function salvarVeiculo(dados) {
  salvando.value = true
  try {
    if (dados.id) {
      await atualizarVeiculo(dados.id, dados)
      exibirSnackbar(`Veículo "${dados.modelo}" atualizado com sucesso!`)
    } else {
      await cadastrarVeiculo(dados)
      exibirSnackbar(`Veículo "${dados.modelo}" cadastrado com sucesso!`)
    }
    fecharModalForm()
    await carregarVeiculos()
  } catch (error) {
    exibirSnackbar(extrairMensagemErro(error, 'Erro ao salvar veículo.'), 'error', 'mdi-alert-circle')
  } finally {
    salvando.value = false
  }
}

function confirmarExclusao(item) {
  veiculoParaExcluir.value = item
  mensagemConfirmacao.value = `Deseja realmente remover o veículo "${item.modelo}" (${item.placa}) do sistema?`
  modalConfirmAberto.value = true
}

async function executarExclusao() {
  if (!veiculoParaExcluir.value) return
  const modeloNome = veiculoParaExcluir.value.modelo
  try {
    await removerVeiculo(veiculoParaExcluir.value.id)
    exibirSnackbar(`Veículo "${modeloNome}" excluído com sucesso!`, 'info', 'mdi-delete-empty')
    veiculoParaExcluir.value = null
    modalConfirmAberto.value = false
    await carregarVeiculos()
  } catch (error) {
    modalConfirmAberto.value = false
    exibirSnackbar(extrairMensagemErro(error, 'Erro ao excluir veículo.'), 'error', 'mdi-alert-circle')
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
