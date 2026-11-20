const pool = require('../db');

// Busca todos os mecânicos
const getAllMecanicos = async () => {
  const result = await pool.query(
    `SELECT
       m.id,
       m.nome,
       m.especialidade,
       m.telefone,
       m.ativo,
       COUNT(a.id) FILTER (
         WHERE a.status IN ('AGENDADO', 'EM ANDAMENTO')
       ) AS ordens_ativas
     FROM mecanicos m
     LEFT JOIN agendamentos a ON a.mecanico_id = m.id
     GROUP BY m.id
     ORDER BY m.id DESC`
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
const createMecanico = async (mecanico) => {
  const { nome, especialidade, telefone, ativo } = mecanico;
  const result = await pool.query(
    `INSERT INTO mecanicos (nome, especialidade, telefone, ativo)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [nome, especialidade, telefone, ativo]
  );
  return result.rows[0];
};

// Atualiza nome mecânico
const updateMecanico = async (id, mecanico) => {
  const { nome, especialidade, telefone, ativo } = mecanico;
  const result = await pool.query(
    `UPDATE mecanicos
     SET nome = $1, especialidade = $2, telefone = $3, ativo = $4
     WHERE id = $5
     RETURNING *`,
    [nome, especialidade, telefone, ativo, id]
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