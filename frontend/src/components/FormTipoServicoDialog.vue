<template>
  <v-dialog v-model="dialogVisivel" max-width="540" persistent>
    <v-card>
      <v-card-title class="bg-primary text-white d-flex align-center ga-2">
        <v-icon :icon="isEditing ? 'mdi-pencil' : 'mdi-plus'"></v-icon>
        {{ isEditing ? 'Editar Tipo de Serviço' : 'Novo Tipo de Serviço' }}
      </v-card-title>

      <v-card-text class="pt-4">
        <form @submit.prevent="submeter">
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="nome"
                :error-messages="nomeError"
                label="Nome do Serviço *"
                placeholder="Ex: Alinhamento 3D"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12">
              <v-textarea
                v-model="descricao"
                :error-messages="descricaoError"
                label="Descrição"
                placeholder="Descreva o que está incluso neste serviço..."
                rows="3"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="6">
              <v-text-field
                v-model="valorBase"
                :error-messages="valorBaseError"
                label="Valor Base (R$) *"
                type="number"
                step="0.01"
                prefix="R$"
                placeholder="0.00"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="12" sm="6" class="d-flex align-center">
              <v-switch
                v-model="ativo"
                :label="ativo ? 'Serviço Ativo' : 'Serviço Inativo'"
                color="success"
                inset
                density="compact"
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

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false,
  },
  tipoParaEditar: {
    type: Object,
    default: null,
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

const isEditing = computed(() => !!props.tipoParaEditar?.id)
const ativo = ref(true)

const { handleSubmit, resetForm, setValues } = useForm({
  validationSchema: {
    nome(value) {
      if (value && value.trim().length >= 2) return true
      return 'O nome deve ter pelo menos 2 caracteres.'
    },
    descricao(value) {
      if (!value || value.trim().length <= 255) return true
      return 'A descrição deve ter no máximo 255 caracteres.'
    },
    valorBase(value) {
      if (value !== '' && value !== null && !isNaN(Number(value)) && Number(value) >= 0) return true
      return 'Informe um valor base válido maior ou igual a zero.'
    },
  },
})

const { value: nome, errorMessage: nomeError } = useField('nome')
const { value: descricao, errorMessage: descricaoError } = useField('descricao')
const { value: valorBase, errorMessage: valorBaseError } = useField('valorBase')

function sincronizar() {
  if (props.tipoParaEditar) {
    setValues({
      nome: props.tipoParaEditar.nome || '',
      descricao: props.tipoParaEditar.descricao || '',
      valorBase: props.tipoParaEditar.valorBase ?? 0,
    })
    ativo.value = props.tipoParaEditar.ativo !== false
  } else {
    resetForm({
      values: {
        nome: '',
        descricao: '',
        valorBase: '',
      },
    })
    ativo.value = true
  }
}

watch(
  [() => props.modelValue, () => props.tipoParaEditar],
  ([aberto]) => {
    if (aberto) {
      sincronizar()
    }
  },
  { immediate: true }
)

const submeter = handleSubmit((values) => {
  const dados = {
    nome: values.nome.trim(),
    descricao: (values.descricao || '').trim(),
    valorBase: Number(values.valorBase),
    ativo: ativo.value,
  }

  if (isEditing.value) {
    emit('salvar', { ...dados, id: props.tipoParaEditar.id })
  } else {
    emit('salvar', dados)
  }
})

function cancelar() {
  emit('cancelar')
  emit('update:modelValue', false)
}
</script>
