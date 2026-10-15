const pool = require('../db');

const getAllServicos = async () => {
  const resultado = await pool.query(
    'SELECT id, nome, preco FROM servicos ORDER BY nome ASC'
  );

  return resultado.rows;
};

module.exports = {
  getAllServicos
};
