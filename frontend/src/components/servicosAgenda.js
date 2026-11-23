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
  const data = new Date(valor);
  return Number.isNaN(data.getTime())
    ? 0
    : data.getHours() + data.getMinutes() / 60;
};

export const formatarHoraAgendamento = (valor) => {
  const data = new Date(valor);
  return Number.isNaN(data.getTime())
    ? '--:--'
    : data.toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
};

export const dataAgendamento = (agendamento) => {
  const data = new Date(agendamento.data_hora);
  return Number.isNaN(data.getTime())
    ? String(agendamento.data_hora).slice(0, 10)
    : dataLocalISO(data);
};

export const horarioJaPassou = (dataValor, hora, agora = new Date()) => (
  dataValor < dataLocalISO(agora) ||
  (dataValor === dataLocalISO(agora) &&
    hora <= agora.getHours() + agora.getMinutes() / 60)
);

export const duracaoAgendamento = (agendamento) => {
  const duracao = Number(agendamento.servico_duracao_horas);
  return Number.isFinite(duracao) && duracao > 0 ? duracao : 1;
};

const minutosUteisAte = (valor) => {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return null;

  const diasDesdeSegunda = Math.floor(
    (Date.UTC(data.getFullYear(), data.getMonth(), data.getDate()) - Date.UTC(1970, 0, 5)) /
      86400000
  );
  const semanasCompletas = Math.floor(diasDesdeSegunda / 7);
  const diaDaSemana = diasDesdeSegunda - semanasCompletas * 7;
  const minutosPorDia = diaDaSemana < 5 ? 600 : diaDaSemana === 5 ? 240 : 0;
  const minutosAntesDoDia = Array.from({ length: diaDaSemana }, (_, indice) =>
    indice < 5 ? 600 : indice === 5 ? 240 : 0
  ).reduce((total, minutos) => total + minutos, 0);
  const minutosNoDia = data.getHours() * 60 + data.getMinutes() + data.getSeconds() / 60 - 480;

  return semanasCompletas * 3240 + minutosAntesDoDia
    + Math.max(0, Math.min(minutosPorDia, minutosNoDia));
};

export const sobrepoeHorario = (dataValor, hora, duracao, agendamento) => {
  const inicioNovo = minutosUteisAte(
    `${dataValor}T${String(hora).padStart(2, '0')}:00:00`
  );
  const inicioExistente = minutosUteisAte(agendamento.data_hora);

  if (inicioNovo === null || inicioExistente === null) return false;

  const fimNovo = inicioNovo + duracao * 60;
  const fimExistente = inicioExistente + duracaoAgendamento(agendamento) * 60;
  return inicioNovo < fimExistente && fimNovo > inicioExistente;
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
    hora < 8 ||
    hora >= horaFechamento ||
    (dataValor === dataLocalISO(agora) && hora <= horaAtual)
  ) {
    return false;
  }

  return !agendamentos.some(agendamento =>
    STATUS_ATIVOS.includes(agendamento.status) &&
    agendamento.id !== idEditando &&
    sobrepoeHorario(dataValor, hora, duracao, agendamento)
  );
};
