# Projeto-Design-Arquitetura

Projeto de sistema de agendamentos de serviços para uma oficina mecânica.

## Como rodar o projeto

### Pré Requisitos

Antes de iniciar, certifique-se de ter instalado em sua máquina:

Node.js (versão 18 ou superior) e npm

Docker ou PostgreSQL instalado localmente (com pgAdmin 4)

### Passo a passo

1. Abra o terminal na raiz do projeto.
2. Execute o comando abaixo para subir frontend, backend e banco de dados:

```bash
docker-compose up -d --build
```

3. Acesse a aplicacao:
   - Frontend: http://localhost:5173
   - Backend: http://localhost:3000
   - pgAdmin (Banco de dados): http://localhost:5050

### Comandos uteis

Deletar o ambiente:

```bash
docker-compose down
```

Ver logs:

```bash
docker-compose logs -f
```

### ACESSO AO SISTEMA 

Usuário: admin

Senha: oficina123