-- 1. Tabela de Clientes
CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(100) UNIQUE,
    cpf VARCHAR(14) UNIQUE NOT NULL,
    endereco VARCHAR(250),
    observacoes TEXT
);

-- 2. Tabela de Veículos
CREATE TABLE veiculos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id) ON DELETE CASCADE,
    placa VARCHAR(10) UNIQUE NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    ano INTEGER,
    km_atual INTEGER,
    cor VARCHAR(40)
);

-- 3. Tabela de Mecânicos 
CREATE TABLE mecanicos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    especialidade VARCHAR(100) NOT NULL DEFAULT 'Geral',
    telefone VARCHAR(20),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Tabela de Peças
CREATE TABLE pecas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    preco NUMERIC(10, 2) NOT NULL
);

-- 5. Tabela Principal de Agendamentos (Ordem de Serviço)
CREATE TABLE agendamentos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    veiculo_id INTEGER REFERENCES veiculos(id),
    mecanico_id INTEGER REFERENCES mecanicos(id),
    detalhes_tecnicos TEXT,
    data_hora TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'AGENDADO'
);

-- 6. Tabela auxiliar para peças de cada agendamento
CREATE TABLE agendamento_pecas (
    agendamento_id INTEGER REFERENCES agendamentos(id) ON DELETE CASCADE,
    peca_id INTEGER REFERENCES pecas(id),
    quantidade INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (agendamento_id, peca_id)
);

-- 7. Catálogo de serviços oferecidos pela oficina
CREATE TABLE servicos_catalogo (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL UNIQUE,
    categoria VARCHAR(80),
    descricao TEXT,
    preco NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
    duracao_horas NUMERIC(5, 2) NOT NULL CHECK (duracao_horas > 0),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);