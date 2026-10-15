const servicoModel = require('../models/servicoModel');

const listarServicos = async (req, res) => {
  try {
    const servicos = await servicoModel.getAllServicos();

    res.status(200).json(servicos);
  } catch (error) {
    console.error('Erro ao buscar serviços:', error);

    res.status(500).json({
      error: 'Erro interno ao buscar serviços'
    });
  }
};

module.exports = {
  listarServicos
};