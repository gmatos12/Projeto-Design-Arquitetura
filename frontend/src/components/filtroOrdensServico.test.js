import { describe, expect, it } from 'vitest';
import { filtrarOrdensServico } from './filtroOrdensServico.js';

const ordens = [
  { id: 1, status: 'AGENDADO', cliente_nome: 'João da Silva', veiculo_placa: 'ABC1D23' },
  { id: 2, status: 'EM ANDAMENTO', cliente_nome: 'Maria Souza', veiculo_placa: 'XYZ-9876' }
];

describe('busca e filtro de ordens de serviço', () => {
  it('busca parte do nome sem diferenciar maiúsculas ou acentos', () => {
    expect(filtrarOrdensServico(ordens, 'TODAS', 'JOAO').map(ordem => ordem.id))
      .toEqual([1]);
  });

  it('busca placa ignorando espaços e pontuação', () => {
    expect(filtrarOrdensServico(ordens, 'TODAS', 'xyz 9876').map(ordem => ordem.id))
      .toEqual([2]);
  });

  it('combina a busca com o filtro de situação', () => {
    expect(filtrarOrdensServico(ordens, 'AGENDADO', 'jo').map(ordem => ordem.id))
      .toEqual([1]);
    expect(filtrarOrdensServico(ordens, 'AGENDADO', 'xyz')).toEqual([]);
  });
});
