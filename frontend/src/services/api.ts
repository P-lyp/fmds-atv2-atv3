import axios from 'axios'
import router from '@/router'
import { useAuthStore } from '@/stores/auth'

export interface TipoServico {
  id: number
  nome: string
  descricao: string
  valorBase: number
  ativo: boolean
}

export interface Veiculo {
  id: number
  modelo: string
  placa: string
  proprietarioNome: string
  ano: number
  quilometragem: number
  valorServico: number
  dataEntrada: string
  tipoServicoId: number
  tipoServicoNome?: string
  concluido: boolean
  cep: string
  cidade: string
  uf: string
}

export interface FiltrosVeiculos {
  busca?: string
  tipoServicoId?: number | null
  concluido?: 'todos' | 'concluido' | 'manutencao' | string
  valorMin?: string | number
  valorMax?: string | number
  dataDe?: string
  dataAte?: string
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 15000,
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('carfix_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''

    if ((status === 401 || status === 403) && !url.includes('/login') && !url.includes('/registrar')) {
      const authStore = useAuthStore()
      authStore.logout()
      if (router.currentRoute.value.path !== '/login') {
        router.push({ path: '/login', query: { expirado: '1' } })
      }
    }

    return Promise.reject(error)
  }
)

export function extrairMensagemErro(error: any, padrao = 'Erro ao comunicar com o servidor.'): string {
  return error?.response?.data?.error || error?.response?.data?.message || padrao
}

export async function listarTiposServico(filtros?: { nome?: string; ativo?: boolean | null }): Promise<TipoServico[]> {
  const params: Record<string, string> = {}
  if (filtros?.nome && filtros.nome.trim() !== '') {
    params.nome = filtros.nome.trim()
  }
  if (filtros?.ativo === true) {
    params.ativo = 'true'
  } else if (filtros?.ativo === false) {
    params.ativo = 'false'
  }
  const { data } = await api.get<TipoServico[]>('/tipos-servico', { params })
  return data
}

export async function cadastrarTipoServico(payload: Omit<TipoServico, 'id'>): Promise<TipoServico> {
  const { data } = await api.post<TipoServico>('/tipos-servico', payload)
  return data
}

export async function atualizarTipoServico(id: number, payload: Omit<TipoServico, 'id'>): Promise<TipoServico> {
  const { data } = await api.put<TipoServico>(`/tipos-servico/${id}`, payload)
  return data
}

export async function removerTipoServico(id: number): Promise<void> {
  await api.delete(`/tipos-servico/${id}`)
}

export async function listarVeiculos(filtros?: FiltrosVeiculos): Promise<Veiculo[]> {
  const params: Record<string, string | number> = {}

  if (filtros?.busca && filtros.busca.trim() !== '') {
    params.busca = filtros.busca.trim()
  }
  if (filtros?.tipoServicoId) {
    params.tipoServicoId = filtros.tipoServicoId
  }
  if (filtros?.concluido === 'concluido') {
    params.concluido = 'true'
  } else if (filtros?.concluido === 'manutencao') {
    params.concluido = 'false'
  }
  if (filtros?.valorMin !== undefined && filtros.valorMin !== '' && filtros.valorMin !== null) {
    params.valorMin = Number(filtros.valorMin)
  }
  if (filtros?.valorMax !== undefined && filtros.valorMax !== '' && filtros.valorMax !== null) {
    params.valorMax = Number(filtros.valorMax)
  }
  if (filtros?.dataDe) {
    params.dataDe = filtros.dataDe
  }
  if (filtros?.dataAte) {
    params.dataAte = filtros.dataAte
  }

  const { data } = await api.get<Veiculo[]>('/veiculos', { params })
  return data
}

export async function cadastrarVeiculo(payload: Omit<Veiculo, 'id' | 'tipoServicoNome'>): Promise<Veiculo> {
  const { data } = await api.post<Veiculo>('/veiculos', payload)
  return data
}

export async function atualizarVeiculo(id: number, payload: Omit<Veiculo, 'id' | 'tipoServicoNome'>): Promise<Veiculo> {
  const { data } = await api.put<Veiculo>(`/veiculos/${id}`, payload)
  return data
}

export async function removerVeiculo(id: number): Promise<void> {
  await api.delete(`/veiculos/${id}`)
}

export default api
