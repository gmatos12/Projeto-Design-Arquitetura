const normalizarTexto = (valor) => String(valor ?? '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLocaleLowerCase('pt-BR')
  .trim();

const normalizarPlaca = (valor) => normalizarTexto(valor).replace(/[^a-z0-9]/g, '');

export const filtrarOrdensServico = (ordens, filtroSituacao, busca) => {
  const buscaNormalizada = normalizarTexto(busca);
  const buscaPlaca = normalizarPlaca(busca);

  return ordens.filter((ordem) => {
    const situacaoCorresponde = filtroSituacao === 'TODAS'
      || ordem.status === filtroSituacao;
    const buscaCorresponde = !buscaNormalizada
      || normalizarTexto(ordem.cliente_nome).includes(buscaNormalizada)
      || Boolean(buscaPlaca && normalizarPlaca(ordem.veiculo_placa).includes(buscaPlaca));

    return situacaoCorresponde && buscaCorresponde;
  });
};
