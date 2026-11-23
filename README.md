# OficinaPro

Sistema de gestão de agendamentos e serviços para oficina mecânica, disponível como aplicativo desktop para Windows. O app abre em uma janela própria, sem navegador, e usa um PostgreSQL embutido, sem Docker ou instalação de banco de dados.

## Gerar o instalador do Windows

Na raiz do projeto, com Node.js 20.19 ou superior instalado:

```bash
npm install
npm run dist
```

O instalador será criado na pasta `dist-installer`. Depois de instalado, o OficinaPro pode ser aberto pelo menu Iniciar e não precisa de Node.js, Docker ou acesso à internet para funcionar.

Para executar o aplicativo sem gerar o instalador:

```bash
npm run desktop
```

## Dados locais

O banco de dados é criado automaticamente e salvo no perfil do usuário do Windows, dentro de `%APPDATA%\OficinaPro\dados`. Desinstalar ou atualizar o aplicativo não remove esses dados. Para fazer backup, feche o app e copie essa pasta para um local seguro.

O banco usado anteriormente pelo Docker/PostgreSQL não é apagado, mas os dados dele não são importados automaticamente para o novo aplicativo.

## Desenvolvimento

Para iniciar a API:

```bash
cd backend
npm install
node server.js
```

Em outro terminal, inicie o frontend:

```bash
cd frontend
npm install
npm run dev
```

O frontend de desenvolvimento encaminha as chamadas da API para `http://localhost:3000`.

## Acesso ao sistema

- Usuário: `admin`
- Senha: `oficina123`
