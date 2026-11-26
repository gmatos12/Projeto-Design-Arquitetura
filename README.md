# OficinaPro

Sistema de gestão de agendamentos e serviços para oficina mecânica, distribuído como aplicativo desktop para Windows. A interface abre em uma janela própria, sem precisar de navegador.

## Usar o aplicativo instalado

Se você recebeu o instalador do OficinaPro:

1. Execute `OficinaPro Setup <versão>.exe`.
2. Siga as etapas do instalador. Você pode escolher a pasta de instalação.
3. Abra **OficinaPro** pelo menu Iniciar.
4. Entre com as credenciais iniciais:
   - Usuário: `admin`
   - Senha: `oficina123`

O aplicativo instalado não exige Node.js, Docker, uma instalação separada do PostgreSQL ou acesso à internet para funcionar.

## Executar a partir do código-fonte

Para executar ou criar o instalador a partir do código, use Windows 10/11 e instale o [Node.js 20.19 ou superior](https://nodejs.org/). Não é necessário instalar Docker ou configurar um servidor de banco de dados.

1. Baixe e extraia o código-fonte do projeto.
2. Abra o PowerShell na pasta extraída, onde está o arquivo `package.json`.
3. Instale as dependências da aplicação e do frontend:

   ```powershell
   npm ci
   npm --prefix frontend ci
   ```

4. Execute a aplicação:

   ```powershell
   npm run desktop
   ```

Esse comando compila o frontend e abre o app no Electron. Na primeira execução, mantenha o computador conectado à internet para baixar as dependências.

### Criar o instalador do Windows

Com as dependências instaladas conforme os passos acima, execute na pasta raiz do projeto:

```powershell
npm run dist
```

O instalador será gerado em `dist-installer`, com um nome como `OficinaPro Setup 1.0.5.exe`.

## Executar em modo de desenvolvimento

Para trabalhar no frontend e na API separadamente, abra o PowerShell na pasta raiz do projeto e instale as dependências:

```powershell
npm --prefix backend ci
npm --prefix frontend ci
```

Em um terminal na pasta raiz, inicie a API:

```powershell
node backend/server.js
```

Em outro terminal, também na pasta raiz, inicie o frontend:

```powershell
npm --prefix frontend run dev
```

O Vite disponibiliza o endereço local no terminal e encaminha as chamadas `/api` para a API em `http://localhost:3000`. Mantenha os dois processos em execução enquanto desenvolve.

## Banco de dados e arquivos locais

O aplicativo usa **PGlite**, uma versão incorporada do PostgreSQL. No aplicativo Electron, os dados ficam no perfil do usuário do Windows, em `%APPDATA%\OficinaPro\dados`; não é necessário iniciar um servidor PostgreSQL nem o Docker Compose para usá-lo. Ao iniciar a API diretamente no modo de desenvolvimento, o banco fica por padrão em `backend/data`.

Atualizar ou desinstalar o aplicativo não remove essa pasta. Para fazer backup, feche o OficinaPro e copie `%APPDATA%\OficinaPro\dados` para um local seguro. Os dados existentes no banco PostgreSQL usado anteriormente com Docker não são importados automaticamente.

## Tecnologias

- React e Vite: interface.
- Node.js e Express: API local.
- Electron: aplicativo desktop para Windows.
- PGlite: banco PostgreSQL incorporado.
- electron-builder com NSIS: geração do instalador.
