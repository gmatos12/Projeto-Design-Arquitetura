import { useEffect, useState } from 'react';
import './Dashboard.css';

const API_URL = 'http://localhost:3000/api';
const diasDaSemana = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const statusDisponiveis = ['AGENDADO', 'EM ANDAMENTO', 'FINALIZADO'];

const chaveDaData = (data) => {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
};

const dataDoAgendamento = (agendamento) => new Date(agendamento.data_hora);

const formatarHora = (data) => data.toLocaleTimeString('pt-BR', {
  hour: '2-digit',
  minute: '2-digit'
});

function Dashboard() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [mesVisivel, setMesVisivel] = useState(() => new Date());
  const [carregando, setCarregando] = useState(true);
  const [atualizandoStatusId, setAtualizandoStatusId] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const carregarAgenda = async () => {
      try {
        const [resAgendamentos, resVeiculos] = await Promise.all([
          fetch(`${API_URL}/agendamentos`),
          fetch(`${API_URL}/veiculos`)
        ]);

        if (!resAgendamentos.ok || !resVeiculos.ok) {
          throw new Error('Não foi possível carregar a agenda.');
        }

        const [dadosAgendamentos, dadosVeiculos] = await Promise.all([
          resAgendamentos.json(),
          resVeiculos.json()
        ]);

        setAgendamentos(dadosAgendamentos);
        setVeiculos(dadosVeiculos);
      } catch (error) {
        setErro(error.message || 'Erro ao carregar os agendamentos.');
      } finally {
        setCarregando(false);
      }
    };

    carregarAgenda();
  }, []);

  const hoje = new Date();
  const chaveHoje = chaveDaData(hoje);
  const agendamentosAtivos = agendamentos.filter(
    agendamento => agendamento.status !== 'FINALIZADO'
  );
  const agendamentosHoje = agendamentosAtivos
    .filter(agendamento => chaveDaData(dataDoAgendamento(agendamento)) === chaveHoje)
    .sort((a, b) => dataDoAgendamento(a) - dataDoAgendamento(b));

  const agendamentosPorDia = agendamentosAtivos.reduce((grupos, agendamento) => {
    const data = dataDoAgendamento(agendamento);
    if (Number.isNaN(data.getTime())) return grupos;

    const chave = chaveDaData(data);
    grupos[chave] = [...(grupos[chave] || []), agendamento];
    return grupos;
  }, {});

  const primeiroDiaDoMes = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth(), 1);
  const deslocamentoInicio = (primeiroDiaDoMes.getDay() + 6) % 7;
  const totalDias = new Date(mesVisivel.getFullYear(), mesVisivel.getMonth() + 1, 0).getDate();
  const totalCelulas = Math.ceil((deslocamentoInicio + totalDias) / 7) * 7;
  const inicioCalendario = new Date(
    mesVisivel.getFullYear(),
    mesVisivel.getMonth(),
    1 - deslocamentoInicio
  );
  const diasDoCalendario = Array.from({ length: totalCelulas }, (_, indice) =>
    new Date(inicioCalendario.getFullYear(), inicioCalendario.getMonth(), inicioCalendario.getDate() + indice)
  );

  const alterarMes = (quantidade) => {
    setMesVisivel(dataAtual => new Date(
      dataAtual.getFullYear(),
      dataAtual.getMonth() + quantidade,
      1
    ));
  };

  const formatarData = (valor) => new Date(valor).toLocaleDateString('pt-BR');

  const obterVeiculo = (agendamento) => {
    const veiculo = veiculos.find(item => String(item.id) === String(agendamento.veiculo_id));
    return veiculo ? `${veiculo.marca} ${veiculo.modelo}` : 'Não informado';
  };

  const atualizarStatus = async (agendamento, status) => {
    setErro('');
    setAtualizandoStatusId(agendamento.id);

    try {
      const resposta = await fetch(`${API_URL}/agendamentos/${agendamento.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(dados.error || 'Não foi possível atualizar o status.');
      }

      setAgendamentos(atuais => atuais.map(item =>
        item.id === agendamento.id ? { ...item, status: dados.status } : item
      ));
    } catch (error) {
      setErro(error.message || 'Erro ao atualizar status.');
    } finally {
      setAtualizandoStatusId(null);
    }
  };

  return (
    <div className="dashboard-view">
      <section className="panel-box dashboard-panel">
        <div className="dashboard-panel-heading">
          <div>
            <h2>Agendamentos de Hoje</h2>
            <p>{hoje.toLocaleDateString('pt-BR', {
              weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
            })}</p>
          </div>
          <span className="dashboard-count">{agendamentosHoje.length} serviços</span>
        </div>

        {erro && <p className="dashboard-message error">{erro}</p>}

        <div className="today-table-scroll">
          <table className="today-table">
            <thead>
              <tr>
                <th>Hora</th>
                <th>Cliente</th>
                <th>Veículo</th>
                <th>Serviço</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                <tr><td colSpan="5" className="dashboard-empty">Carregando agendamentos...</td></tr>
              ) : agendamentosHoje.length === 0 ? (
                <tr><td colSpan="5" className="dashboard-empty">Nenhum agendamento para hoje.</td></tr>
              ) : agendamentosHoje.map(agendamento => (
                <tr key={agendamento.id}>
                  <td className="today-time">{formatarHora(dataDoAgendamento(agendamento))}</td>
                  <td>{agendamento.cliente_nome || 'Cliente removido'}</td>
                  <td>{obterVeiculo(agendamento)}</td>
                  <td>{agendamento.detalhes_tecnicos || 'Serviço não informado'}</td>
                  <td>
                    <select
                      className={`dashboard-status-select status-${(agendamento.status || 'AGENDADO').toLowerCase().replaceAll(' ', '-')}`}
                      aria-label={`Status do agendamento de ${agendamento.cliente_nome || 'cliente'}`}
                      value={agendamento.status || 'AGENDADO'}
                      onChange={event => atualizarStatus(agendamento, event.target.value)}
                      disabled={atualizandoStatusId === agendamento.id}
                    >
                      {statusDisponiveis.map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel-box dashboard-panel calendar-panel">
        <div className="calendar-heading">
          <div>
            <h2>Calendário da Oficina</h2>
            <p>Agendamentos organizados por data</p>
          </div>
          <div className="calendar-controls">
            <button type="button" onClick={() => alterarMes(-1)} aria-label="Mês anterior">
              Anterior
            </button>
            <strong>{mesVisivel.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</strong>
            <button type="button" onClick={() => alterarMes(1)} aria-label="Próximo mês">
              Próximo
            </button>
          </div>
        </div>

        <div className="calendar-scroll">
          <div className="calendar-grid">
            {diasDaSemana.map(dia => (
              <div key={dia} className="calendar-weekday">{dia}</div>
            ))}

            {diasDoCalendario.map(data => {
              const chave = chaveDaData(data);
              const eventos = agendamentosPorDia[chave] || [];
              const doMesAtual = data.getMonth() === mesVisivel.getMonth();
              const ehHoje = chave === chaveHoje;

              return (
                <div
                  key={chave}
                  className={`calendar-day${doMesAtual ? '' : ' outside-month'}${ehHoje ? ' today' : ''}`}
                  aria-label={`${formatarData(data)}, ${eventos.length} agendamentos`}
                >
                  <span className="calendar-day-number">{data.getDate()}</span>
                  <div className="calendar-events">
                    {eventos.slice(0, 3).map(agendamento => (
                      <div
                        key={agendamento.id}
                        className="calendar-event"
                        title={`${formatarHora(dataDoAgendamento(agendamento))} - ${agendamento.cliente_nome || 'Cliente removido'}: ${agendamento.detalhes_tecnicos || ''}`}
                      >
                        <time>{formatarHora(dataDoAgendamento(agendamento))}</time>
                        <span>{agendamento.cliente_nome || 'Cliente removido'}</span>
                      </div>
                    ))}
                    {eventos.length > 3 && (
                      <span className="calendar-more">+{eventos.length - 3} mais</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}

export default Dashboard;