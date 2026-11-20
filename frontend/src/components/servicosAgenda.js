export const HORARIOS_SEMANA = Array.from({ length: 10 }, (_, indice) => 8 + indice);
export const HORARIOS_SABADO = Array.from({ length: 4 }, (_, indice) => 8 + indice);
export const STATUS_ATIVOS = ['AGENDADO', 'EM ANDAMENTO'];

export const dataLocalISO = (data) => {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
};

export const criarDataLocal = (valor) => {
  const [ano, mes, dia] = valor.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
};

export const horaDecimal = (valor) => {
  const hora = /T(\d{2}):(\d{2})/.exec(String(valor));
  return hora ? Number(hora[1]) + Number(hora[2]) / 60 : 0;
};

export const dataAgendamento = (agendamento) => String(agendamento.data_hora).slice(0, 10);

export const horarioJaPassou = (dataValor, hora, agora = new Date()) => (
  dataValor < dataLocalISO(agora) ||
  (dataValor === dataLocalISO(agora) &&
    hora <= agora.getHours() + agora.getMinutes() / 60)
);

export const duracaoAgendamento = (agendamento) => {
  const duracao = Number(agendamento.servico_duracao_horas);
  return Number.isFinite(duracao) && duracao > 0 ? duracao : 1;
};

export const sobrepoeHorario = (inicio, duracao, agendamento) => {
  const inicioExistente = horaDecimal(agendamento.data_hora);
  const fimExistente = inicioExistente + duracaoAgendamento(agendamento);
  return inicio < fimExistente && inicio + duracao > inicioExistente;
};

export const horarioPodeSerSelecionado = ({
  hora,
  dataValor,
  servicoId,
  catalogo,
  agendamentos,
  idEditando,
  agora = new Date()
}) => {
  const data = criarDataLocal(dataValor);
  const diaDaSemana = data.getDay();
  if (diaDaSemana === 0) return false;

  const servico = catalogo.find(item => String(item.id) === String(servicoId));
  const duracao = Number(servico?.duracao_horas) || 1;
  const horaFechamento = diaDaSemana === 6 ? 12 : 18;
  const horaAtual = agora.getHours() + agora.getMinutes() / 60;

  if (
    hora + duracao > horaFechamento ||
    (dataValor === dataLocalISO(agora) && hora <= horaAtual)
  ) {
    return false;
  }

  return !agendamentos.some(agendamento =>
    STATUS_ATIVOS.includes(agendamento.status) &&
    dataAgendamento(agendamento) === dataValor &&
    agendamento.id !== idEditando &&
    sobrepoeHorario(hora, duracao, agendamento)
  );
};
