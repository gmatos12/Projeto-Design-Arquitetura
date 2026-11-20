const catalogoServicoModel = require('../models/catalogoServicoModel');

const validarId = (id) => /^[1-9]\d*$/.test(String(id));

const prepararServico = ({ nome, categoria, descricao, preco, duracao_horas, ativo }) => {
  const precoNumero = typeof preco === 'number' ? preco : Number(preco);
  const duracaoNumero = typeof duracao_horas === 'number'
    ? duracao_horas
    : Number(duracao_horas);

  if (
    typeof nome !== 'string' || !nome.trim() || nome.trim().length > 120 ||
    (categoria != null && (typeof categoria !== 'string' || categoria.trim().length > 80)) ||
    (descricao != null && typeof descricao !== 'string') ||
    !Number.isFinite(precoNumero) || precoNumero < 0 || precoNumero > 99999999.99 ||
    !Number.isFinite(duracaoNumero) || duracaoNumero <= 0 || duracaoNumero > 999 ||
    typeof ativo !== 'boolean'
  ) {
    return null;
  }

  return {
    nome: nome.trim(),
    categoria: categoria?.trim() || null,
    descricao: descricao?.trim() || null,
    preco: precoNumero,
    duracao_horas: duracaoNumero,
    ativo
  };
};

const listarServicos = async (req, res) => {
  try {
    const servicos = await catalogoServicoModel.getAllServicos();
    return res.status(200).json(servicos);
  } catch (error) {
    console.error('Erro ao buscar serviços do catálogo:', error);
    return res.status(500).json({ error: 'Erro interno ao buscar serviços do catálogo.' });
  }
};

const adicionarServico = async (req, res) => {
  const servico = prepararServico(req.body || {});
  if (!servico) {
    return res.status(400).json({ error: 'Informe nome, preço, duração e situação válidos.' });
  }

  try {
    const novoServico = await catalogoServicoModel.createServico(servico);
    return res.status(201).json(novoServico);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Já existe um serviço com esse nome.' });
    }

    console.error('Erro ao cadastrar serviço do catálogo:', error);
    return res.status(500).json({ error: 'Erro interno ao cadastrar serviço.' });
  }
};

const editarServico = async (req, res) => {
  const { id } = req.params;
  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de serviço inválido.' });
  }

  const servico = prepararServico(req.body || {});
  if (!servico) {
    return res.status(400).json({ error: 'Informe nome, preço, duração e situação válidos.' });
  }

  try {
    const servicoAtualizado = await catalogoServicoModel.updateServico(id, servico);
    if (!servicoAtualizado) {
      return res.status(404).json({ error: 'Serviço não encontrado.' });
    }

    return res.status(200).json(servicoAtualizado);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'Já existe um serviço com esse nome.' });
    }

    console.error('Erro ao editar serviço do catálogo:', error);
    return res.status(500).json({ error: 'Erro interno ao editar serviço.' });
  }
};

module.exports = {
  listarServicos,
  adicionarServico,
  editarServico
};
