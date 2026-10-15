const pool = require('../db');

const getAllServicos = async () => {
  const resultado = await pool.query(
    'SELECT id, nome, preco FROM servicos ORDER BY nome ASC'
  );
  return resultado.rows;
};

const createServico = async (nome, preco) => {
  const resultado = await pool.query(
    'INSERT INTO servicos (nome, preco) VALUES ($1, $2) RETURNING *',
    [nome, preco]
  );
  return resultado.rows[0];
};

const updateServico = async (id, nome, preco) => {
  const resultado = await pool.query(
    'UPDATE servicos SET nome = $1, preco = $2 WHERE id = $3 RETURNING *',
    [nome, preco, id]
  );
  return resultado.rows[0];
};

const deleteServico = async (id) => {
  const resultado = await pool.query(
    'DELETE FROM servicos WHERE id = $1 RETURNING *',
    [id]
  );
  return resultado.rows[0];
};

module.exports = {
  getAllServicos,
  createServico,
  updateServico,
  deleteServico
};