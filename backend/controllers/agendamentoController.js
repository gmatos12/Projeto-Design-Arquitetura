const agendamentoModel = require('../models/agendamentoModel');

const validarId = (id) => /^[1-9]\d*$/.test(String(id));

const listarAgendamentos = async (req, res) => {
  try {
    const agendamentos = await agendamentoModel.getAllAgendamentos();
    res.status(200).json(agendamentos);
  } catch (error) {
    console.error("Erro ao buscar agendamentos:", error);
    res.status(500).json({ error: "Erro interno ao buscar agendamentos" });
  }
};

const listarAgendamentosFinalizados = async (req, res) => {
  try {
    const agendamentos = await agendamentoModel.getAgendamentosFinalizados();
    return res.status(200).json(agendamentos);
  } catch (error) {
    console.error('Erro ao buscar agendamentos finalizados:', error);
    return res.status(500).json({ error: 'Erro ao buscar serviços finalizados.' });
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

const editarAgendamento = async (req, res) => {
  const { id } = req.params;
  const {
    cliente_id,
    veiculo_id,
    mecanico_id,
    detalhes_tecnicos,
    data_hora
  } = req.body || {};

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de agendamento inválido.' });
  }

  const clienteId = Number(cliente_id);
  const veiculoId = Number(veiculo_id);
  const mecanicoId = Number(mecanico_id);

  if (
    !Number.isInteger(clienteId) || clienteId <= 0 ||
    !Number.isInteger(veiculoId) || veiculoId <= 0 ||
    !Number.isInteger(mecanicoId) || mecanicoId <= 0 ||
    typeof detalhes_tecnicos !== 'string' || !detalhes_tecnicos.trim() ||
    !data_hora || Number.isNaN(Date.parse(data_hora))
  ) {
    return res.status(400).json({ error: 'Informe cliente, veículo, mecânico, detalhes e data válidos.' });
  }

  try {
    const agendamento = await agendamentoModel.updateAgendamento(
      id,
      clienteId,
      veiculoId,
      mecanicoId,
      detalhes_tecnicos.trim(),
      data_hora
    );

    if (!agendamento) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }

    return res.status(200).json(agendamento);
  } catch (error) {
    if (error.code === '23503') {
      return res.status(400).json({ error: 'Cliente, veículo ou mecânico não encontrado.' });
    }

    console.error('Erro ao editar agendamento:', error);
    return res.status(500).json({ error: 'Erro interno ao editar agendamento.' });
  }
};

const excluirAgendamento = async (req, res) => {
  const { id } = req.params;

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de agendamento inválido.' });
  }

  try {
    const agendamento = await agendamentoModel.deleteAgendamento(id);

    if (!agendamento) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }

    return res.status(200).json({ message: 'Agendamento excluído com sucesso.' });
  } catch (error) {
    console.error('Erro ao excluir agendamento:', error);
    return res.status(500).json({ error: 'Erro interno ao excluir agendamento.' });
  }
};

const atualizarStatusAgendamento = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const statusPermitidos = ['AGENDADO', 'EM ANDAMENTO', 'FINALIZADO'];

  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de agendamento inválido.' });
  }

  if (!statusPermitidos.includes(status)) {
    return res.status(400).json({ error: 'Status inválido.' });
  }

  try {
    const agendamento = await agendamentoModel.updateAgendamentoStatus(id, status);

    if (!agendamento) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }

    return res.status(200).json(agendamento);
  } catch (error) {
    console.error('Erro ao atualizar status do agendamento:', error);
    return res.status(500).json({ error: 'Erro ao atualizar status do agendamento.' });
  }
};

module.exports = {
  listarAgendamentos,
  listarAgendamentosFinalizados,
  adicionarAgendamento,
  editarAgendamento,
  excluirAgendamento,
  atualizarStatusAgendamento
};