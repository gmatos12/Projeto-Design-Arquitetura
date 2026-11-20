const express = require('express');
const cors = require('cors');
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

const iniciarServidor = async () => {
  try {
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

    app.listen(PORT, () => {
      console.log(`Servidor rodando na porta ${PORT}`);
    });
  } catch (error) {
    console.error('Erro ao preparar o esquema do banco de dados:', error);
    process.exit(1);
  }
};

iniciarServidor();