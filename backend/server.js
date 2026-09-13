const express = require('express');
const cors = require('cors');
const pool = require('./db'); // Importa a nossa conexão com o PostgreSQL

const app = express();

app.use(cors());
app.use(express.json());

// Rota de teste para verificar a conexão com o banco de dados
app.get('/api/test-db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ 
      message: 'Conexão com o banco de dados funcionou com sucesso!', 
      horario_banco: result.rows[0].now 
    });
  } catch (err) {
    console.error('Erro ao conectar ao banco:', err);
    res.status(500).json({ error: 'Erro interno ao conectar ao banco de dados' });
  }
});

// Listar todos os clientes cadastrados
app.get('/api/clientes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM clientes ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar clientes:', err);
    res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
});

// Cadastrar um novo cliente (conforme fluxo do Miro)
app.post('/api/clientes', async (req, res) => {
  const { nome, telefone, email, cpf } = req.body;
  try {
    const query = `
      INSERT INTO clientes (nome, telefone, email, cpf) 
      VALUES ($1, $2, $3, $4) 
      RETURNING *;
    `;
    const values = [nome, telefone, email, cpf];
    const newClient = await pool.query(query, values);
    
    res.status(201).json({
      message: 'Cliente cadastrado com sucesso!',
      cliente: newClient.rows[0]
    });
  } catch (err) {
    console.error('Erro ao cadastrar cliente:', err);
    res.status(500).json({ error: 'Erro ao cadastrar cliente. Verifique se o CPF ou e-mail já existem.' });
  }
});

// Listar todos os agendamentos puxando o nome do cliente
app.get('/api/agendamentos', async (req, res) => {
  try {
    const query = `
      SELECT a.*, c.nome AS cliente_nome 
      FROM agendamentos a
      LEFT JOIN clientes c ON a.cliente_id = c.id
      ORDER BY a.data_hora DESC;
    `;
    const result = await pool.query(query);
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar agendamentos:', err);
    res.status(500).json({ error: 'Erro ao buscar agendamentos' });
  }
});

// Criar um novo agendamento
app.post('/api/agendamentos', async (req, res) => {
  const { cliente_id, detalhes_tecnicos, data_hora } = req.body;
  try {
    const query = `
      INSERT INTO agendamentos (cliente_id, detalhes_tecnicos, data_hora, status) 
      VALUES ($1, $2, $3, 'AGENDADO') 
      RETURNING *;
    `;
    const values = [cliente_id, detalhes_tecnicos, data_hora];
    const newAgendamento = await pool.query(query, values);
    
    res.status(201).json(newAgendamento.rows[0]);
  } catch (err) {
    console.error('Erro ao criar agendamento:', err);
    res.status(500).json({ error: 'Erro ao criar agendamento' });
  }
});

app.get('/', (req, res) => {
  res.send('API da Oficina rodando no Docker!');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});