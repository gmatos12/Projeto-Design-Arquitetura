const express = require('express');
const cors = require('cors');
const fs = require('node:fs');
const path = require('node:path');
const pool = require('./db');

// Importação das Rotas
const clienteRoutes = require('./routes/clienteRoutes');
const agendamentoRoutes = require('./routes/agendamentoRoutes'); // LINHA NOVA
const veiculoRoutes = require('./routes/veiculoRoutes');
const mecanicoRoutes = require('./routes/mecanicoRoutes');
const catalogoServicoRoutes = require('./routes/catalogoServicoRoutes');
const catalogoServicoModel = require('./models/catalogoServicoModel');

const app = express();

app.use(cors());
app.use(express.json());

//Delegação de Rotas
app.use('/api/clientes', clienteRoutes);
app.use('/api/agendamentos', agendamentoRoutes); // LINHA NOVA
app.use('/api/veiculos', veiculoRoutes);
app.use('/api/mecanicos', mecanicoRoutes);
app.use('/api/catalogo-servicos', catalogoServicoRoutes);

const PORT = process.env.PORT || 3000;

const iniciarServidor = async ({ host = '0.0.0.0', port = PORT } = {}) => {
  try {
    await pool.init();
    await pool.query(`
      ALTER TABLE clientes
      ADD COLUMN IF NOT EXISTS endereco VARCHAR(250),
      ADD COLUMN IF NOT EXISTS observacoes TEXT
    `);
    await pool.query(`
      ALTER TABLE veiculos
      ADD COLUMN IF NOT EXISTS cor VARCHAR(40)
    `);
    await pool.query(`
      ALTER TABLE mecanicos
      ADD COLUMN IF NOT EXISTS especialidade VARCHAR(100) NOT NULL DEFAULT 'Geral',
      ADD COLUMN IF NOT EXISTS telefone VARCHAR(20),
      ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT TRUE
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS servicos_catalogo (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(120) NOT NULL UNIQUE,
        categoria VARCHAR(80),
        descricao TEXT,
        preco NUMERIC(10, 2) NOT NULL CHECK (preco >= 0),
        duracao_horas NUMERIC(5, 2) NOT NULL CHECK (duracao_horas > 0),
        ativo BOOLEAN NOT NULL DEFAULT TRUE
      )
    `);
    await catalogoServicoModel.seedServicosPadrao();
    await pool.query(`
      ALTER TABLE agendamentos
      ADD COLUMN IF NOT EXISTS servico_catalogo_id INTEGER
      REFERENCES servicos_catalogo(id)
    `);
    await pool.query(`
      ALTER TABLE agendamentos
      ADD COLUMN IF NOT EXISTS mao_de_obra NUMERIC(10, 2)
      CHECK (mao_de_obra >= 0)
    `);
    await pool.query(`
      ALTER TABLE agendamentos
      ADD COLUMN IF NOT EXISTS ordem_servico_criada BOOLEAN NOT NULL DEFAULT FALSE
    `);
    await pool.query(`
      UPDATE agendamentos a
      SET mao_de_obra = s.preco
      FROM servicos_catalogo s
      WHERE a.servico_catalogo_id = s.id
        AND a.mao_de_obra IS NULL
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS atendimento_pecas (
        id SERIAL PRIMARY KEY,
        agendamento_id INTEGER NOT NULL REFERENCES agendamentos(id) ON DELETE CASCADE,
        nome VARCHAR(120) NOT NULL,
        quantidade INTEGER NOT NULL CHECK (quantidade > 0),
        preco_unitario NUMERIC(10, 2) NOT NULL CHECK (preco_unitario >= 0),
        status VARCHAR(20) NOT NULL DEFAULT 'ENCOMENDAR'
          CHECK (status IN ('ENCOMENDAR', 'DISPONIVEL', 'INSTALADA'))
      )
    `);

    const frontendDist = path.resolve(__dirname, '../frontend/dist');
    if (fs.existsSync(frontendDist)) {
      app.use(express.static(frontendDist));
    }

    return await new Promise((resolve, reject) => {
      const server = app.listen(port, host, () => {
        console.log(`Servidor rodando em http://${host}:${server.address().port}`);
        resolve(server);
      });
      server.once('error', reject);
    });
  } catch (error) {
    console.error('Erro ao preparar o esquema do banco de dados:', error);
    throw error;
  }
};

if (require.main === module) {
  iniciarServidor().catch(() => {
    process.exitCode = 1;
  });
}

module.exports = { iniciarServidor, pool };