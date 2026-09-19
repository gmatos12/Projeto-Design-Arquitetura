const clienteModel = require('../models/clienteModel');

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
  const { nome, cpf, email, telefone } = req.body;
  try {
    const novoCliente = await clienteModel.createCliente(nome, cpf, email, telefone);
    res.status(201).json(novoCliente);
  } catch (error) {
    console.error("Erro ao cadastrar cliente:", error);
    res.status(500).json({ error: "Erro interno ao cadastrar cliente" });
  }
};

module.exports = { listarClientes, adicionarCliente };