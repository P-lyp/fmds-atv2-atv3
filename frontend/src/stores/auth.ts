import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import api from '@/services/api'

export interface Usuario {
  id: number
  nome: string
  email: string
}

const TOKEN_KEY = 'carfix_token'
const USER_KEY = 'carfix_usuario'

function tokenExpirado(jwtToken: string | null): boolean {
  if (!jwtToken) return true
  try {
    const partes = jwtToken.split('.')
    if (partes.length !== 3) return true
    const payloadBase64 = partes[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const payload = JSON.parse(atob(payloadBase64))
    if (!payload.exp) return false
    return payload.exp * 1000 <= Date.now()
  } catch {
    return true
  }
}

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(null)
  const usuario = ref<Usuario | null>(null)
  const carregando = ref(false)
  const erro = ref<string | null>(null)
  const inicializado = ref(false)

  const estaAutenticado = computed(() => {
    return !!token.value && !!usuario.value && !tokenExpirado(token.value)
  })

  function inicializar() {
    const tokenSalvo = localStorage.getItem(TOKEN_KEY)
    const usuarioSalvo = localStorage.getItem(USER_KEY)

    if (tokenSalvo && usuarioSalvo && !tokenExpirado(tokenSalvo)) {
      try {
        token.value = tokenSalvo
        usuario.value = JSON.parse(usuarioSalvo) as Usuario
      } catch {
        limparSessao()
      }
    } else {
      limparSessao()
    }

    inicializado.value = true
  }

  function limparSessao() {
    token.value = null
    usuario.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  async function login(email: string, senha: string) {
    carregando.value = true
    erro.value = null
    try {
      const { data } = await api.post('/login', { email, senha })
      token.value = data.token
      usuario.value = data.usuario
      localStorage.setItem(TOKEN_KEY, data.token)
      localStorage.setItem(USER_KEY, JSON.stringify(data.usuario))
      return true
    } catch (e: any) {
      erro.value = e.response?.data?.error || e.response?.data?.message || 'Não foi possível realizar o login.'
      limparSessao()
      return false
    } finally {
      carregando.value = false
    }
  }

  async function registrar(nome: string, email: string, senha: string) {
    carregando.value = true
    erro.value = null
    try {
      await api.post('/registrar', { nome, email, senha })
      return true
    } catch (e: any) {
      erro.value = e.response?.data?.error || 'Não foi possível cadastrar o usuário.'
      return false
    } finally {
      carregando.value = false
    }
  }

  function logout() {
    limparSessao()
    erro.value = null
  }

  return {
    token,
    usuario,
    carregando,
    erro,
    inicializado,
    estaAutenticado,
    inicializar,
    login,
    registrar,
    logout,
  }
})
