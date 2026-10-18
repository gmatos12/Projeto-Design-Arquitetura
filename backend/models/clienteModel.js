const pool = require('../db'); // Supondo que sua conexão com o banco se chame db.js

// Busca todos os clientes
const getAllClientes = async () => {
  const result = await pool.query('SELECT * FROM clientes ORDER BY id DESC');
  return result.rows;
};

// Cadastra um novo cliente
const createCliente = async (nome, cpf, email, telefone) => {
  const result = await pool.query(
    'INSERT INTO clientes (nome, cpf, email, telefone) VALUES ($1, $2, $3, $4) RETURNING *',
    [nome, cpf, email, telefone]
  );
  return result.rows[0];
};

const updateCliente = async (id, nome, cpf, email, telefone) => {
  const result = await pool.query(
    'UPDATE clientes SET nome = $1, cpf = $2, email = $3, telefone = $4 WHERE id = $5 RETURNING *',
    [nome, cpf, email, telefone, id]
  );
  return result.rows[0];
};

const deleteCliente = async (id) => {
  const result = await pool.query(
    'DELETE FROM clientes WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rows[0];
};

module.exports = { getAllClientes, createCliente, updateCliente, deleteCliente };