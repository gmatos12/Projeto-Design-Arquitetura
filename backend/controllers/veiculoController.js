
const veiculoModel = require('../models/veiculoModel');

const validarId = (id) => /^[1-9]\d*$/.test(String(id));

const prepararVeiculo = ({ cliente_id, placa, marca, modelo, ano, km_atual, cor }) => {
  const placaNormalizada = typeof placa === 'string'
    ? placa.trim().toUpperCase()
    : '';

  if (
    !Number.isInteger(cliente_id) || cliente_id <= 0 ||
    !/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placaNormalizada) ||
    typeof marca !== 'string' || !marca.trim() || marca.trim().length > 50 ||
    typeof modelo !== 'string' || !modelo.trim() || modelo.trim().length > 50 ||
    !Number.isInteger(ano) || ano < 1886 || ano > new Date().getFullYear() + 1 ||
    (km_atual != null && (!Number.isInteger(km_atual) || km_atual < 0)) ||
    (cor != null && (typeof cor !== 'string' || cor.trim().length > 40))
  ) {
    return null;
  }

  return {
    cliente_id,
    placa: placaNormalizada,
    marca: marca.trim(),
    modelo: modelo.trim(),
    ano,
    km_atual: km_atual ?? null,
    cor: cor?.trim() || null
  };
};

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
  const veiculo = prepararVeiculo(req.body || {});

  if (!veiculo) {
    return res.status(400).json({ error: 'Dados do veículo inválidos.' });
  }

  try {
    const novoVeiculo = await veiculoModel.createVeiculo(veiculo);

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

const editarVeiculo = async (req, res) => {
  const { id } = req.params;
  const veiculo = prepararVeiculo(req.body || {});

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de veículo inválido.' });
  }

  if (!veiculo) {
    return res.status(400).json({ error: 'Dados do veículo inválidos.' });
  }

  try {
    const veiculoAtualizado = await veiculoModel.updateVeiculo(id, veiculo);

    if (!veiculoAtualizado) {
      return res.status(404).json({ error: 'Veículo não encontrado.' });
    }

    return res.status(200).json(veiculoAtualizado);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Placa já cadastrada.' });
    }

    if (error.code === '23503') {
      return res.status(400).json({ error: 'Cliente não encontrado.' });
    }

    console.error('Erro ao editar veículo:', error);
    return res.status(500).json({ error: 'Erro interno ao editar veículo.' });
  }
};

const excluirVeiculo = async (req, res) => {
  const { id } = req.params;

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de veículo inválido.' });
  }

  try {
    const veiculo = await veiculoModel.deleteVeiculo(id);

    if (!veiculo) {
      return res.status(404).json({ error: 'Veículo não encontrado.' });
    }

    return res.status(200).json({ message: 'Veículo excluído com sucesso.' });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(409).json({
        error: 'Não é possível excluir um veículo vinculado a agendamentos.'
      });
    }

    console.error('Erro ao excluir veículo:', error);
    return res.status(500).json({ error: 'Erro interno ao excluir veículo.' });
  }
};

module.exports = {
  listarVeiculos,
  adicionarVeiculo,
  editarVeiculo,
  excluirVeiculo
};
