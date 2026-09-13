-- 1. Tabela de Clientes
CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(100) UNIQUE,
    cpf VARCHAR(14) UNIQUE NOT NULL
);

-- 2. Tabela de Veículos
CREATE TABLE veiculos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id) ON DELETE CASCADE,
    placa VARCHAR(10) UNIQUE NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(50) NOT NULL,
    ano INTEGER,
    km_atual INTEGER
);

-- 3. Tabela de Mecânicos 
CREATE TABLE mecanicos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL
);

-- 4. Tabela de Serviços
CREATE TABLE servicos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    preco NUMERIC(10, 2) NOT NULL
);

-- 5. Tabela de Peças
CREATE TABLE pecas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    preco NUMERIC(10, 2) NOT NULL
);

-- 6. Tabela Principal de Agendamentos (Ordem de Serviço)
CREATE TABLE agendamentos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    veiculo_id INTEGER REFERENCES veiculos(id),
    mecanico_id INTEGER REFERENCES mecanicos(id),
    detalhes_tecnicos TEXT,
    data_hora TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'AGENDADO'
);

-- 7. Tabelas Auxiliares (Pois 1 agendamento pode ter VÁRIOS serviços e VÁRIAS peças)
CREATE TABLE agendamento_servicos (
    agendamento_id INTEGER REFERENCES agendamentos(id) ON DELETE CASCADE,
    servico_id INTEGER REFERENCES servicos(id),
    PRIMARY KEY (agendamento_id, servico_id)
);

CREATE TABLE agendamento_pecas (
    agendamento_id INTEGER REFERENCES agendamentos(id) ON DELETE CASCADE,
    peca_id INTEGER REFERENCES pecas(id),
    quantidade INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (agendamento_id, peca_id)
);