
const pool = require('../db');

const getAllVeiculos = async () => {
  const resultado = await pool.query(`
    SELECT
      v.id,
      v.cliente_id,
      c.nome AS cliente_nome,
      v.placa,
      v.marca,
      v.modelo,
      v.ano,
      v.km_atual
    FROM veiculos v
    LEFT JOIN clientes c ON c.id = v.cliente_id
    ORDER BY v.id DESC
  `);

  return resultado.rows;
};

const createVeiculo = async (veiculo) => {
  const { cliente_id, placa, marca, modelo, ano, km_atual } = veiculo;

  const resultado = await pool.query(
    `INSERT INTO veiculos
      (cliente_id, placa, marca, modelo, ano, km_atual)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [cliente_id, placa, marca, modelo, ano, km_atual]
  );

  return resultado.rows[0];
};

module.exports = { getAllVeiculos, createVeiculo };
