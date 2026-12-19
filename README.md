# Autenticacao-de-seguranca
API RESTful segura desenvolvida em Node.js, TypeScript, Express e PostgreSQL para o e-commerce Lingerie Rany. Inclui autenticação JWT, hash de senhas com bcrypt, validação matemática de CPF, consulta automática de CEP, registro de aceite LGPD, proteção contra força bruta e controle de acesso por cargo (Admin/Cliente).

# 🛍️ Lingerie Rany — Back-end API

API RESTful desenvolvida em **Node.js**, **TypeScript**, **Express** e **PostgreSQL** para gerenciar a autenticação, segurança e regras de negócio do e-commerce **Lingerie Rany**.

> 🚧 **Status do Projeto:** Em desenvolvimento ativo (Módulo 1: Autenticação, Validações e Controle de Acesso concluídos; Próxima etapa: Catálogo de Produtos e Painel Administrativo).

---

## 🎯 Objetivo do Projeto

Construir uma arquitetura de back-end segura, escalável e alinhada às boas práticas de mercado para um e-commerce real, garantindo integridade dos dados no banco relacional, proteção contra ataques comuns e conformidade jurídica (LGPD).

---

## 🛡️ Funcionalidades e Camadas de Segurança Implementadas

  - **Cadastro Completo de Clientes (`POST /auth/cadastro`):**
  - **Prevenção de Duplicidade:** Travas `UNIQUE` no PostgreSQL impedindo repetição de e-mail ou CPF.
  - **Validação Matemática de CPF:** Cálculo oficial dos dígitos verificadores e bloqueio de sequências inválidas.
  - **Senha Forte:** Exigência de no mínimo 8 caracteres, 1 letra maiúscula, 1 número e 1 caractere especial, com confirmação dupla.
  - **Endereço Automático via CEP:** Integração com BrasilAPI / ViaCEP para preenchimento e validação de logradouro, bairro, cidade e estado.
  - **Conformidade Jurídica (LGPD):** Registro obrigatório de aceite dos Termos de Uso e Política de Privacidade com carimbo de data e hora (`TIMESTAMP`).
  - **Criptografia Irreversível (`bcrypt`):**
  - Senhas armazenadas exclusivamente em formato hash com *salt* aleatório único por usuário (custo 12).
  - **Autenticação e Controle de Acesso (`POST /auth/login`):**
  - Geração de **Token JWT** assinado com expiração definida.
  - **Middlewares de Proteção (`verificarToken` e `apenasAdmin`):** Separação de permissões entre clientes e administradores para proteger rotas restritas de gerenciamento da loja.
  - **Blindagem contra Ataques:**
  - **Rate Limiting (`express-rate-limit`):** Bloqueio temporário após 5 tentativas falhas de login para mitigar ataques de força bruta.
  - **Prevenção de SQL Injection:** Uso estrito de queries parametrizadas (`$1, $2...`) com `pg`.
  - **Helmet & CORS Restrito:** Proteção de cabeçalhos HTTP e liberação de origem controlada via variáveis de ambiente.

---

## 🛠️ Tecnologias Utilizadas

  - **[Node.js](https://nodejs.org)** — Ambiente de execução JavaScript no servidor.
  - **[TypeScript](https://typescriptlang.org)** — Tipagem estática para maior segurança e previsibilidade do código.
  - **[Express](https://expressjs.com)** — Framework para criação de rotas e middlewares HTTP.
  - **[PostgreSQL](https://postgresql.org)** — Banco de dados relacional para persistência segura dos dados.
  - **[Zod](https://zod.dev)** — Validação rigorosa de schemas e dados de entrada.
  - **[Bcrypt](https://npmjs.com)** — Geração de hashes seguros de senha.
  - **[JSON Web Token (JWT)](https://jwt.io)** — Autenticação baseada em tokens.
  - **[Helmet](https://github.io)** & **[Express Rate Limit](https://npmjs.com)** — Camadas extras de segurança HTTP.

---

## ⚙️ Como Rodar o Projeto Localmente

### 1. Pré-requisitos
  - Node.js (v18+)
  - PostgreSQL instalado e rodando

### 2. Instalação
```bash
# Clone o repositório
git clone <URL_DO_SEU_REPOSITORIO>

# Entre na pasta do projeto
cd Loja-lingerie-backend

# Instale as dependências
npm install
```

### 3. Configuração das Variáveis de Ambiente
Crie um arquivo `.env` na raiz do projeto baseado no `.env.example`:
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=sua_senha
DB_NAME=nome_do_banco
JWT_SECRET=sua_chave_secreta
FRONTEND_URL=http://127.0.0.1:5500
```

---


### 5. Executar o Servidor
```bash
npm run dev
```

---

## 🗺️ Próximos Passos (Roadmap)
- [x] Autenticação completa (Cadastro, Login, JWT, Bcrypt e LGPD)
- [x] Validação de CPF e busca automática de CEP
- [x] Controle de acesso por cargo
- [ ] Modelagem da tabela `produtos` no PostgreSQL
- [ ] Rotas protegidas de CRUD de produtos (exclusivo Admin)
- [ ] Integração com a vitrine de catálogo no Front-end
