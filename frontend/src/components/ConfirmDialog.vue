<template>
  <v-dialog :model-value="modelValue" @update:model-value="$emit('update:modelValue', $event)" max-width="450">
    <v-card>
      <v-card-title class="bg-error text-white d-flex align-center ga-2">
        <v-icon icon="mdi-alert-circle-outline"></v-icon>
        {{ title || 'Confirmar Exclusão' }}
      </v-card-title>
      <v-card-text class="pt-4 text-body-1">
        {{ message || 'Tem certeza de que deseja excluir este registro? Esta ação não poderá ser desfeita.' }}
      </v-card-text>
      <v-divider></v-divider>
      <v-card-actions class="bg-grey-lighten-4">
        <v-spacer></v-spacer>
        <v-btn variant="plain" min-height="44" @click="$emit('cancel')">Cancelar</v-btn>
        <v-btn color="error" variant="elevated" min-height="44" @click="$emit('confirm')">Excluir</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: 'Confirmar Exclusão'
  },
  message: {
    type: String,
    default: ''
  }
})

defineEmits(['update:modelValue', 'confirm', 'cancel'])
</script>
