import { useEffect, useState } from 'react';

const API = 'http://localhost:3000/api';

const formatarValor = (valor) => Number(valor).toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

function AtendimentoModal({ agendamento, mecanicos, onClose, onSaved }) {
  const [atendimento, setAtendimento] = useState(() => ({
    id: agendamento.id,
    tituloVeiculo: [agendamento.veiculo_placa, agendamento.veiculo_nome]
      .filter(Boolean)
      .join(' · ') || 'Veículo não informado',
    clienteServico: [agendamento.cliente_nome, agendamento.servico_nome]
      .filter(Boolean)
      .join(' · '),
    status: agendamento.status || 'AGENDADO',
    mecanicoId: String(agendamento.mecanico_id || ''),
    maoDeObra: String(agendamento.mao_de_obra ?? agendamento.servico_preco ?? 0),
    observacoes: agendamento.detalhes_tecnicos || '',
    itens: Array.isArray(agendamento.itens_atendimento)
      ? agendamento.itens_atendimento.map(item => ({
        nome: item.nome,
        quantidade: String(item.quantidade),
        preco_unitario: String(item.preco_unitario),
        status: item.status
      }))
      : []
  }));
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const overflowAnterior = document.body.style.overflow;
    const fecharComEscape = (event) => {
      if (event.key === 'Escape' && !salvando) onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', fecharComEscape);
    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener('keydown', fecharComEscape);
    };
  }, [onClose, salvando]);

  const total = Number(atendimento.maoDeObra || 0) + atendimento.itens.reduce(
    (soma, item) => soma + Number(item.quantidade || 0) * Number(item.preco_unitario || 0),
    0
  );

  const alterarCampo = (event) => {
    const { name, value } = event.target;
    setAtendimento(anterior => ({ ...anterior, [name]: value }));
  };

  const alterarPeca = (indice, campo, valor) => {
    setAtendimento(anterior => ({
      ...anterior,
      itens: anterior.itens.map((item, itemIndice) =>
        itemIndice === indice ? { ...item, [campo]: valor } : item
      )
    }));
  };

  const salvar = async (event) => {
    event.preventDefault();
    setErro('');
    setSalvando(true);

    try {
      const resposta = await fetch(`${API}/agendamentos/${atendimento.id}/atendimento`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: atendimento.status,
          mecanico_id: atendimento.mecanicoId ? Number(atendimento.mecanicoId) : null,
          mao_de_obra: Number(atendimento.maoDeObra),
          detalhes_tecnicos: atendimento.observacoes,
          itens: atendimento.itens.map(item => ({
            nome: item.nome,
            quantidade: Number(item.quantidade),
            preco_unitario: Number(item.preco_unitario),
            status: item.status
          }))
        })
      });
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível salvar o atendimento.');
      }

      onClose();
      await onSaved();
    } catch (error) {
      setErro(error.message || 'Erro ao salvar o atendimento.');
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div
      className="agenda-modal-overlay atendimento-overlay"
      onMouseDown={event => {
        if (event.target === event.currentTarget && !salvando) onClose();
      }}
    >
      <section
        className="agenda-modal atendimento-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="atendimento-modal-titulo"
      >
        <header className="agenda-modal-cabecalho">
          <div>
            <h2 id="atendimento-modal-titulo">
              Atendimento — {atendimento.tituloVeiculo}
            </h2>
            <p>{atendimento.clienteServico}</p>
          </div>
          <button
            type="button"
            className="agenda-modal-fechar"
            onClick={onClose}
            aria-label="Fechar atendimento"
            disabled={salvando}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <form className="agenda-form atendimento-form" onSubmit={salvar}>
          <div className="atendimento-conteudo">
            <div className="atendimento-dados">
              <label htmlFor="atendimento-status">
                Situação
                <select
                  id="atendimento-status"
                  name="status"
                  value={atendimento.status}
                  onChange={alterarCampo}
                >
                  <option value="AGENDADO">Aberta</option>
                  <option value="EM ANDAMENTO">Em andamento</option>
                  <option value="FINALIZADO">Finalizada</option>
                </select>
              </label>

              <label htmlFor="atendimento-mecanico">
                Mecânico responsável
                <select
                  id="atendimento-mecanico"
                  name="mecanicoId"
                  value={atendimento.mecanicoId}
                  onChange={alterarCampo}
                >
                  <option value="">Não definido</option>
                  {mecanicos
                    .filter(mecanico => mecanico.ativo !== false ||
                      String(mecanico.id) === atendimento.mecanicoId)
                    .map(mecanico => (
                      <option key={mecanico.id} value={mecanico.id}>{mecanico.nome}</option>
                    ))}
                </select>
              </label>

              <label htmlFor="atendimento-mao-de-obra">
                Mão de obra (R$)
                <input
                  id="atendimento-mao-de-obra"
                  name="maoDeObra"
                  type="number"
                  min="0"
                  step="0.01"
                  value={atendimento.maoDeObra}
                  onChange={alterarCampo}
                  required
                />
              </label>
            </div>

            <label className="atendimento-observacoes" htmlFor="atendimento-observacoes">
              Informações técnicas e observações
              <textarea
                id="atendimento-observacoes"
                name="observacoes"
                value={atendimento.observacoes}
                onChange={alterarCampo}
                rows="3"
              />
            </label>

            <section className="atendimento-pecas" aria-labelledby="atendimento-pecas-titulo">
              <div className="atendimento-secao-cabecalho">
                <h3 id="atendimento-pecas-titulo">Peças</h3>
                <button
                  type="button"
                  className="atendimento-adicionar-peca"
                  onClick={() => setAtendimento(anterior => ({
                    ...anterior,
                    itens: [...anterior.itens, {
                      nome: '',
                      quantidade: '1',
                      preco_unitario: '0',
                      status: 'ENCOMENDAR'
                    }]
                  }))}
                >
                  <span aria-hidden="true">＋</span> Adicionar peça
                </button>
              </div>

              {atendimento.itens.length === 0 ? (
                <p className="atendimento-sem-pecas">Nenhuma peça adicionada.</p>
              ) : (
                <div className="atendimento-lista-pecas">
                  {atendimento.itens.map((item, indice) => (
                    <div className="atendimento-peca" key={`${atendimento.id}-${indice}`}>
                      <label>
                        Peça
                        <input
                          type="text"
                          value={item.nome}
                          onChange={event => alterarPeca(indice, 'nome', event.target.value)}
                          maxLength="120"
                          required
                        />
                      </label>
                      <label>
                        Qtd.
                        <input
                          type="number"
                          min="1"
                          step="1"
                          value={item.quantidade}
                          onChange={event => alterarPeca(indice, 'quantidade', event.target.value)}
                          required
                        />
                      </label>
                      <label>
                        R$ un.
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.preco_unitario}
                          onChange={event => alterarPeca(indice, 'preco_unitario', event.target.value)}
                          required
                        />
                      </label>
                      <label>
                        Status
                        <select
                          value={item.status}
                          onChange={event => alterarPeca(indice, 'status', event.target.value)}
                        >
                          <option value="ENCOMENDAR">Encomendar</option>
                          <option value="DISPONIVEL">Disponível</option>
                          <option value="INSTALADA">Instalada</option>
                        </select>
                      </label>
                      <button
                        type="button"
                        className="atendimento-remover-peca"
                        onClick={() => setAtendimento(anterior => ({
                          ...anterior,
                          itens: anterior.itens.filter((_, itemIndice) => itemIndice !== indice)
                        }))}
                        aria-label={`Remover ${item.nome || 'peça'}`}
                        title="Remover peça"
                      >
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                          <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                        </svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="atendimento-total">
              <span>Total do atendimento</span>
              <strong>{formatarValor(total)}</strong>
            </div>
          </div>

          {erro && <p className="servicos-mensagem erro">{erro}</p>}

          <footer className="agenda-modal-rodape">
            <button
              type="button"
              className="agenda-btn-cancelar-modal"
              onClick={onClose}
              disabled={salvando}
            >
              Fechar
            </button>
            <button type="submit" className="agenda-btn-salvar" disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar Atendimento'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  );
}

export default AtendimentoModal;
