# 🧠 Sistema Web para Igreja - Frontend

## 📌 Sobre o Projeto

Este repositório contém o **frontend** do Sistema Web para Igreja, desenvolvido em **Angular**, com foco em proporcionar uma experiência moderna, intuitiva e responsiva para os usuários.

A aplicação permite a interação entre membros e administradores, centralizando comunicação, eventos e conteúdos da igreja em uma única plataforma.

---

## 🎯 Objetivo

Oferecer uma interface amigável e acessível para:

* Facilitar o engajamento dos membros
* Melhorar a comunicação interna da igreja
* Centralizar informações e eventos

## 📰 Funcionalidades

* 🔐 Autenticação (login e cadastro)
* 📰 Feed dinâmico (eventos e devocionais)
* 📅 Visualização e confirmação de eventos
* 📖 Devocional interativo
* 💬 Sistema de comentários
* 📢 Avisos da igreja
* 📚 Integração com conteúdo bíblico

---

## 🛠️ Tecnologias Utilizadas

* **Framework:** Angular 21
* **Estilização:** CSS / Bootstrap
* **Consumo de API:** HTTP Client (Angular)
  
---

## 📂 Estrutura do Projeto

```bash
src/
 ├── app/
 │   ├── core/        # Serviços globais, guards, interceptors
 │   ├── features/    # Páginas e funcionalidades principais
 │   ├── shared/      # Componentes reutilizáveis, pipes, diretivas
 ├── assets/          # Imagens e arquivos estáticos
 └── environments/    # Configurações por ambiente
```

---

## ⚙️ Como rodar o projeto

### 📌 Pré-requisitos

* Node.js instalado
* Angular CLI instalado globalmente (Angular 21)

```bash
npm install -g @angular/cli
```

---

### ▶️ Executando o projeto

1. Clone o repositório:

```bash
git clone https://github.com/Projeto-Rio-da-Vida/riverfly-frontend.git
cd riverfy-frontend
```

2. Instale as dependências:

```bash
npm install
```

3. Execute a aplicação:

```bash
ng serve
```

4. Acesse no navegador:

```bash
http://localhost:4200
```

---

## 🔗 Integração com Backend

Este frontend consome a API desenvolvida em **Spring Boot**.

Certifique-se de que o backend esteja rodando em:

```bash
http://localhost:8080
```

---

## 📚 Documentação da API

Após iniciar o backend, acesse a documentação Swagger:

👉 http://localhost:8080/swagger-ui/index.html#/
