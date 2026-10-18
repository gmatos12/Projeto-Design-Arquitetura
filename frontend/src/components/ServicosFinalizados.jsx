import { useEffect, useState } from 'react';
import './ServicosFinalizados.css';

const API_URL = 'http://localhost:3000/api/agendamentos/finalizados';

function ServicosFinalizados() {
  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    const carregarFinalizados = async () => {
      try {
        const resposta = await fetch(API_URL);
        const dados = await resposta.json();

        if (!resposta.ok) {
          throw new Error(dados.error || 'Não foi possível carregar os serviços finalizados.');
        }

        setAgendamentos(dados);
      } catch (error) {
        setErro(error.message || 'Erro ao carregar os serviços finalizados.');
      } finally {
        setCarregando(false);
      }
    };

    carregarFinalizados();
  }, []);

  return (
    <section className="panel-box finalizados-panel">
      <div className="finalizados-heading">
        <div>
          <h2>Serviços Finalizados</h2>
          <p>Histórico dos serviços concluídos pela oficina.</p>
        </div>
        <span className="finalizados-count">
          {agendamentos.length} {agendamentos.length === 1 ? 'serviço' : 'serviços'}
        </span>
      </div>

      {erro && <p className="finalizados-message erro">{erro}</p>}

      {carregando ? (
        <p className="finalizados-empty">Carregando serviços finalizados...</p>
      ) : agendamentos.length === 0 ? (
        <p className="finalizados-empty">Ainda não há serviços finalizados.</p>
      ) : (
        <div className="finalizados-lista">
          {agendamentos.map(agendamento => (
            <article key={agendamento.id} className="finalizado-item">
              <div className="finalizado-item-heading">
                <div>
                  <strong>{agendamento.cliente_nome || 'Cliente removido'}</strong>
                  <span className="finalizado-status">FINALIZADO</span>
                </div>
                <time dateTime={agendamento.data_hora}>
                  Agendado para {new Date(agendamento.data_hora).toLocaleString('pt-BR')}
                </time>
              </div>

              <p className="finalizado-descricao">
                {agendamento.detalhes_tecnicos || 'Serviço não informado'}
              </p>

              <div className="finalizado-detalhes">
                <span>
                  <strong>Veículo</strong>
                  {agendamento.veiculo_marca
                    ? `${agendamento.veiculo_marca} ${agendamento.veiculo_modelo} - ${agendamento.veiculo_placa}`
                    : 'Não informado'}
                </span>
                <span>
                  <strong>Mecânico</strong>
                  {agendamento.mecanico_nome || 'Não informado'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ServicosFinalizados;