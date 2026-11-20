const pool = require('../db');

const SERVICOS_PADRAO = [
  {
    nome: 'Alinhamento e Balanceamento',
    categoria: 'Suspensão',
    descricao: 'Alinhamento completo e balanceamento das quatro rodas.',
    preco: 150,
    duracao_horas: 1
  },
  {
    nome: 'Diagnóstico de Injeção Eletrônica',
    categoria: 'Elétrica',
    descricao: 'Leitura de erros, teste de sensores e bicos injetores.',
    preco: 250,
    duracao_horas: 1
  },
  {
    nome: 'Revisão Geral Preventiva',
    categoria: 'Manutenção',
    descricao: 'Check-up completo: suspensão, freios, fluidos e correias.',
    preco: 890,
    duracao_horas: 1
  },
  {
    nome: 'Revisão de Freios',
    categoria: 'Freios',
    descricao: 'Inspeção e troca de pastilhas, discos e fluido de freio.',
    preco: 320,
    duracao_horas: 1
  },
  {
    nome: 'Troca de Correia Dentada',
    categoria: 'Motor',
    descricao: 'Substituição da correia dentada, tensores e polias.',
    preco: 680,
    duracao_horas: 1
  },
  {
    nome: 'Troca de Óleo e Filtros',
    categoria: 'Manutenção',
    descricao: 'Troca de óleo do motor, filtro de óleo e filtro de ar.',
    preco: 180,
    duracao_horas: 1
  }
];

const getAllServicos = async () => {
  const result = await pool.query(
    'SELECT * FROM servicos_catalogo ORDER BY nome ASC'
  );
  return result.rows;
};

const createServico = async (servico) => {
  const { nome, categoria, descricao, preco, duracao_horas, ativo } = servico;
  const result = await pool.query(
    `INSERT INTO servicos_catalogo
      (nome, categoria, descricao, preco, duracao_horas, ativo)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [nome, categoria, descricao, preco, duracao_horas, ativo]
  );
  return result.rows[0];
};

const updateServico = async (id, servico) => {
  const { nome, categoria, descricao, preco, duracao_horas, ativo } = servico;
  const result = await pool.query(
    `UPDATE servicos_catalogo
     SET nome = $1, categoria = $2, descricao = $3,
         preco = $4, duracao_horas = $5, ativo = $6
     WHERE id = $7
     RETURNING *`,
    [nome, categoria, descricao, preco, duracao_horas, ativo, id]
  );
  return result.rows[0];
};

const seedServicosPadrao = async () => {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const existentes = await client.query(
      'SELECT EXISTS (SELECT 1 FROM servicos_catalogo) AS possui_servicos'
    );

    if (!existentes.rows[0].possui_servicos) {
      for (const servico of SERVICOS_PADRAO) {
        await client.query(
          `INSERT INTO servicos_catalogo
            (nome, categoria, descricao, preco, duracao_horas, ativo)
           VALUES ($1, $2, $3, $4, $5, TRUE)`,
          [
            servico.nome,
            servico.categoria,
            servico.descricao,
            servico.preco,
            servico.duracao_horas
          ]
        );
      }
    }

    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getAllServicos,
  createServico,
  updateServico,
  seedServicosPadrao
};
