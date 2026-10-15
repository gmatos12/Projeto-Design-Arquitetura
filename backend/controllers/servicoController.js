const servicoModel = require('../models/servicoModel');

const validarServico = (nome, preco) => {
  return (
    typeof nome === 'string' &&
    nome.trim().length > 0 &&
    nome.trim().length <= 100 &&
    preco !== '' &&
    preco !== null &&
    preco !== undefined &&
    /^\d+(\.\d{1,2})?$/.test(String(preco)) &&
    Number.isFinite(Number(preco)) &&
    Number(preco) >= 0 &&
    Number(preco) <= 99999999.99
  );
};

const validarId = (id) => /^[1-9]\d*$/.test(String(id));

const listarServicos = async (req, res) => {
  try {
    const servicos = await servicoModel.getAllServicos();
    res.status(200).json(servicos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao buscar serviços.' });
  }
};

const adicionarServico = async (req, res) => {
  const { nome, preco } = req.body;

  if (!validarServico(nome, preco)) {
    return res.status(400).json({
      error: 'Informe um nome válido e um preço com até duas casas decimais.'
    });
  }

  try {
    const servico = await servicoModel.createServico(
      nome.trim(),
      Number(preco)
    );

    res.status(201).json(servico);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao cadastrar serviço.' });
  }
};

const editarServico = async (req, res) => {
  const { id } = req.params;
  const { nome, preco } = req.body;

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  if (!validarServico(nome, preco)) {
    return res.status(400).json({
      error: 'Informe um nome válido e um preço com até duas casas decimais.'
    });
  }

  try {
    const servico = await servicoModel.updateServico(
      id,
      nome.trim(),
      Number(preco)
    );

    if (!servico) {
      return res.status(404).json({ error: 'Serviço não encontrado.' });
    }

    res.status(200).json(servico);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Erro ao editar serviço.' });
  }
};

const excluirServico = async (req, res) => {
  const { id } = req.params;

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID inválido.' });
  }

  try {
    const servico = await servicoModel.deleteServico(id);

    if (!servico) {
      return res.status(404).json({ error: 'Serviço não encontrado.' });
    }

    res.status(200).json({
      message: 'Serviço excluído com sucesso.',
      servico
    });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(409).json({
        error: 'Este serviço está vinculado a um agendamento e não pode ser excluído.'
      });
    }

    console.error(error);
    res.status(500).json({ error: 'Erro ao excluir serviço.' });
  }
};

module.exports = {
  listarServicos,
  adicionarServico,
  editarServico,
  excluirServico
};