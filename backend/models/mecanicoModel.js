const pool = require('../db');

// Busca todos os mecânicos
const getAllMecanicos = async () => {
  const result = await pool.query(
    'SELECT * FROM mecanicos ORDER BY id DESC'
  );
  return result.rows;
};

// Busca mecânico pelo ID
const getMecanicoById = async (id) => {
  const result = await pool.query(
    'SELECT * FROM mecanicos WHERE id = $1',
    [id]
  );
  return result.rows[0];
};

// Cadastra mecânico
const createMecanico = async (nome) => {
  const result = await pool.query(
    'INSERT INTO mecanicos (nome) VALUES ($1) RETURNING *',
    [nome]
  );
  return result.rows[0];
};

// Atualiza nome mecânico
const updateMecanico = async (id, nome) => {
  const result = await pool.query(
    'UPDATE mecanicos SET nome = $1 WHERE id = $2 RETURNING *',
    [nome, id]
  );
  return result.rows[0];
};

// Exclui mecânico
const deleteMecanico = async (id) => {
  const result = await pool.query(
    'DELETE FROM mecanicos WHERE id = $1 RETURNING *',
    [id]
  );
  return result.rows[0];
};

module.exports = {
  getAllMecanicos,
  getMecanicoById,
  createMecanico,
  updateMecanico,
  deleteMecanico
};