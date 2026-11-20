const pool = require('../db'); // Supondo que sua conexão com o banco se chame db.js

// Busca todos os clientes
const getAllClientes = async () => {
  const result = await pool.query('SELECT * FROM clientes ORDER BY id DESC');
  return result.rows;
};

// Cadastra um novo cliente
const createCliente = async (nome, cpf, email, telefone, endereco, observacoes) => {
  const result = await pool.query(
    `INSERT INTO clientes (nome, cpf, email, telefone, endereco, observacoes)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [nome, cpf, email, telefone, endereco, observacoes]
  );
  return result.rows[0];
};

const updateCliente = async (id, nome, cpf, email, telefone, endereco, observacoes) => {
  const result = await pool.query(
    `UPDATE clientes
     SET nome = $1, cpf = $2, email = $3, telefone = $4, endereco = $5, observacoes = $6
     WHERE id = $7
     RETURNING *`,
    [nome, cpf, email, telefone, endereco, observacoes, id]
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