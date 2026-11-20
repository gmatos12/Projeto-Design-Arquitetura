const clienteModel = require('../models/clienteModel');

const validarId = (id) => /^[1-9]\d*$/.test(String(id));

// Controlador para listar clientes
const listarClientes = async (req, res) => {
  try {
    const clientes = await clienteModel.getAllClientes();
    res.status(200).json(clientes);
  } catch (error) {
    console.error("Erro ao buscar clientes:", error);
    res.status(500).json({ error: "Erro interno ao buscar clientes" });
  }
};

// Controlador para criar cliente
const adicionarCliente = async (req, res) => {
  const { nome, cpf, email, telefone, endereco, observacoes } = req.body || {};

  if (![nome, cpf, telefone].every(value => typeof value === 'string' && value.trim()) ||
      (email != null && typeof email !== 'string') ||
      (endereco != null && typeof endereco !== 'string') ||
      (observacoes != null && typeof observacoes !== 'string')) {
    return res.status(400).json({ error: 'Informe nome, CPF e telefone válidos.' });
  }

  try {
    const novoCliente = await clienteModel.createCliente(
      nome.trim(),
      cpf.trim(),
      email?.trim() || null,
      telefone.trim(),
      endereco?.trim() || null,
      observacoes?.trim() || null
    );
    res.status(201).json(novoCliente);
  } catch (error) {
    console.error("Erro ao cadastrar cliente:", error);
    res.status(500).json({ error: "Erro interno ao cadastrar cliente" });
  }
};

const editarCliente = async (req, res) => {
  const { id } = req.params;
  const { nome, cpf, email, telefone, endereco, observacoes } = req.body || {};

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de cliente inválido.' });
  }

  if (![nome, cpf, telefone].every(value => typeof value === 'string' && value.trim()) ||
      (email != null && typeof email !== 'string') ||
      (endereco != null && typeof endereco !== 'string') ||
      (observacoes != null && typeof observacoes !== 'string')) {
    return res.status(400).json({ error: 'Informe nome, CPF e telefone válidos.' });
  }

  try {
    const cliente = await clienteModel.updateCliente(
      id,
      nome.trim(),
      cpf.trim(),
      email?.trim() || null,
      telefone.trim(),
      endereco?.trim() || null,
      observacoes?.trim() || null
    );

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado.' });
    }

    return res.status(200).json(cliente);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(409).json({ error: 'CPF ou e-mail já cadastrado.' });
    }

    console.error('Erro ao editar cliente:', error);
    return res.status(500).json({ error: 'Erro interno ao editar cliente.' });
  }
};

const excluirCliente = async (req, res) => {
  const { id } = req.params;

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de cliente inválido.' });
  }

  try {
    const cliente = await clienteModel.deleteCliente(id);

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado.' });
    }

    return res.status(200).json({ message: 'Cliente excluído com sucesso.' });
  } catch (error) {
    if (error.code === '23503') {
      return res.status(409).json({
        error: 'Não é possível excluir um cliente vinculado a agendamentos.'
      });
    }

    console.error('Erro ao excluir cliente:', error);
    return res.status(500).json({ error: 'Erro interno ao excluir cliente.' });
  }
};

module.exports = {
  listarClientes,
  adicionarCliente,
  editarCliente,
  excluirCliente
};