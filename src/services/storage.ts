export interface Veiculo {
  id: number
  modelo: string
  placa: string
  proprietarioNome: string
  ano: number
  quilometragem: number
  valorServico: number
  dataEntrada: string
  tipoServico: string
  concluido: boolean
  cep: string
  cidade: string
  uf: string
}

const STORAGE_KEY = 'oficina_veiculos_fmds'

const DADOS_INICIAIS: Veiculo[] = [
  {
    id: 1,
    modelo: 'Toyota Corolla 2.0 XEi',
    placa: 'BRA2E19',
    proprietarioNome: 'Marcos Vinicius Souza',
    ano: 2022,
    quilometragem: 38500,
    valorServico: 1250.00,
    dataEntrada: '2026-10-01',
    tipoServico: 'Revisão Geral',
    concluido: true,
    cep: '78550-000',
    cidade: 'Sinop',
    uf: 'MT'
  },
  {
    id: 2,
    modelo: 'Honda Civic Touring 1.5 Turbo',
    placa: 'RNI4H88',
    proprietarioNome: 'Juliana Mendes Rocha',
    ano: 2020,
    quilometragem: 52000,
    valorServico: 2480.00,
    dataEntrada: '2026-10-04',
    tipoServico: 'Freios e Suspensão',
    concluido: false,
    cep: '78550-120',
    cidade: 'Sinop',
    uf: 'MT'
  },
  {
    id: 3,
    modelo: 'Volkswagen Gol 1.0 Flex',
    placa: 'OBM7123',
    proprietarioNome: 'Renato Oliveira Lima',
    ano: 2018,
    quilometragem: 89000,
    valorServico: 350.00,
    dataEntrada: '2026-09-25',
    tipoServico: 'Troca de Óleo',
    concluido: true,
    cep: '78555-000',
    cidade: 'Sinop',
    uf: 'MT'
  },
  {
    id: 4,
    modelo: 'Chevrolet Onix Plus 1.0 Turbo',
    placa: 'RPL9J45',
    proprietarioNome: 'Aline Ferreira Castro',
    ano: 2023,
    quilometragem: 24000,
    valorServico: 890.00,
    dataEntrada: '2026-10-08',
    tipoServico: 'Elétrica',
    concluido: false,
    cep: '78557-200',
    cidade: 'Sinop',
    uf: 'MT'
  },
  {
    id: 5,
    modelo: 'Ford Ranger 3.2 4x4 Diesel',
    placa: 'QBQ3344',
    proprietarioNome: 'Roberto Camargo Neves',
    ano: 2019,
    quilometragem: 115000,
    valorServico: 4200.00,
    dataEntrada: '2026-09-15',
    tipoServico: 'Motor e Câmbio',
    concluido: true,
    cep: '78550-000',
    cidade: 'Sinop',
    uf: 'MT'
  },
  {
    id: 6,
    modelo: 'Hyundai HB20 1.0 Comfort',
    placa: 'RKO8A12',
    proprietarioNome: 'Patricia Guimarães Luz',
    ano: 2021,
    quilometragem: 41200,
    valorServico: 550.00,
    dataEntrada: '2026-10-10',
    tipoServico: 'Troca de Óleo',
    concluido: false,
    cep: '78550-300',
    cidade: 'Sinop',
    uf: 'MT'
  }
]

export function obterVeiculos(): Veiculo[] {
  const salvo = localStorage.getItem(STORAGE_KEY)
  if (!salvo) {
    salvarVeiculos(DADOS_INICIAIS)
    return [...DADOS_INICIAIS]
  }
  try {
    return JSON.parse(salvo) as Veiculo[]
  } catch (e) {
    return []
  }
}

export function salvarVeiculos(veiculos: Veiculo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(veiculos))
}

export function adicionarVeiculo(novo: Omit<Veiculo, 'id'>): Veiculo {
  const lista = obterVeiculos()
  const veiculo: Veiculo = {
    ...novo,
    id: Date.now()
  }
  lista.push(veiculo)
  salvarVeiculos(lista)
  return veiculo
}

export function atualizarVeiculo(veiculoAtualizado: Veiculo): boolean {
  const lista = obterVeiculos()
  const index = lista.findIndex(v => v.id === veiculoAtualizado.id)
  if (index !== -1) {
    lista[index] = { ...veiculoAtualizado }
    salvarVeiculos(lista)
    return true
  }
  return false
}

export function removerVeiculo(id: number): boolean {
  const lista = obterVeiculos()
  const novaLista = lista.filter(v => v.id !== id)
  if (novaLista.length !== lista.length) {
    salvarVeiculos(novaLista)
    return true
  }
  return false
}

