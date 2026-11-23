import { useCallback, useEffect, useState } from 'react';
import AtendimentoModal from './AtendimentoModal.jsx';
import { filtrarOrdensServico } from './filtroOrdensServico.js';
import './OrdensServico.css';

const API = '/api';
const FILTROS_SITUACAO = [
  { valor: 'TODAS', rotulo: 'Todas as situações' },
  { valor: 'AGENDADO', rotulo: 'Abertas' },
  { valor: 'EM ANDAMENTO', rotulo: 'Em andamento' }
];

const formatarValor = (valor) => Number(valor || 0).toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

const rotuloSituacao = (status) => status === 'AGENDADO' ? 'Aberta' : 'Em andamento';

function OrdensServico() {
  const [ordens, setOrdens] = useState([]);
  const [mecanicos, setMecanicos] = useState([]);
  const [filtroSituacao, setFiltroSituacao] = useState('TODAS');
  const [busca, setBusca] = useState('');
  const [ordemSelecionada, setOrdemSelecionada] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  const carregarOrdens = useCallback(async () => {
    try {
      const [respostaOrdens, respostaMecanicos] = await Promise.all([
        fetch(`${API}/agendamentos/ordens-servico`),
        fetch(`${API}/mecanicos`)
      ]);

      if (!respostaOrdens.ok || !respostaMecanicos.ok) {
        throw new Error('Não foi possível carregar as ordens de serviço.');
      }

      const [dadosOrdens, dadosMecanicos] = await Promise.all([
        respostaOrdens.json(),
        respostaMecanicos.json()
      ]);
      if (!Array.isArray(dadosOrdens) || !Array.isArray(dadosMecanicos)) {
        throw new Error('O servidor retornou dados inválidos para as ordens de serviço.');
      }

      setOrdens(dadosOrdens);
      setMecanicos(dadosMecanicos);
      setErro('');
    } catch (error) {
      setErro(error.message || 'Erro de conexão ao carregar as ordens de serviço.');
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    carregarOrdens();
  }, [carregarOrdens]);

  const ordensFiltradas = filtrarOrdensServico(ordens, filtroSituacao, busca);

  return (
    <section className="ordens-servico">
      <header className="ordens-servico-cabecalho">
        <div>
          <h2>Ordens de Serviço</h2>
          <p>Atendimentos registrados pela oficina</p>
        </div>
        <div className="ordens-servico-controles">
          <label className="ordens-servico-busca" htmlFor="busca-ordens-servico">
            <span className="visually-hidden">Buscar ordens pelo nome do cliente ou placa do veículo</span>
            <input
              id="busca-ordens-servico"
              type="search"
              value={busca}
              onChange={event => setBusca(event.target.value)}
              placeholder="Buscar por cliente ou placa"
            />
          </label>
          <label className="ordens-servico-filtro" htmlFor="filtro-situacao-os">
            <span className="visually-hidden">Filtrar ordens por situação</span>
            <select
              id="filtro-situacao-os"
              value={filtroSituacao}
              onChange={event => setFiltroSituacao(event.target.value)}
            >
              {FILTROS_SITUACAO.map(filtro => (
                <option key={filtro.valor} value={filtro.valor}>{filtro.rotulo}</option>
              ))}
            </select>
          </label>
        </div>
      </header>

      {erro && (
        <div className="ordens-servico-mensagem" role="alert">
          <span>{erro}</span>
          <button type="button" onClick={carregarOrdens}>Tentar novamente</button>
        </div>
      )}

      <div className="ordens-servico-lista">
        {carregando ? (
          <p className="ordens-servico-vazio">Carregando ordens de serviço...</p>
        ) : ordensFiltradas.length === 0 ? (
          <p className="ordens-servico-vazio">
            {ordens.length > 0 && (busca.trim() || filtroSituacao !== 'TODAS')
              ? 'Nenhuma ordem corresponde aos filtros selecionados.'
              : filtroSituacao === 'TODAS'
                ? 'Nenhuma ordem de serviço aberta ou em andamento.'
                : `Nenhuma ordem ${filtroSituacao === 'AGENDADO' ? 'aberta' : 'em andamento'}.`}
          </p>
        ) : ordensFiltradas.map(ordem => (
          <article className="ordem-servico-card" key={ordem.id}>
            <div className="ordem-servico-identificacao">
              <div>
                <h3>
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M8 4h8l1 2h2v14H5V6h2l1-2Z" />
                    <path d="M9 4v4h6V4M8 12h8M8 16h6" />
                  </svg>
                  {ordem.veiculo_placa
                    ? `${ordem.veiculo_placa} · ${ordem.veiculo_nome}`
                    : ordem.veiculo_nome || 'Veículo não informado'}
                </h3>
                <p>
                  {ordem.cliente_nome || 'Cliente removido'}
                  {ordem.servico_nome ? ` · ${ordem.servico_nome}` : ''}
                </p>
              </div>
              <span className={`ordem-servico-status status-${ordem.status === 'AGENDADO' ? 'aberta' : 'andamento'}`}>
                {rotuloSituacao(ordem.status)}
              </span>
            </div>

            {ordem.detalhes_tecnicos && (
              <p className="ordem-servico-diagnostico">{ordem.detalhes_tecnicos}</p>
            )}

            <div className="ordem-servico-resumo">
              <p>
                Mecânico: <strong>{ordem.mecanico_nome || 'Não definido'}</strong>
                <span aria-hidden="true"> · </span>
                Peças: <strong>{ordem.quantidade_pecas}</strong>
              </p>
              <strong className="ordem-servico-total">{formatarValor(ordem.total_atendimento)}</strong>
            </div>

            <div className="ordem-servico-acoes">
              <button type="button" onClick={() => setOrdemSelecionada(ordem)}>
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m14 6 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" />
                </svg>
                Editar Atendimento
              </button>
            </div>
          </article>
        ))}
      </div>

      {ordemSelecionada && (
        <AtendimentoModal
          agendamento={ordemSelecionada}
          mecanicos={mecanicos}
          onClose={() => setOrdemSelecionada(null)}
          onSaved={carregarOrdens}
        />
      )}
    </section>
  );
}

export default OrdensServico;
