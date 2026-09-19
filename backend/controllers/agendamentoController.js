const agendamentoModel = require('../models/agendamentoModel');

const listarAgendamentos = async (req, res) => {
  try {
    const agendamentos = await agendamentoModel.getAllAgendamentos();
    res.status(200).json(agendamentos);
  } catch (error) {
    console.error("Erro ao buscar agendamentos:", error);
    res.status(500).json({ error: "Erro interno ao buscar agendamentos" });
  }
};

const adicionarAgendamento = async (req, res) => {
  const { cliente_id, veiculo_id, mecanico_id, detalhes_tecnicos, data_hora } = req.body;
  try {
    const novoAgendamento = await agendamentoModel.createAgendamento(
      cliente_id, veiculo_id, mecanico_id, detalhes_tecnicos, data_hora
    );
    res.status(201).json(novoAgendamento);
  } catch (error) {
    console.error("Erro ao cadastrar agendamento:", error);
    res.status(500).json({ error: "Erro interno ao cadastrar agendamento" });
  }
};

module.exports = { listarAgendamentos, adicionarAgendamento };