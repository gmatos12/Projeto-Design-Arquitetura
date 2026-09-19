const pool = require('../db');

// Busca todos os agendamentos
const getAllAgendamentos = async () => {
  const result = await pool.query(`
    SELECT a.*, c.nome as cliente_nome 
    FROM agendamentos a
    LEFT JOIN clientes c ON a.cliente_id = c.id
    ORDER BY a.data_hora DESC
  `);
  return result.rows;
};

// Cria um novo agendamento
const createAgendamento = async (cliente_id, veiculo_id, mecanico_id, detalhes_tecnicos, data_hora) => {
  const result = await pool.query(
    `INSERT INTO agendamentos 
    (cliente_id, veiculo_id, mecanico_id, detalhes_tecnicos, data_hora) 
    VALUES ($1, $2, $3, $4, $5) RETURNING *`,
    [cliente_id, veiculo_id, mecanico_id, detalhes_tecnicos, data_hora]
  );
  return result.rows[0];
};

module.exports = { getAllAgendamentos, createAgendamento };