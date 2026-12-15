# Oficina CarFix – Sistema de Gestão de Ordens de Serviço
FACET-SNP-310 – Trabalho Final (2026.2)

## Integrantes
- Felipe Alves da Silva – @P-lyp

## Tema, entidades e funcionalidades
Sistema full stack para gerenciamento de ordens de serviço de uma oficina mecânica (**Oficina CarFix**), desenvolvido com **Vue 3 + Vite + Vuetify + Vue Router + Pinia** no front-end e **Node.js + Express + MySQL (`mysql2/promise`) + JWT** no back-end.

### Entidades relacionadas (MySQL)
1. **`tipos_servico` (entidade secundária):**
   - `id` (INT, PK, AUTO_INCREMENT)
   - `nome` (VARCHAR(100), texto)
   - `descricao` (VARCHAR(255), texto)
   - `valor_base` (DECIMAL(10,2), número)
   - `ativo` (TINYINT(1), booleano)
2. **`veiculos` (entidade principal — 12 campos além do `id`):**
   - `id` (INT, PK, AUTO_INCREMENT)
   - `modelo` (VARCHAR(120), texto)
   - `placa` (VARCHAR(10), texto)
   - `proprietario_nome` (VARCHAR(120), texto)
   - `ano` (INT, número)
   - `quilometragem` (INT, número)
   - `valor_servico` (DECIMAL(10,2), número)
   - `data_entrada` (DATE, data)
   - `tipo_servico_id` (INT, FK -> `tipos_servico.id`)
   - `concluido` (TINYINT(1), booleano)
   - `cep` (VARCHAR(10), texto)
   - `cidade` (VARCHAR(100), texto)
   - `uf` (CHAR(2), texto)
3. **`usuarios` (autenticação):**
   - `id`, `nome`, `email` (UNIQUE), `senha` (hash bcrypt), `criado_em`.

### Funcionalidades
- **Autenticação com JWT e rotas protegidas:** login, criação de conta, persistência de sessão após F5 (`localStorage` + Pinia) e redirecionamento automático para `/login` quando sem token ou quando a API retorna `401`/`403`.
- **Dashboard (`/`):** resumo de veículos, serviços concluídos, em manutenção e tipos de serviço carregados da API.
- **Gerenciamento de Veículos (`/gerenciamento`):** CRUD completo em `v-data-table`, filtros combinados na API (busca textual, tipo de serviço e status), formulário com validação em português (`vee-validate`), seleção de tipo de serviço carregado da API, integração com **ViaCEP** para preenchimento automático de cidade/UF e diálogo de confirmação antes de excluir.
- **Gerenciamento de Tipos de Serviço (`/tipos-servico`):** CRUD completo da entidade secundária em `v-data-table` com busca por nome na API e proteção contra exclusão de tipos vinculados a veículos.
- **Consulta Avançada (`/consulta`):** visualização em cards ou tabela com múltiplos filtros combináveis enviados via query string à API (busca textual, tipo de serviço, status, faixa de valor e período de entrada).

## Autenticação
**Opção A – JWT próprio (`jsonwebtoken` + `bcryptjs`)** com usuários armazenados na tabela `usuarios` do MySQL.

- **Usuário de teste já cadastrado pelo `backend/schema.sql`:**
  - **E-mail:** `admin@carfix.com`
  - **Senha:** `123456`
- Também é possível criar novos usuários diretamente pela aba **Criar Conta** na tela `/login` ou enviando `POST /registrar` com `{ "nome", "email", "senha" }`.

## Como executar
1. **Banco de dados (MySQL):**
   ```bash
   mysql -u USUARIO -p < backend/schema.sql
   ```
   *(O script cria automaticamente o banco `oficina_carfix`, as tabelas com chave estrangeira e os registros iniciais, incluindo o usuário de teste.)*

2. **Back-end:**
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run dev
   ```
   *(No `.env`, ajuste `DB_USER`, `DB_PASS`, `DB_NAME` e `JWT_SECRET` conforme seu ambiente local. No Windows PowerShell, use `copy .env.example .env`.)*

3. **Front-end:**
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
   *(Por padrão, o front-end roda em `http://localhost:3000` e aponta para `http://localhost:3001`.)*

## Rotas da API

| Método | Caminho | Filtros / Corpo | Exige Token |
|---|---|---|---|
| `GET` | `/` | — | Não |
| `POST` | `/login` | `{ email, senha }` | Não |
| `POST` | `/registrar` | `{ nome, email, senha }` | Não |
| `GET` | `/me` | — | Sim (`Bearer`) |
| `GET` | `/tipos-servico` | `?nome=&ativo=` | Sim (`Bearer`) |
| `GET` | `/tipos-servico/:id` | — | Sim (`Bearer`) |
| `POST` | `/tipos-servico` | `{ nome, descricao, valorBase, ativo }` | Sim (`Bearer`) |
| `PUT` | `/tipos-servico/:id` | `{ nome, descricao, valorBase, ativo }` | Sim (`Bearer`) |
| `DELETE` | `/tipos-servico/:id` | — | Sim (`Bearer`) |
| `GET` | `/veiculos` | `?busca=&tipoServicoId=&concluido=&valorMin=&valorMax=&dataDe=&dataAte=` | Sim (`Bearer`) |
| `GET` | `/veiculos/:id` | — | Sim (`Bearer`) |
| `POST` | `/veiculos` | `{ modelo, placa, proprietarioNome, ano, quilometragem, valorServico, dataEntrada, tipoServicoId, concluido, cep, cidade, uf }` | Sim (`Bearer`) |
| `PUT` | `/veiculos/:id` | `{ modelo, placa, proprietarioNome, ano, quilometragem, valorServico, dataEntrada, tipoServicoId, concluido, cep, cidade, uf }` | Sim (`Bearer`) |
| `DELETE` | `/veiculos/:id` | — | Sim (`Bearer`) |
