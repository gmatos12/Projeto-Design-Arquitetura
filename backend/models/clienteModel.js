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

module.exports = { getAllClientes, createCliente };