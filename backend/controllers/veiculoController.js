
const veiculoModel = require('../models/veiculoModel');

const listarVeiculos = async (req, res) => {
  try {
    const veiculos = await veiculoModel.getAllVeiculos();
    return res.status(200).json(veiculos);
  } catch (erro) {
    console.error('Erro ao buscar veículos:', erro);
    return res.status(500).json({ error: 'Erro ao buscar veículos.' });
  }
};

const adicionarVeiculo = async (req, res) => {
  const { cliente_id, placa, marca, modelo, ano, km_atual } = req.body;

  const placaNormalizada = typeof placa === 'string'
    ? placa.trim().toUpperCase()
    : '';

  if (
    !Number.isInteger(cliente_id) || cliente_id <= 0 ||
    !/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placaNormalizada) ||
    typeof marca !== 'string' || !marca.trim() || marca.trim().length > 50 ||
    typeof modelo !== 'string' || !modelo.trim() || modelo.trim().length > 50 ||
    (ano != null && (!Number.isInteger(ano) || ano < 1886 || ano > new Date().getFullYear() + 1)) ||
    (km_atual != null && (!Number.isInteger(km_atual) || km_atual < 0))
  ) {
    return res.status(400).json({ error: 'Dados do veículo inválidos.' });
  }

  try {
    const novoVeiculo = await veiculoModel.createVeiculo({
      cliente_id,
      placa: placaNormalizada,
      marca: marca.trim(),
      modelo: modelo.trim(),
      ano: ano ?? null,
      km_atual: km_atual ?? null
    });

    return res.status(201).json(novoVeiculo);
  } catch (erro) {
    if (erro.code === '23505') {
      return res.status(409).json({ error: 'Placa já cadastrada.' });
    }

    if (erro.code === '23503') {
      return res.status(400).json({ error: 'Cliente não encontrado.' });
    }

    console.error('Erro ao cadastrar veículo:', erro);
    return res.status(500).json({ error: 'Erro interno ao cadastrar veículo.' });
  }
};

module.exports = { listarVeiculos, adicionarVeiculo };
