<template>
  <v-card class="pa-4 mb-4" elevation="1">
    <v-card-title class="px-0 pt-0 text-h6 d-flex align-center ga-2 text-primary">
      <v-icon icon="mdi-filter-variant"></v-icon>
      Filtros de Consulta (API)
    </v-card-title>

    <v-row dense>
      <v-col cols="12" md="6">
        <v-text-field
          :model-value="filtros.busca"
          @update:model-value="atualizar('busca', $event)"
          label="Busca Geral (Modelo, Placa, Proprietário ou Cidade)"
          prepend-inner-icon="mdi-magnify"
          placeholder="Digite para buscar..."
          variant="outlined"
          density="comfortable"
          clearable
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-select
          :model-value="filtros.tipoServicoId"
          @update:model-value="atualizar('tipoServicoId', $event)"
          :items="tiposDeServico"
          item-title="nome"
          item-value="id"
          label="Tipo de Serviço"
          prepend-inner-icon="mdi-wrench"
          variant="outlined"
          density="comfortable"
          clearable
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-select
          :model-value="filtros.concluido"
          @update:model-value="atualizar('concluido', $event)"
          :items="opcoesStatus"
          item-title="titulo"
          item-value="valor"
          label="Status do Serviço"
          prepend-inner-icon="mdi-progress-check"
          variant="outlined"
          density="comfortable"
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-text-field
          :model-value="filtros.valorMin"
          @update:model-value="atualizar('valorMin', $event)"
          label="Valor Mínimo (R$)"
          type="number"
          prefix="R$"
          placeholder="0.00"
          variant="outlined"
          density="comfortable"
          clearable
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-text-field
          :model-value="filtros.valorMax"
          @update:model-value="atualizar('valorMax', $event)"
          label="Valor Máximo (R$)"
          type="number"
          prefix="R$"
          placeholder="5000.00"
          variant="outlined"
          density="comfortable"
          clearable
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-text-field
          :model-value="filtros.dataDe"
          @update:model-value="atualizar('dataDe', $event)"
          label="Data Entrada (De)"
          type="date"
          variant="outlined"
          density="comfortable"
          clearable
        />
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-text-field
          :model-value="filtros.dataAte"
          @update:model-value="atualizar('dataAte', $event)"
          label="Data Entrada (Até)"
          type="date"
          variant="outlined"
          density="comfortable"
          clearable
        />
      </v-col>
    </v-row>

    <div class="d-flex justify-end pt-2">
      <v-btn
        prepend-icon="mdi-filter-remove-outline"
        variant="outlined"
        color="secondary"
        min-height="44"
        @click="$emit('limpar')"
      >
        Limpar Filtros
      </v-btn>
    </div>
  </v-card>
</template>

<script setup>
const props = defineProps({
  filtros: {
    type: Object,
    required: true,
  },
  tiposDeServico: {
    type: Array,
    default: () => [],
  },
})

const emit = defineEmits(['update:filtros', 'limpar'])

function atualizar(campo, valor) {
  emit('update:filtros', {
    ...props.filtros,
    [campo]: campo === 'tipoServicoId' ? (valor ?? null) : (valor ?? ''),
  })
}

const opcoesStatus = [
  { titulo: 'Todos os Status', valor: 'todos' },
  { titulo: 'Apenas Concluídos', valor: 'concluido' },
  { titulo: 'Apenas Em Manutenção', valor: 'manutencao' },
]
</script>
