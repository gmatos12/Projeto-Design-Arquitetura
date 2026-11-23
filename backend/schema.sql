-- 1. Tabela de Clientes
CREATE TABLE IF NOT EXISTS clientes (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(20) NOT NULL,
    email VARCHAR(100) UNIQUE,
    cpf VARCHAR(14) UNIQUE NOT NULL,
    endereco VARCHAR(250),
    observacoes TEXT
);

-- 2. Tabela de Veículos
CREATE TABLE IF NOT EXISTS veiculos (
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
CREATE TABLE IF NOT EXISTS mecanicos (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    especialidade VARCHAR(100) NOT NULL DEFAULT 'Geral',
    telefone VARCHAR(20),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

-- 4. Tabela de Peças
CREATE TABLE IF NOT EXISTS pecas (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    preco NUMERIC(10, 2) NOT NULL
);

-- 5. Catálogo de serviços oferecidos pela oficina
CREATE TABLE IF NOT EXISTS servicos_catalogo (
    id SERIAL PRIMARY KEY,
    nome VARCHAR(120) NOT NULL UNIQUE,
    categoria VARCHAR(80),
    descricao TEXT,
    preco NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
    duracao_horas NUMERIC(5, 2) NOT NULL CHECK (duracao_horas > 0),
    ativo BOOLEAN NOT NULL DEFAULT TRUE
);

-- 6. Tabela Principal de Agendamentos (Ordem de Serviço)
CREATE TABLE IF NOT EXISTS agendamentos (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER REFERENCES clientes(id),
    veiculo_id INTEGER REFERENCES veiculos(id),
    mecanico_id INTEGER REFERENCES mecanicos(id),
    servico_catalogo_id INTEGER REFERENCES servicos_catalogo(id),
    detalhes_tecnicos TEXT,
    mao_de_obra NUMERIC(10, 2) CHECK (mao_de_obra >= 0),
    ordem_servico_criada BOOLEAN NOT NULL DEFAULT FALSE,
    data_hora TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'AGENDADO'
);

-- 7. Tabela auxiliar para peças de cada agendamento
CREATE TABLE IF NOT EXISTS agendamento_pecas (
    agendamento_id INTEGER REFERENCES agendamentos(id) ON DELETE CASCADE,
    peca_id INTEGER REFERENCES pecas(id),
    quantidade INTEGER NOT NULL DEFAULT 1,
    PRIMARY KEY (agendamento_id, peca_id)
);

-- Itens informados durante o atendimento, preservando nome e preço praticado
CREATE TABLE IF NOT EXISTS atendimento_pecas (
    id SERIAL PRIMARY KEY,
    agendamento_id INTEGER NOT NULL REFERENCES agendamentos(id) ON DELETE CASCADE,
    nome VARCHAR(120) NOT NULL,
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    preco_unitario NUMERIC(10, 2) NOT NULL CHECK (preco_unitario >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'ENCOMENDAR'
        CHECK (status IN ('ENCOMENDAR', 'DISPONIVEL', 'INSTALADA'))
);