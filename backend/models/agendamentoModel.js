const pool = require('../db');

// Busca todos os agendamentos
const getAllAgendamentos = async () => {
  const result = await pool.query(`
    SELECT a.*, c.nome as cliente_nome, m.nome as mecanico_nome
    FROM agendamentos a
    LEFT JOIN clientes c ON a.cliente_id = c.id
    LEFT JOIN mecanicos m ON a.mecanico_id = m.id
    ORDER BY a.data_hora DESC
  `);
  return result.rows;
};

const getAgendamentosFinalizados = async () => {
  const result = await pool.query(`
    SELECT
      a.*,
      c.nome AS cliente_nome,
      m.nome AS mecanico_nome,
      v.marca AS veiculo_marca,
      v.modelo AS veiculo_modelo,
      v.placa AS veiculo_placa
    FROM agendamentos a
    LEFT JOIN clientes c ON a.cliente_id = c.id
    LEFT JOIN mecanicos m ON a.mecanico_id = m.id
    LEFT JOIN veiculos v ON a.veiculo_id = v.id
    WHERE a.status = 'FINALIZADO'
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

const updateAgendamento = async (id, cliente_id, veiculo_id, mecanico_id, detalhes_tecnicos, data_hora) => {
  const result = await pool.query(
    `UPDATE agendamentos
     SET cliente_id = $1, veiculo_id = $2, mecanico_id = $3,
         detalhes_tecnicos = $4, data_hora = $5
     WHERE id = $6
     RETURNING *`,
    [cliente_id, veiculo_id, mecanico_id, detalhes_tecnicos, data_hora, id]
  );
  return result.rows[0];
};

const deleteAgendamento = async (id) => {
  const result = await pool.query(
    'DELETE FROM agendamentos WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rows[0];
};

const updateAgendamentoStatus = async (id, status) => {
  const result = await pool.query(
    'UPDATE agendamentos SET status = $1 WHERE id = $2 RETURNING id, status',
    [status, id]
  );
  return result.rows[0];
};

module.exports = {
  getAllAgendamentos,
  getAgendamentosFinalizados,
  createAgendamento,
  updateAgendamento,
  deleteAgendamento,
  updateAgendamentoStatus
};