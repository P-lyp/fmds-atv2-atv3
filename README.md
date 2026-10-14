# Oficina CarFix

Avaliação 2 – FACET-SNP-310 – Frameworks Modernos para Desenvolvimento de Sistemas (2026.2)  
Prof. Ivan Luiz Pedroso Pires – UNEMAT

## Integrantes
- Felipe Alves da Silva

## Tema
Sistema para gestão e controle de ordens de serviço de uma oficina mecânica.  
A entidade principal cadastrada representa o veículo em manutenção, contendo os seguintes dados:
- Identificador: `id` (gerado automaticamente no cadastro)
- Dados do veículo e cliente: `modelo`, `placa`, `proprietarioNome`, `ano`, `quilometragem`
- Informações do serviço: `valorServico`, `dataEntrada`, `tipoServico` (seleção de categorias) e status `concluido` (booleano)
- Endereço: `cep`, `cidade` e `uf`

## Funcionalidades
- **CRUD de Veículos (`/gerenciamento`):**
  - Listagem completa em tabela `v-data-table` com ações de edição e exclusão por linha
  - Modal de cadastro e edição com validação de dados via `vee-validate`
  - Diálogo de confirmação prévia antes da exclusão
  - Notificações de feedback visual com `v-snackbar`
  - Persistência e sincronização dos dados no `localStorage` através de `src/services/storage.ts`
- **Página de Consulta (`/consulta`):**
  - Exibição de todos os registros e atributos com alternador entre cards e tabela
  - Busca textual geral em modelo, placa, proprietário e cidade
  - Filtros combinados por serviço, status de conclusão, faixa de valor e período de entrada
  - Botão para limpar filtros e contador de resultados em tempo real
  - Mensagem orientativa quando nenhum registro corresponde aos filtros
- **API Consumida:**
  - Consulta ao ViaCEP usando Axios para preenchimento automático de endereço por CEP
- **Navegação:**
  - Menu lateral responsivo e barra superior conectando Página Inicial, Gerenciamento e Consulta

## Como executar
1. Instale as dependências:
```bash
npm install
```

2. Execute o servidor de desenvolvimento:
```bash
npm run dev
```

3. Acesse a aplicação no navegador em `http://localhost:3000`.

