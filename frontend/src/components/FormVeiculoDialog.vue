<template>
  <v-dialog v-model="dialogVisivel" max-width="700" persistent>
    <v-card>
      <v-card-title class="bg-primary text-white d-flex align-center ga-2">
        <v-icon :icon="isEditing ? 'mdi-pencil' : 'mdi-plus'"></v-icon>
        {{ isEditing ? 'Editar Veículo / Ordem de Serviço' : 'Cadastrar Novo Veículo' }}
      </v-card-title>

      <v-card-text class="pt-4">
        <form @submit.prevent="submeter">
          <v-row dense>
            <v-col cols="12" sm="8">
              <v-text-field
                label="Modelo do Veículo *"
                v-model="modelo"
                :error-messages="modeloError"
                placeholder="Ex: Honda Civic 2.0"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="4">
              <v-text-field
                label="Placa *"
                v-model="placa"
                :error-messages="placaError"
                placeholder="Ex: BRA2E19"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="8">
              <v-text-field
                label="Nome do Proprietário *"
                v-model="proprietarioNome"
                :error-messages="proprietarioNomeError"
                placeholder="Ex: Carlos Eduardo Silva"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="4">
              <v-text-field
                label="Ano de Fabricação *"
                type="number"
                v-model="ano"
                :error-messages="anoError"
                placeholder="Ex: 2021"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                label="Quilometragem (KM) *"
                type="number"
                v-model="quilometragem"
                :error-messages="quilometragemError"
                placeholder="Ex: 45000"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                label="Valor do Serviço (R$) *"
                type="number"
                step="0.01"
                v-model="valorServico"
                :error-messages="valorServicoError"
                placeholder="Ex: 1250.00"
                prefix="R$"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                label="Data de Entrada *"
                type="date"
                v-model="dataEntrada"
                :error-messages="dataEntradaError"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-select
                label="Tipo de Serviço *"
                v-model="tipoServicoId"
                :error-messages="tipoServicoIdError"
                :items="tiposDeServico"
                item-title="nome"
                item-value="id"
                no-data-text="Nenhum tipo de serviço cadastrado"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="concluido"
                :label="concluido ? 'Status: Serviço Concluído' : 'Status: Em Manutenção'"
                color="success"
                inset
                density="compact"
                class="mt-1 mb-2"
              ></v-switch>
            </v-col>

            <v-col cols="12">
              <v-divider class="my-2"></v-divider>
              <div class="text-caption text-grey-darken-1 mb-2 d-flex align-center ga-1">
                <v-icon icon="mdi-map-marker-outline" size="small"></v-icon>
                <span>Endereço do Proprietário (busca automática via ViaCEP)</span>
              </div>
            </v-col>

            <v-col cols="12" sm="4">
              <v-text-field
                label="CEP"
                v-model="cep"
                :loading="carregandoCep"
                :error-messages="erroCep"
                placeholder="00000-000"
                variant="outlined"
                density="comfortable"
                @blur="buscarCep"
                @keyup.enter="buscarCep"
                append-inner-icon="mdi-magnify"
                @click:append-inner="buscarCep"
              />
            </v-col>

            <v-col cols="12" sm="5">
              <v-text-field
                label="Cidade"
                v-model="cidade"
                :loading="carregandoCep"
                variant="outlined"
                density="comfortable"
                placeholder="Preenchido via CEP"
              />
            </v-col>

            <v-col cols="12" sm="3">
              <v-text-field
                label="UF"
                v-model="uf"
                :loading="carregandoCep"
                variant="outlined"
                density="comfortable"
                placeholder="UF"
              />
            </v-col>
          </v-row>
        </form>
      </v-card-text>

      <v-divider></v-divider>

      <v-card-actions class="bg-grey-lighten-4 pa-3">
        <v-btn variant="plain" min-height="44" :disabled="salvando" @click="cancelar">Cancelar</v-btn>
        <v-spacer></v-spacer>
        <v-btn color="primary" variant="elevated" min-height="44" :loading="salvando" @click="submeter">
          {{ isEditing ? 'Salvar Alterações' : 'Cadastrar' }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useField, useForm } from 'vee-validate'
import axios from 'axios'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  veiculoParaEditar: {
    type: Object,
    default: null,
  },
  tiposDeServico: {
    type: Array,
    default: () => [],
  },
  salvando: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['update:modelValue', 'salvar', 'cancelar'])

const dialogVisivel = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const isEditing = computed(() => !!props.veiculoParaEditar?.id)

const concluido = ref(false)
const cep = ref('')
const cidade = ref('')
const uf = ref('')
const carregandoCep = ref(false)
const erroCep = ref('')

