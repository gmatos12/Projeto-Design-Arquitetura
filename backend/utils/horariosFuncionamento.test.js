const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { horariosSeSobrepoem } = require('./horariosFuncionamento');

describe('conflitos durante o horário de funcionamento', () => {
  it('permite horários adjacentes no mesmo dia', () => {
    assert.equal(
      horariosSeSobrepoem('2026-11-23T08:00', 1, '2026-11-23 09:00:00', 1),
      false
    );
  });

  it('detecta conflito quando a duração atravessa a noite', () => {
    assert.equal(
      horariosSeSobrepoem('2026-11-23T17:00', 2, '2026-11-24 08:00:00', 1),
      true
    );
  });

  it('conta somente horas úteis ao atravessar o fim de semana', () => {
    assert.equal(
      horariosSeSobrepoem('2026-11-28T11:00', 2, '2026-11-30 08:00:00', 1),
      true
    );
    assert.equal(
      horariosSeSobrepoem('2026-11-28T11:00', 1, '2026-11-30 08:00:00', 1),
      false
    );
  });

  it('permite que um serviço longo termine antes do próximo horário', () => {
    assert.equal(
      horariosSeSobrepoem('2026-11-23T08:00', 72, '2026-12-01 15:00:00', 1),
      true
    );
    assert.equal(
      horariosSeSobrepoem('2026-11-23T08:00', 72, '2026-12-01 16:00:00', 1),
      false
    );
  });
});
