const minutosUteisAte = (valor) => {
  const horario = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?$/
    .exec(String(valor));
  if (!horario) return null;

  const [, ano, mes, dia, hora, minuto, segundo = '0', fracaoSegundo = ''] = horario;
  const diasDesdeSegunda = Math.floor(
    (Date.UTC(Number(ano), Number(mes) - 1, Number(dia)) - Date.UTC(1970, 0, 5)) /
      86400000
  );
  const semanasCompletas = Math.floor(diasDesdeSegunda / 7);
  const diaDaSemana = diasDesdeSegunda - semanasCompletas * 7;
  const minutosPorDia = diaDaSemana < 5 ? 600 : diaDaSemana === 5 ? 240 : 0;
  let minutosAntesDoDia = 0;

  for (let indice = 0; indice < diaDaSemana; indice += 1) {
    minutosAntesDoDia += indice < 5 ? 600 : indice === 5 ? 240 : 0;
  }

  const segundosComFracao = Number(`${segundo}${fracaoSegundo ? `.${fracaoSegundo}` : ''}`);
  const minutosNoDia = Number(hora) * 60 + Number(minuto) + segundosComFracao / 60 - 480;

  return semanasCompletas * 3240 + minutosAntesDoDia
    + Math.max(0, Math.min(minutosPorDia, minutosNoDia));
};

const duracaoEmMinutos = (horas) => {
  const duracao = Number(horas);
  return Number.isFinite(duracao) && duracao > 0
    ? Math.round(duracao * 60)
    : 60;
};

const horariosSeSobrepoem = (
  inicioNovo,
  duracaoNova,
  inicioExistente,
  duracaoExistente
) => {
  const minutosInicioNovo = minutosUteisAte(inicioNovo);
  const minutosInicioExistente = minutosUteisAte(inicioExistente);
  if (minutosInicioNovo === null || minutosInicioExistente === null) return false;

  const minutosFimNovo = minutosInicioNovo + duracaoEmMinutos(duracaoNova);
  const minutosFimExistente = minutosInicioExistente + duracaoEmMinutos(duracaoExistente);

  return minutosInicioNovo < minutosFimExistente
    && minutosFimNovo > minutosInicioExistente;
};

module.exports = { horariosSeSobrepoem };
