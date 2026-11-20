const mecanicoModel = require('../models/mecanicoModel');

const prepararMecanico = ({ nome, especialidade, telefone, ativo }) => {
  if (
    typeof nome !== 'string' || !nome.trim() || nome.trim().length > 100 ||
    typeof especialidade !== 'string' || !especialidade.trim() || especialidade.trim().length > 100 ||
    (telefone != null && (typeof telefone !== 'string' || telefone.length > 20)) ||
    typeof ativo !== 'boolean'
  ) {
    return null;
  }

  const telefoneNormalizado = telefone?.trim() || null;
  if (telefoneNormalizado) {
    const quantidadeDigitos = telefoneNormalizado.replace(/\D/g, '').length;
    if (quantidadeDigitos < 10 || quantidadeDigitos > 11) return null;
  }

  return {
    nome: nome.trim(),
    especialidade: especialidade.trim(),
    telefone: telefoneNormalizado,
    ativo
  };
};

const validarId = (id) =>
  /^\d+$/.test(String(id)) && Number(id) > 0;

const listarMecanicos = async (req, res) => {
  try {
    const mecanicos = await mecanicoModel.getAllMecanicos();
    res.status(200).json(mecanicos);
  } catch (error) {
    console.error('Erro ao buscar mecânicos:', error);
    res.status(500).json({ error: 'Erro interno ao buscar mecânicos' });
  }
};

const buscarMecanico = async (req, res) => {
  const { id } = req.params;

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  try {
    const mecanico = await mecanicoModel.getMecanicoById(id);

    if (!mecanico) {
      return res.status(404).json({ error: 'Mecânico não encontrado' });
    }

    res.status(200).json(mecanico);
  } catch (error) {
    console.error('Erro ao consultar mecânico:', error);
    res.status(500).json({ error: 'Erro interno ao consultar mecânico' });
  }
};

const adicionarMecanico = async (req, res) => {
  const mecanico = prepararMecanico(req.body || {});

  if (!mecanico) {
    return res.status(400).json({ error: 'Informe nome, especialidade, telefone e status válidos.' });
  }

  try {
    const novoMecanico = await mecanicoModel.createMecanico(mecanico);
    res.status(201).json(novoMecanico);
  } catch (error) {
    console.error('Erro ao cadastrar mecânico:', error);
    res.status(500).json({ error: 'Erro interno ao cadastrar mecânico' });
  }
};

const editarMecanico = async (req, res) => {
  const { id } = req.params;
  const mecanico = prepararMecanico(req.body || {});

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  if (!mecanico) {
    return res.status(400).json({ error: 'Informe nome, especialidade, telefone e status válidos.' });
  }

  try {
    const mecanicoAtualizado = await mecanicoModel.updateMecanico(id, mecanico);

    if (!mecanicoAtualizado) {
      return res.status(404).json({ error: 'Mecânico não encontrado' });
    }

    res.status(200).json(mecanicoAtualizado);
  } catch (error) {
    console.error('Erro ao editar mecânico:', error);
    res.status(500).json({ error: 'Erro interno ao editar mecânico' });
  }
};

const excluirMecanico = async (req, res) => {
  const { id } = req.params;

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  try {
    const mecanico = await mecanicoModel.deleteMecanico(id);

    if (!mecanico) {
      return res.status(404).json({ error: 'Mecânico não encontrado' });
    }

    res.status(200).json({ message: 'Mecânico excluído com sucesso' });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(409).json({
        error: 'Não é possível excluir um mecânico vinculado a agendamentos'
      });
    }

    console.error('Erro ao excluir mecânico:', error);
    res.status(500).json({ error: 'Erro interno ao excluir mecânico' });
  }
};

module.exports = {
  listarMecanicos,
  buscarMecanico,
  adicionarMecanico,
  editarMecanico,
  excluirMecanico
};