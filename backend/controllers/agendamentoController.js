const agendamentoModel = require('../models/agendamentoModel');

const validarId = (id) => /^[1-9]\d*$/.test(String(id));

const prepararAgendamento = ({
  cliente_id,
  veiculo_id,
  mecanico_id,
  servico_catalogo_id,
  detalhes_tecnicos,
  data_hora
}) => {
  const clienteId = Number(cliente_id);
  const veiculoId = Number(veiculo_id);
  const mecanicoId = mecanico_id == null || mecanico_id === '' ? null : Number(mecanico_id);
  const servicoId = servico_catalogo_id == null || servico_catalogo_id === ''
    ? null
    : Number(servico_catalogo_id);
  const data = typeof data_hora === 'string'
    ? /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::\d{2})?$/.exec(data_hora)
    : null;

  if (
    !Number.isInteger(clienteId) || clienteId <= 0 ||
    !Number.isInteger(veiculoId) || veiculoId <= 0 ||
    (mecanicoId !== null && (!Number.isInteger(mecanicoId) || mecanicoId <= 0)) ||
    (servicoId !== null && (!Number.isInteger(servicoId) || servicoId <= 0)) ||
    typeof detalhes_tecnicos !== 'string' ||
    (servicoId === null && !detalhes_tecnicos.trim()) ||
    !data
  ) {
    return null;
  }

  const [ano, mes, dia, hora, minuto] = data[1].match(/\d+/g).map(Number);
  const dataValidada = new Date(ano, mes - 1, dia, hora, minuto);
  if (
    dataValidada.getFullYear() !== ano ||
    dataValidada.getMonth() !== mes - 1 ||
    dataValidada.getDate() !== dia ||
    Number.isNaN(dataValidada.getTime())
  ) {
    return null;
  }

  return {
    cliente_id: clienteId,
    veiculo_id: veiculoId,
    mecanico_id: mecanicoId,
    servico_catalogo_id: servicoId,
    detalhes_tecnicos: detalhes_tecnicos.trim(),
    data_hora: `${data[1]}:00`
  };
};

const prepararAtendimento = ({
  status,
  mecanico_id,
  mao_de_obra,
  detalhes_tecnicos,
  itens
}) => {
  const statusPermitidos = ['AGENDADO', 'EM ANDAMENTO', 'FINALIZADO'];
  const statusPecaPermitidos = ['ENCOMENDAR', 'DISPONIVEL', 'INSTALADA'];
  const mecanicoId = mecanico_id == null || mecanico_id === '' ? null : Number(mecanico_id);
  const maoDeObra = Number(mao_de_obra);

  if (
    !statusPermitidos.includes(status) ||
    (mecanicoId !== null && (!Number.isInteger(mecanicoId) || mecanicoId <= 0)) ||
    !Number.isFinite(maoDeObra) || maoDeObra < 0 || maoDeObra > 99999999.99 ||
    typeof detalhes_tecnicos !== 'string' ||
    !Array.isArray(itens) || itens.length > 100
  ) {
    return null;
  }

  const itensValidados = [];
  for (const item of itens) {
    const nome = typeof item?.nome === 'string' ? item.nome.trim() : '';
    const quantidade = Number(item?.quantidade);
    const precoUnitario = Number(item?.preco_unitario);

    if (
      !nome || nome.length > 120 ||
      !Number.isInteger(quantidade) || quantidade <= 0 || quantidade > 100000 ||
      !Number.isFinite(precoUnitario) || precoUnitario < 0 || precoUnitario > 99999999.99 ||
      !statusPecaPermitidos.includes(item.status)
    ) {
      return null;
    }

    itensValidados.push({
      nome,
      quantidade,
      preco_unitario: Math.round(precoUnitario * 100) / 100,
      status: item.status
    });
  }

  return {
    status,
    mecanico_id: mecanicoId,
    mao_de_obra: Math.round(maoDeObra * 100) / 100,
    detalhes_tecnicos: detalhes_tecnicos.trim(),
    itens: itensValidados
  };
};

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

const listarOrdensServico = async (req, res) => {
  try {
    const ordensServico = await agendamentoModel.getOrdensServico();
    return res.status(200).json(ordensServico);
  } catch (error) {
    console.error('Erro ao buscar ordens de serviço:', error);
    return res.status(500).json({ error: 'Erro ao buscar ordens de serviço.' });
  }
};

const adicionarAgendamento = async (req, res) => {
  const agendamento = prepararAgendamento(req.body || {});
  if (!agendamento) {
    return res.status(400).json({ error: 'Informe cliente, veículo, serviço e horário válidos.' });
  }

  try {
    const novoAgendamento = await agendamentoModel.createAgendamento(agendamento);
    return res.status(201).json(novoAgendamento);
  } catch (error) {
    if (error.code === 'APPOINTMENT_CONFLICT') {
      return res.status(409).json({ error: error.message });
    }
    if (error.code === 'OUTSIDE_BUSINESS_HOURS' || error.code === 'SERVICE_UNAVAILABLE') {
      return res.status(400).json({ error: error.message });
    }
    if (error.code === '23503') {
      return res.status(400).json({ error: 'Cliente, veículo, mecânico ou serviço não encontrado.' });
    }

    console.error("Erro ao cadastrar agendamento:", error);
    return res.status(500).json({ error: "Erro interno ao cadastrar agendamento" });
  }
};

const editarAgendamento = async (req, res) => {
  const { id } = req.params;
  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de agendamento inválido.' });
  }

  const agendamento = prepararAgendamento(req.body || {});
  if (!agendamento) {
    return res.status(400).json({ error: 'Informe cliente, veículo, serviço e horário válidos.' });
  }

  try {
    const agendamentoAtualizado = await agendamentoModel.updateAgendamento(id, agendamento);

    if (!agendamentoAtualizado) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }

    return res.status(200).json(agendamentoAtualizado);
  } catch (error) {
    if (error.code === 'APPOINTMENT_CONFLICT') {
      return res.status(409).json({ error: error.message });
    }
    if (error.code === 'OUTSIDE_BUSINESS_HOURS' || error.code === 'SERVICE_UNAVAILABLE') {
      return res.status(400).json({ error: error.message });
    }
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

const salvarAtendimento = async (req, res) => {
  const { id } = req.params;
  if (!validarId(id)) {
    return res.status(400).json({ error: 'ID de agendamento inválido.' });
  }

  const atendimento = prepararAtendimento(req.body || {});
  if (!atendimento) {
    return res.status(400).json({ error: 'Informe situação, mão de obra e peças válidas.' });
  }

  try {
    const atendimentoSalvo = await agendamentoModel.updateAtendimento(id, atendimento);
    if (!atendimentoSalvo) {
      return res.status(404).json({ error: 'Agendamento não encontrado.' });
    }
    return res.status(200).json(atendimentoSalvo);
  } catch (error) {
    if (error.code === '23503') {
      return res.status(400).json({ error: 'Mecânico não encontrado.' });
    }
    console.error('Erro ao salvar atendimento:', error);
    return res.status(500).json({ error: 'Erro interno ao salvar atendimento.' });
  }
};

module.exports = {
  listarAgendamentos,
  listarAgendamentosFinalizados,
  listarOrdensServico,
  adicionarAgendamento,
  editarAgendamento,
  excluirAgendamento,
  atualizarStatusAgendamento,
  salvarAtendimento
};