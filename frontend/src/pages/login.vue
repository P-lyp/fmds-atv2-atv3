<template>
  <v-container class="fill-height d-flex align-center justify-center py-8">
    <v-card class="w-100" max-width="460" elevation="3" rounded="lg" border>
      <v-sheet color="primary" class="pa-6 text-center text-white">
        <v-avatar color="white" size="52" class="mb-3">
          <v-icon icon="mdi-car-wrench" color="primary" size="30"></v-icon>
        </v-avatar>
        <h1 class="text-h5 font-weight-bold mb-1">Oficina CarFix</h1>
        <p class="text-body-2 text-blue-lighten-4 mb-0">
          Gestão de Ordens de Serviço e Frota
        </p>
      </v-sheet>

      <v-tabs v-model="abaAtiva" color="primary" grow>
        <v-tab value="login" min-height="48">Entrar</v-tab>
        <v-tab value="cadastro" min-height="48">Criar Conta</v-tab>
      </v-tabs>

      <v-divider></v-divider>

      <v-card-text class="pa-6">
        <v-alert
          v-if="sessaoExpirada"
          type="warning"
          variant="tonal"
          class="mb-4"
          icon="mdi-clock-alert-outline"
          closable
          @click:close="sessaoExpirada = false"
        >
          Sua sessão expirou ou o token é inválido. Faça login novamente.
        </v-alert>

        <v-alert
          v-if="mensagemSucesso"
          type="success"
          variant="tonal"
          class="mb-4"
          icon="mdi-check-circle-outline"
          closable
          @click:close="mensagemSucesso = ''"
        >
          {{ mensagemSucesso }}
        </v-alert>

        <v-alert
          v-if="authStore.erro"
          type="error"
          variant="tonal"
          class="mb-4"
          icon="mdi-alert-circle-outline"
          closable
          @click:close="authStore.erro = null"
        >
          {{ authStore.erro }}
        </v-alert>

        <form v-if="abaAtiva === 'login'" @submit.prevent="enviarLogin">
          <v-text-field
            v-model="emailLogin"
            :error-messages="emailLoginError"
            label="E-mail"
            type="email"
            placeholder="admin@carfix.com"
            prepend-inner-icon="mdi-email-outline"
            variant="outlined"
            density="comfortable"
            class="mb-2"
            autocomplete="email"
          />

          <v-text-field
            v-model="senhaLogin"
            :error-messages="senhaLoginError"
            :type="mostrarSenhaLogin ? 'text' : 'password'"
            :append-inner-icon="mostrarSenhaLogin ? 'mdi-eye-off' : 'mdi-eye'"
            label="Senha"
            placeholder="Digite sua senha"
            prepend-inner-icon="mdi-lock-outline"
            variant="outlined"
            density="comfortable"
            class="mb-4"
            autocomplete="current-password"
            @click:append-inner="mostrarSenhaLogin = !mostrarSenhaLogin"
          />

          <v-btn
            type="submit"
            color="primary"
            variant="elevated"
            size="large"
            min-height="48"
            block
            :loading="authStore.carregando"
          >
            Entrar no Sistema
          </v-btn>

          <v-sheet class="mt-4 pa-3 rounded bg-grey-lighten-4 text-caption text-grey-darken-2" border>
            <strong>Usuário de teste:</strong> admin@carfix.com · <strong>Senha:</strong> 123456
          </v-sheet>
        </form>

        <form v-else @submit.prevent="enviarCadastro">
          <v-text-field
            v-model="nomeCadastro"
            :error-messages="nomeCadastroError"
            label="Nome completo"
            placeholder="Ex: Felipe Alves"
            prepend-inner-icon="mdi-account-outline"
            variant="outlined"
            density="comfortable"
            class="mb-2"
            autocomplete="name"
          />

          <v-text-field
            v-model="emailCadastro"
            :error-messages="emailCadastroError"
            label="E-mail"
            type="email"
            placeholder="seu@email.com"
            prepend-inner-icon="mdi-email-outline"
            variant="outlined"
            density="comfortable"
            class="mb-2"
            autocomplete="email"
          />

          <v-text-field
            v-model="senhaCadastro"
            :error-messages="senhaCadastroError"
            :type="mostrarSenhaCadastro ? 'text' : 'password'"
            :append-inner-icon="mostrarSenhaCadastro ? 'mdi-eye-off' : 'mdi-eye'"
            label="Senha (mínimo 6 caracteres)"
            placeholder="Crie uma senha"
            prepend-inner-icon="mdi-lock-outline"
            variant="outlined"
            density="comfortable"
            class="mb-4"
            autocomplete="new-password"
            @click:append-inner="mostrarSenhaCadastro = !mostrarSenhaCadastro"
          />

          <v-btn
            type="submit"
            color="primary"
            variant="elevated"
            size="large"
            min-height="48"
            block
            :loading="authStore.carregando"
          >
            Cadastrar Usuário
          </v-btn>
        </form>
      </v-card-text>
    </v-card>
  </v-container>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useField, useForm } from 'vee-validate'
import { useAuthStore } from '@/stores/auth'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const abaAtiva = ref('login')
const mostrarSenhaLogin = ref(false)
const mostrarSenhaCadastro = ref(false)
const mensagemSucesso = ref('')
const sessaoExpirada = ref(route.query.expirado === '1')

watch(abaAtiva, () => {
  authStore.erro = null
})

const { handleSubmit: handleLoginSubmit } = useForm({
  validationSchema: {
    emailLogin(value) {
      if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Informe um e-mail válido.'
      }
      return true
    },
    senhaLogin(value) {
      if (!value || value.length < 3) {
        return 'Informe sua senha.'
      }
      return true
    },
  },
})

const { value: emailLogin, errorMessage: emailLoginError } = useField('emailLogin')
const { value: senhaLogin, errorMessage: senhaLoginError } = useField('senhaLogin')

const enviarLogin = handleLoginSubmit(async (values) => {
  mensagemSucesso.value = ''
  const ok = await authStore.login(values.emailLogin.trim(), values.senhaLogin)
  if (ok) {
    const destino = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : '/'
    await router.push(destino)
  }
})

const { handleSubmit: handleCadastroSubmit, resetForm: resetCadastro } = useForm({
  validationSchema: {
    nomeCadastro(value) {
      if (!value || value.trim().length < 2) {
        return 'O nome deve ter pelo menos 2 caracteres.'
      }
      return true
    },
    emailCadastro(value) {
      if (!value || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Informe um e-mail válido.'
      }
      return true
    },
    senhaCadastro(value) {
      if (!value || value.length < 6) {
        return 'A senha deve ter pelo menos 6 caracteres.'
      }
      return true
    },
  },
})

const { value: nomeCadastro, errorMessage: nomeCadastroError } = useField('nomeCadastro')
const { value: emailCadastro, errorMessage: emailCadastroError } = useField('emailCadastro')
const { value: senhaCadastro, errorMessage: senhaCadastroError } = useField('senhaCadastro')

const enviarCadastro = handleCadastroSubmit(async (values) => {
  const ok = await authStore.registrar(
    values.nomeCadastro.trim(),
    values.emailCadastro.trim(),
    values.senhaCadastro
  )
  if (ok) {
    mensagemSucesso.value = 'Conta criada com sucesso! Faça login para continuar.'
    emailLogin.value = values.emailCadastro.trim()
    resetCadastro()
    abaAtiva.value = 'login'
  }
})
</script>
