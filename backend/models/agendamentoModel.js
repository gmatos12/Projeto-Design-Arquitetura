const pool = require('../db');

// Busca todos os agendamentos
const getAllAgendamentos = async () => {
  const result = await pool.query(`
    SELECT
      a.*,
      c.nome AS cliente_nome,
      m.nome AS mecanico_nome,
      v.marca || ' ' || v.modelo AS veiculo_nome,
      v.placa AS veiculo_placa,
      s.nome AS servico_nome,
      s.duracao_horas AS servico_duracao_horas,
      s.preco AS servico_preco,
      a.mao_de_obra,
      COALESCE((
        SELECT json_agg(json_build_object(
          'id', ap.id,
          'nome', ap.nome,
          'quantidade', ap.quantidade,
          'preco_unitario', ap.preco_unitario,
          'status', ap.status
        ) ORDER BY ap.id)
        FROM atendimento_pecas ap
        WHERE ap.agendamento_id = a.id
      ), '[]'::json) AS itens_atendimento
    FROM agendamentos a
    LEFT JOIN clientes c ON a.cliente_id = c.id
    LEFT JOIN mecanicos m ON a.mecanico_id = m.id
    LEFT JOIN veiculos v ON a.veiculo_id = v.id
    LEFT JOIN servicos_catalogo s ON a.servico_catalogo_id = s.id
    ORDER BY a.data_hora DESC
  `);
  return result.rows;
};

const getAgendamentosFinalizados = async () => {
  const result = await pool.query(`
    SELECT
      a.*,
      c.nome AS cliente_nome,
      m.nome AS mecanico_nome,
      s.nome AS servico_nome,
      s.duracao_horas AS servico_duracao_horas,
      v.marca AS veiculo_marca,
      v.modelo AS veiculo_modelo,
      v.placa AS veiculo_placa
    FROM agendamentos a
    LEFT JOIN clientes c ON a.cliente_id = c.id
    LEFT JOIN mecanicos m ON a.mecanico_id = m.id
    LEFT JOIN servicos_catalogo s ON a.servico_catalogo_id = s.id
    LEFT JOIN veiculos v ON a.veiculo_id = v.id
    WHERE a.status = 'FINALIZADO'
    ORDER BY a.data_hora DESC
  `);
  return result.rows;
};

const getOrdensServico = async () => {
  const result = await pool.query(`
    SELECT
      a.id,
      a.status,
      a.data_hora,
      a.detalhes_tecnicos,
      a.mao_de_obra,
      a.cliente_id,
      a.veiculo_id,
      a.mecanico_id,
      a.servico_catalogo_id,
      c.nome AS cliente_nome,
      m.nome AS mecanico_nome,
      v.marca || ' ' || v.modelo AS veiculo_nome,
      v.placa AS veiculo_placa,
      s.nome AS servico_nome,
      s.preco AS servico_preco,
      COUNT(ap.id)::integer AS quantidade_pecas,
      COALESCE(a.mao_de_obra, 0) + COALESCE(SUM(ap.quantidade * ap.preco_unitario), 0) AS total_atendimento,
      COALESCE(json_agg(json_build_object(
        'id', ap.id,
        'nome', ap.nome,
        'quantidade', ap.quantidade,
        'preco_unitario', ap.preco_unitario,
        'status', ap.status
      )) FILTER (WHERE ap.id IS NOT NULL), '[]'::json) AS itens_atendimento
    FROM agendamentos a
    LEFT JOIN clientes c ON a.cliente_id = c.id
    LEFT JOIN mecanicos m ON a.mecanico_id = m.id
    LEFT JOIN veiculos v ON a.veiculo_id = v.id
    LEFT JOIN servicos_catalogo s ON a.servico_catalogo_id = s.id
    LEFT JOIN atendimento_pecas ap ON ap.agendamento_id = a.id
    WHERE a.ordem_servico_criada = TRUE
      AND a.status IN ('AGENDADO', 'EM ANDAMENTO')
    GROUP BY a.id, c.nome, m.nome, v.marca, v.modelo, v.placa, s.nome, s.preco
    ORDER BY a.data_hora DESC, a.id DESC
  `);
  return result.rows;
};

