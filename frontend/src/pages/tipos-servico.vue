<template>
  <div>
    <v-sheet class="d-flex flex-column flex-sm-row justify-space-between align-sm-center mb-4 ga-3" color="transparent">
      <div>
        <h1 class="text-h5 font-weight-bold d-flex align-center ga-2 text-primary">
          <v-icon icon="mdi-wrench-cog"></v-icon>
          Tipos de Serviço
        </h1>
        <p class="text-body-2 text-grey-darken-1 mb-0">
          Gerencie as categorias de serviços utilizadas nas ordens de serviço da oficina.
        </p>
      </div>

      <v-btn
        color="primary"
        prepend-icon="mdi-plus"
        variant="elevated"
        min-height="44"
        @click="abrirCadastro"
      >
        Novo Tipo de Serviço
      </v-btn>
    </v-sheet>

    <v-card class="pa-4 mb-4" elevation="1">
      <v-row dense align="center">
        <v-col cols="12" sm="8" md="6">
          <v-text-field
            v-model="filtroNome"
            label="Buscar por nome do serviço"
            prepend-inner-icon="mdi-magnify"
            placeholder="Ex: Revisão, Freios..."
            variant="outlined"
            density="comfortable"
            clearable
            hide-details
            @update:model-value="agendarBusca"
          />
        </v-col>
        <v-col cols="12" sm="4" md="6" class="d-flex justify-end">
          <v-btn
            variant="outlined"
            color="secondary"
            prepend-icon="mdi-refresh"
            min-height="44"
            :loading="carregando"
            @click="carregarDados"
          >
            Atualizar
          </v-btn>
        </v-col>
      </v-row>
    </v-card>

    <v-card elevation="1">
      <v-data-table
        :headers="headers"
        :items="tipos"
        :loading="carregando"
        :items-per-page="10"
        hover
        loading-text="Carregando tipos de serviço..."
        no-data-text="Nenhum tipo de serviço encontrado."
      >
        <template v-slot:item.nome="{ item }">
          <span class="font-weight-bold">{{ item.nome }}</span>
        </template>

        <template v-slot:item.descricao="{ item }">
          <span class="text-body-2 text-grey-darken-2">{{ item.descricao || '-' }}</span>
        </template>

        <template v-slot:item.valorBase="{ item }">
          <span class="font-weight-medium text-success">{{ formatarMoeda(item.valorBase) }}</span>
        </template>

        <template v-slot:item.ativo="{ item }">
          <v-chip
            size="small"
            :color="item.ativo ? 'success' : 'grey'"
            variant="tonal"
            class="font-weight-medium"
          >
            {{ item.ativo ? 'Ativo' : 'Inativo' }}
          </v-chip>
        </template>

        <template v-slot:item.acoes="{ item }">
          <div class="d-flex ga-1 justify-end">
            <v-tooltip text="Editar" location="top">
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-pencil"
                  variant="text"
                  color="primary"
                  min-width="44"
                  min-height="44"
                  @click="abrirEdicao(item)"
                ></v-btn>
              </template>
            </v-tooltip>

            <v-tooltip text="Excluir" location="top">
              <template v-slot:activator="{ props }">
                <v-btn
                  v-bind="props"
                  icon="mdi-delete"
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
      </v-data-table>
    </v-card>

    <FormTipoServicoDialog
      v-model="modalFormAberto"
      :tipo-para-editar="tipoSelecionado"
      :salvando="salvando"
      @salvar="salvarTipo"
      @cancelar="fecharForm"
    />

    <ConfirmDialog
      v-model="modalConfirmAberto"
      title="Excluir Tipo de Serviço"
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
  atualizarTipoServico,
  cadastrarTipoServico,
  extrairMensagemErro,
  listarTiposServico,
  removerTipoServico,
} from '@/services/api'
import FormTipoServicoDialog from '@/components/FormTipoServicoDialog.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const tipos = ref([])
const filtroNome = ref('')
const carregando = ref(false)
const salvando = ref(false)
const modalFormAberto = ref(false)
const modalConfirmAberto = ref(false)
const tipoSelecionado = ref(null)
const tipoParaExcluir = ref(null)
const mensagemConfirmacao = ref('')
let buscaTimeout = null

const snackbar = ref({
  ativo: false,
  texto: '',
  cor: 'success',
  icone: 'mdi-check-circle',
})

const headers = [
  { title: 'Nome', key: 'nome', align: 'start', sortable: true },
  { title: 'Descrição', key: 'descricao', align: 'start', sortable: false },
  { title: 'Valor Base', key: 'valorBase', align: 'end', sortable: true },
  { title: 'Status', key: 'ativo', align: 'center', sortable: true },
  { title: 'Ações', key: 'acoes', align: 'end', sortable: false },
]

function exibirSnackbar(texto, cor = 'success', icone = 'mdi-check-circle') {
  snackbar.value = { ativo: true, texto, cor, icone }
}

async function carregarDados() {
  carregando.value = true
  try {
    tipos.value = await listarTiposServico({ nome: filtroNome.value || '' })
  } catch (error) {
    exibirSnackbar(extrairMensagemErro(error, 'Erro ao carregar tipos de serviço.'), 'error', 'mdi-alert-circle')
  } finally {
    carregando.value = false
  }
}

function agendarBusca() {
  clearTimeout(buscaTimeout)
  buscaTimeout = setTimeout(() => {
    carregarDados()
  }, 300)
}

onMounted(() => {
  carregarDados()
})

function abrirCadastro() {
  tipoSelecionado.value = null
  modalFormAberto.value = true
}

function abrirEdicao(item) {
  tipoSelecionado.value = { ...item }
  modalFormAberto.value = true
}

function fecharForm() {
  modalFormAberto.value = false
  tipoSelecionado.value = null
}

async function salvarTipo(dados) {
  salvando.value = true
  try {
    if (dados.id) {
      await atualizarTipoServico(dados.id, dados)
      exibirSnackbar(`Tipo de serviço "${dados.nome}" atualizado com sucesso!`)
    } else {
      await cadastrarTipoServico(dados)
      exibirSnackbar(`Tipo de serviço "${dados.nome}" cadastrado com sucesso!`)
    }
    fecharForm()
    await carregarDados()
  } catch (error) {
    exibirSnackbar(extrairMensagemErro(error, 'Erro ao salvar tipo de serviço.'), 'error', 'mdi-alert-circle')
  } finally {
    salvando.value = false
  }
}

function confirmarExclusao(item) {
  tipoParaExcluir.value = item
  mensagemConfirmacao.value = `Deseja realmente excluir o tipo de serviço "${item.nome}"?`
  modalConfirmAberto.value = true
}

async function executarExclusao() {
  if (!tipoParaExcluir.value) return
  const item = tipoParaExcluir.value
  try {
    await removerTipoServico(item.id)
    exibirSnackbar(`Tipo de serviço "${item.nome}" excluído com sucesso!`, 'info', 'mdi-delete-empty')
    modalConfirmAberto.value = false
    tipoParaExcluir.value = null
    await carregarDados()
  } catch (error) {
    modalConfirmAberto.value = false
    exibirSnackbar(extrairMensagemErro(error, 'Não foi possível excluir este tipo de serviço.'), 'error', 'mdi-alert-circle')
  }
}

function formatarMoeda(valor) {
  if (valor === undefined || valor === null || isNaN(valor)) return 'R$ 0,00'
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}
</script>