const { handleSubmit, resetForm, setValues } = useForm({
  validationSchema: {
    modelo(value) {
      if (value && value.trim().length >= 2) return true
      return 'O modelo precisa ter pelo menos 2 caracteres.'
    },
    placa(value) {
      if (!value) return 'A placa é obrigatória.'
      const regexPlaca = /^[A-Z]{3}-?[0-9][A-Z0-9][0-9]{2}$/i
      if (regexPlaca.test(value.trim())) return true
      return 'Placa inválida (ex: ABC-1234 ou ABC1D23).'
    },
    proprietarioNome(value) {
      if (value && value.trim().length >= 3) return true
      return 'Nome do proprietário deve ter pelo menos 3 caracteres.'
    },
    ano(value) {
      const n = Number(value)
      const anoMax = new Date().getFullYear() + 1
      if (Number.isInteger(n) && n >= 1950 && n <= anoMax) return true
      return `Ano deve ser entre 1950 e ${anoMax}.`
    },
    quilometragem(value) {
      if (value !== '' && value !== null && !isNaN(Number(value)) && Number(value) >= 0) return true
      return 'Quilometragem deve ser um número positivo.'
    },
    valorServico(value) {
      if (value !== '' && value !== null && !isNaN(Number(value)) && Number(value) >= 0) return true
      return 'Valor do serviço deve ser um valor válido em R$.'
    },
    dataEntrada(value) {
      if (value) return true
      return 'Data de entrada é obrigatória.'
    },
    tipoServicoId(value) {
      if (value) return true
      return 'Selecione o tipo de serviço.'
    },
  },
})

const { value: modelo, errorMessage: modeloError } = useField('modelo')
const { value: placa, errorMessage: placaError } = useField('placa')
const { value: proprietarioNome, errorMessage: proprietarioNomeError } = useField('proprietarioNome')
const { value: ano, errorMessage: anoError } = useField('ano')
const { value: quilometragem, errorMessage: quilometragemError } = useField('quilometragem')
const { value: valorServico, errorMessage: valorServicoError } = useField('valorServico')
const { value: dataEntrada, errorMessage: dataEntradaError } = useField('dataEntrada')
const { value: tipoServicoId, errorMessage: tipoServicoIdError } = useField('tipoServicoId')

async function buscarCep() {
  const cepLimpo = (cep.value || '').replace(/\D/g, '')
  if (cepLimpo.length !== 8) {
    if (cepLimpo.length > 0) {
      erroCep.value = 'CEP deve ter 8 dígitos.'
    }
    return
  }

  carregandoCep.value = true
  erroCep.value = ''

  try {
    const resposta = await axios.get(`https://viacep.com.br/ws/${cepLimpo}/json/`)
    if (resposta.data.erro) {
      erroCep.value = 'CEP não encontrado.'
      cidade.value = ''
      uf.value = ''
    } else {
      cidade.value = resposta.data.localidade || ''
      uf.value = resposta.data.uf || ''
      erroCep.value = ''
    }
  } catch {
    erroCep.value = 'Falha ao buscar CEP. Verifique a conexão.'
  } finally {
    carregandoCep.value = false
  }
}

function sincronizarFormulario() {
  if (props.veiculoParaEditar) {
    setValues({
      modelo: props.veiculoParaEditar.modelo || '',
      placa: props.veiculoParaEditar.placa || '',
      proprietarioNome: props.veiculoParaEditar.proprietarioNome || '',
      ano: props.veiculoParaEditar.ano,
      quilometragem: props.veiculoParaEditar.quilometragem,
      valorServico: props.veiculoParaEditar.valorServico,
      dataEntrada: props.veiculoParaEditar.dataEntrada || '',
      tipoServicoId: props.veiculoParaEditar.tipoServicoId || null,
    })
    concluido.value = !!props.veiculoParaEditar.concluido
    cep.value = props.veiculoParaEditar.cep || ''
    cidade.value = props.veiculoParaEditar.cidade || ''
    uf.value = props.veiculoParaEditar.uf || ''
    erroCep.value = ''
  } else {
    resetForm({
      values: {
        modelo: '',
        placa: '',
        proprietarioNome: '',
        ano: new Date().getFullYear(),
        quilometragem: '',
        valorServico: '',
        dataEntrada: new Date().toISOString().substring(0, 10),
        tipoServicoId: null,
      },
    })
    concluido.value = false
    cep.value = ''
    cidade.value = ''
    uf.value = ''
    erroCep.value = ''
  }
}

watch(
  [() => props.modelValue, () => props.veiculoParaEditar],
  ([aberto]) => {
    if (aberto) {
      sincronizarFormulario()
    }
  },
  { immediate: true }
)

watch(tipoServicoId, (novoId) => {
  if (!isEditing.value && novoId && (valorServico.value === '' || valorServico.value === undefined)) {
    const selecionado = props.tiposDeServico.find((t) => t.id === novoId)
    if (selecionado && selecionado.valorBase > 0) {
      valorServico.value = selecionado.valorBase
    }
  }
})

watch(cep, (novo) => {
  const limpo = (novo || '').replace(/\D/g, '')
  if (limpo.length === 8 && !cidade.value) {
    buscarCep()
  }
})

const submeter = handleSubmit((values) => {
  const dados = {
    modelo: values.modelo.trim(),
    placa: values.placa.trim().toUpperCase(),
    proprietarioNome: values.proprietarioNome.trim(),
    ano: Number(values.ano),
    quilometragem: Number(values.quilometragem),
    valorServico: Number(values.valorServico),
    dataEntrada: values.dataEntrada,
    tipoServicoId: Number(values.tipoServicoId),
    concluido: concluido.value,
    cep: cep.value.trim(),
    cidade: cidade.value.trim(),
    uf: uf.value.trim().toUpperCase(),
  }

  if (isEditing.value) {
    emit('salvar', { ...dados, id: props.veiculoParaEditar.id })
  } else {
    emit('salvar', dados)
  }
})

function cancelar() {
  emit('cancelar')
  emit('update:modelValue', false)
}
</script>