// Cria um novo agendamento
const salvarAgendamento = async (agendamento, id = null) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(
      'SELECT pg_advisory_xact_lock(hashtext($1))',
      [agendamento.data_hora.slice(0, 10)]
    );

    let duracao = 1;
    if (agendamento.servico_catalogo_id != null) {
      const servico = await client.query(
        'SELECT duracao_horas FROM servicos_catalogo WHERE id = $1 AND ativo = TRUE',
        [agendamento.servico_catalogo_id]
      );
      if (!servico.rows[0]) {
        const error = new Error('Serviço não encontrado ou inativo.');
        error.code = 'SERVICE_UNAVAILABLE';
        throw error;
      }
      duracao = Number(servico.rows[0].duracao_horas);
    }

    const dataHora = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(agendamento.data_hora);
    const diaDaSemana = new Date(
      Number(dataHora[1]),
      Number(dataHora[2]) - 1,
      Number(dataHora[3])
    ).getDay();
    const horaInicio = Number(dataHora[4]) + Number(dataHora[5]) / 60;
    const horaFechamento = diaDaSemana === 6 ? 12 : 18;

    if (
      diaDaSemana === 0 ||
      horaInicio < 8 ||
      horaInicio + duracao > horaFechamento ||
      Number(dataHora[5]) !== 0
    ) {
      const error = new Error('Horário fora do funcionamento da oficina.');
      error.code = 'OUTSIDE_BUSINESS_HOURS';
      throw error;
    }

    const conflito = await client.query(
      `SELECT a.id
       FROM agendamentos a
       LEFT JOIN servicos_catalogo s ON s.id = a.servico_catalogo_id
       WHERE a.status IN ('AGENDADO', 'EM ANDAMENTO')
         AND a.data_hora < ($1::timestamp + ($2::numeric * interval '1 hour'))
         AND (a.data_hora + (COALESCE(s.duracao_horas, 1) * interval '1 hour')) > $1::timestamp
         AND ($3::integer IS NULL OR a.id <> $3)
       LIMIT 1
       FOR UPDATE OF a`,
      [agendamento.data_hora, duracao, id]
    );

    if (conflito.rows.length) {
      const error = new Error('Esse horário já está ocupado por outro agendamento.');
      error.code = 'APPOINTMENT_CONFLICT';
      throw error;
    }

    const result = id == null
      ? await client.query(
        `INSERT INTO agendamentos
          (cliente_id, veiculo_id, mecanico_id, servico_catalogo_id, detalhes_tecnicos, mao_de_obra, data_hora)
         VALUES ($1, $2, $3, $4, $5,
           COALESCE((SELECT preco FROM servicos_catalogo WHERE id = $4), 0), $6)
         RETURNING *`,
        [
          agendamento.cliente_id,
          agendamento.veiculo_id,
          agendamento.mecanico_id,
          agendamento.servico_catalogo_id,
          agendamento.detalhes_tecnicos,
          agendamento.data_hora
        ]
      )
      : await client.query(
        `UPDATE agendamentos
         SET cliente_id = $1, veiculo_id = $2, mecanico_id = $3,
             servico_catalogo_id = $4, detalhes_tecnicos = $5, data_hora = $6
         WHERE id = $7
         RETURNING *`,
        [
          agendamento.cliente_id,
          agendamento.veiculo_id,
          agendamento.mecanico_id,
          agendamento.servico_catalogo_id,
          agendamento.detalhes_tecnicos,
          agendamento.data_hora,
          id
        ]
      );

    if (id != null && !result.rows[0]) {
      await client.query('ROLLBACK');
      return null;
    }

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

const createAgendamento = (agendamento) => salvarAgendamento(agendamento);

const updateAgendamento = (id, agendamento) => salvarAgendamento(agendamento, id);

const deleteAgendamento = async (id) => {
  const result = await pool.query(
    'DELETE FROM agendamentos WHERE id = $1 RETURNING id',
    [id]
  );
  return result.rows[0];
};

const updateAgendamentoStatus = async (id, status) => {
  const result = await pool.query(
    'UPDATE agendamentos SET status = $1 WHERE id = $2 RETURNING id, status',
    [status, id]
  );
  return result.rows[0];
};

const updateAtendimento = async (id, atendimento) => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const result = await client.query(
      `UPDATE agendamentos
       SET status = $1, mecanico_id = $2, mao_de_obra = $3,
           detalhes_tecnicos = $4, ordem_servico_criada = TRUE
       WHERE id = $5
       RETURNING id`,
      [
        atendimento.status,
        atendimento.mecanico_id,
        atendimento.mao_de_obra,
        atendimento.detalhes_tecnicos,
        id
      ]
    );

    if (!result.rows[0]) {
      await client.query('ROLLBACK');
      return null;
    }

    await client.query('DELETE FROM atendimento_pecas WHERE agendamento_id = $1', [id]);
    for (const peca of atendimento.itens) {
      await client.query(
        `INSERT INTO atendimento_pecas
          (agendamento_id, nome, quantidade, preco_unitario, status)
         VALUES ($1, $2, $3, $4, $5)`,
        [id, peca.nome, peca.quantidade, peca.preco_unitario, peca.status]
      );
    }

    await client.query('COMMIT');
    return { id: result.rows[0].id, itens_atendimento: atendimento.itens };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getAllAgendamentos,
  getAgendamentosFinalizados,
  getOrdensServico,
  createAgendamento,
  updateAgendamento,
  deleteAgendamento,
  updateAgendamentoStatus,
  updateAtendimento
};