import { describe, expect, it } from 'vitest';
import {
  horarioJaPassou,
  horarioPodeSerSelecionado,
  sobrepoeHorario
} from './servicosAgenda.js';

const contexto = {
  dataValor: '2026-11-23',
  catalogo: [{ id: 1, duracao_horas: 1 }],
  agendamentos: [],
  idEditando: null,
  agora: new Date('2026-11-20T08:00:00')
};

describe('scheduler availability rules', () => {
  it('marks every slot on a past day as unavailable', () => {
    const agora = new Date('2026-11-20T20:24:00');
    expect(horarioJaPassou('2026-11-19', 17, agora)).toBe(true);
    expect(horarioJaPassou('2026-11-20', 17, agora)).toBe(true);
  });

  it('marks elapsed hours today unavailable but keeps future hours available', () => {
    const agora = new Date('2026-11-20T09:30:00');
    expect(horarioJaPassou('2026-11-20', 9, agora)).toBe(true);
    expect(horarioJaPassou('2026-11-20', 10, agora)).toBe(false);
    expect(horarioJaPassou('2026-11-21', 8, agora)).toBe(false);
  });

  it('rejects Sunday and service times that exceed closing hours', () => {
    expect(horarioPodeSerSelecionado({
      ...contexto,
      dataValor: '2026-11-22',
      hora: 10,
      servicoId: 1
    })).toBe(false);
    expect(horarioPodeSerSelecionado({
      ...contexto,
      hora: 17,
      servicoId: 1,
      catalogo: [{ id: 1, duracao_horas: 2 }]
    })).toBe(false);
  });

  it('rejects a time that has already passed today', () => {
    expect(horarioPodeSerSelecionado({
      ...contexto,
      dataValor: '2026-11-20',
      hora: 8,
      servicoId: 1
    })).toBe(false);
  });

  it('rejects overlapping active appointments and permits adjacent bookings', () => {
    const agendamento = {
      id: 12,
      status: 'AGENDADO',
      data_hora: '2026-11-23T10:00:00',
      servico_duracao_horas: 2
    };
    const agendamentos = [agendamento];

    expect(horarioPodeSerSelecionado({
      ...contexto,
      hora: 11,
      servicoId: 1,
      agendamentos
    })).toBe(false);
    expect(horarioPodeSerSelecionado({
      ...contexto,
      hora: 12,
      servicoId: 1,
      agendamentos
    })).toBe(true);
  });

  it('uses service duration to detect overlap boundaries', () => {
    const agendamento = {
      data_hora: '2026-11-23T10:00:00',
      servico_duracao_horas: 2
    };

    expect(sobrepoeHorario(9, 1, agendamento)).toBe(false);
    expect(sobrepoeHorario(9, 2, agendamento)).toBe(true);
    expect(sobrepoeHorario(12, 1, agendamento)).toBe(false);
  });
});
