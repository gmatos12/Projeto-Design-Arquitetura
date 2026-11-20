import { useState, useEffect } from 'react';
import './Servicos.css';

const statusDisponiveis = ['AGENDADO', 'EM ANDAMENTO', 'FINALIZADO'];

function Servicos() {
  const [clientes, setClientes] = useState([]);
  const [mecanicos, setMecanicos] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);

  // Campos do formulário
  const [clienteId, setClienteId] = useState('');
  const [veiculoId, setVeiculoId] = useState('');
  const [mecanicoId, setMecanicoId] = useState('');
  const [detalhes, setDetalhes] = useState('');
  const [dataHora, setDataHora] = useState('');
  const [idEditando, setIdEditando] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [atualizandoStatusId, setAtualizandoStatusId] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregarDados = async () => {
    try {
      // Busca clientes para preencher o campo Select
      const resClientes = await fetch('http://localhost:3000/api/clientes');
      const dadosClientes = await resClientes.json();
      setClientes(dadosClientes);

      const resMecanicos = await fetch('http://localhost:3000/api/mecanicos');
      const dadosMecanicos = await resMecanicos.json();
      setMecanicos(dadosMecanicos);

      const resVeiculos = await fetch('http://localhost:3000/api/veiculos');
      const dadosVeiculos = await resVeiculos.json();
      setVeiculos(dadosVeiculos);

      // Busca a lista de agendamentos já salvos
      const resAgendamentos = await fetch('http://localhost:3000/api/agendamentos');
      const dadosAgendamentos = await resAgendamentos.json();
      setAgendamentos(dadosAgendamentos);
    } catch (erro) {
      console.error('Erro ao carregar dados:', erro);
    }
  };

  // Carrega os dados assim que a tela abre
  useEffect(() => {
    carregarDados();
  }, []);

  const limparFormulario = () => {
    setClienteId('');
    setVeiculoId('');
    setMecanicoId('');
    setDetalhes('');
    setDataHora('');
    setIdEditando(null);
  };

  const formatarDataHoraLocal = (valor) => {
    const data = new Date(valor);
    if (Number.isNaN(data.getTime())) return '';
    const dataLocal = new Date(data.getTime() - data.getTimezoneOffset() * 60000);
    return dataLocal.toISOString().slice(0, 16);
  };

  const agendamentosAtivos = agendamentos.filter(
    agendamento => agendamento.status !== 'FINALIZADO'
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');
    setSalvando(true);

    try {
      const editando = idEditando !== null;
      const resposta = await fetch(
        editando
          ? `http://localhost:3000/api/agendamentos/${idEditando}`
          : 'http://localhost:3000/api/agendamentos',
        {
        method: editando ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente_id: Number(clienteId),
          veiculo_id: Number(veiculoId),
          mecanico_id: Number(mecanicoId),
          detalhes_tecnicos: detalhes,
          data_hora: dataHora
        })
        }
      );
      const dados = await resposta.json().catch(() => ({}));

      if (resposta.ok) {
        setSucesso(editando ? 'Agendamento atualizado com sucesso!' : 'Serviço agendado com sucesso!');
        limparFormulario();
        await carregarDados();
      } else {
        setErro(dados.error || 'Não foi possível salvar o agendamento.');
      }
    } catch (erro) {
      console.error('Erro ao enviar dados:', erro);
      setErro('Erro de conexão ao salvar o agendamento.');
    } finally {
      setSalvando(false);
    }
  };

  const editarAgendamento = (agendamento) => {
    setIdEditando(agendamento.id);
    setClienteId(String(agendamento.cliente_id || ''));
    setVeiculoId(String(agendamento.veiculo_id || ''));
    setMecanicoId(String(agendamento.mecanico_id || ''));
    setDetalhes(agendamento.detalhes_tecnicos || '');
    setDataHora(formatarDataHoraLocal(agendamento.data_hora));
    setErro('');
    setSucesso('');
  };

  const excluirAgendamento = async (agendamento) => {
    if (!window.confirm('Deseja realmente excluir este agendamento?')) return;

    setErro('');
    setSucesso('');
    setExcluindoId(agendamento.id);

    try {
      const resposta = await fetch(
        `http://localhost:3000/api/agendamentos/${agendamento.id}`,
        { method: 'DELETE' }
      );
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(dados.error || 'Não foi possível excluir o agendamento.');
      }

      if (idEditando === agendamento.id) limparFormulario();
      setSucesso('Agendamento excluído com sucesso!');
      await carregarDados();
    } catch (erro) {
      setErro(erro.message);
    } finally {
      setExcluindoId(null);
    }
  };

  const atualizarStatus = async (agendamento, status) => {
    setErro('');
    setSucesso('');
    setAtualizandoStatusId(agendamento.id);

    try {
      const resposta = await fetch(
        `http://localhost:3000/api/agendamentos/${agendamento.id}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status })
        }
      );
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(dados.error || 'Não foi possível atualizar o status.');
      }

      setAgendamentos(atuais => atuais.map(item =>
        item.id === agendamento.id ? { ...item, status: dados.status } : item
      ));
    } catch (erro) {
      setErro(erro.message || 'Erro ao atualizar status.');
    } finally {
      setAtualizandoStatusId(null);
    }
  };

  return (
    <div className="panel-box">
      <h2 className="servicos-titulo">Gestão de Agendamentos de Serviços</h2>

      <div className="servicos-layout">
        
        {/* Coluna 1: Formulário */}
        <form onSubmit={handleSubmit} className="servicos-form">
          <h3>{idEditando !== null ? 'Editar Agendamento' : 'Novo Agendamento'}</h3>

          {erro && <div className="servicos-mensagem erro">{erro}</div>}
          {sucesso && <div className="servicos-mensagem sucesso">{sucesso}</div>}

          <select
            value={clienteId}
            onChange={e => {
              setClienteId(e.target.value);
              setVeiculoId('');
            }}
            required
          >
            <option value="" disabled>Selecione um Cliente</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>{c.nome} (CPF: {c.cpf})</option>
            ))}
          </select>

          <label htmlFor="veiculo-agendamento">Veículo</label>
          <select
            id="veiculo-agendamento"
            value={veiculoId}
            onChange={e => setVeiculoId(e.target.value)}
            disabled={!clienteId}
            required
          >
            <option value="" disabled>
              {!clienteId
                ? 'Selecione um cliente primeiro'
                : veiculos.some(veiculo => String(veiculo.cliente_id) === String(clienteId))
                  ? 'Selecione um Veículo'
                  : 'Nenhum veículo cadastrado para este cliente'}
            </option>
            {veiculos
              .filter(veiculo => String(veiculo.cliente_id) === String(clienteId))
              .map(veiculo => (
                <option key={veiculo.id} value={veiculo.id}>
                  {veiculo.marca} {veiculo.modelo} - {veiculo.placa}
                </option>
              ))}
          </select>

          {clienteId && !veiculos.some(
            veiculo => String(veiculo.cliente_id) === String(clienteId)
          ) && (
            <p className="sem-servicos">
              Cadastre um veículo para este cliente antes de agendar.
            </p>
          )}

          <label htmlFor="mecanico-agendamento">Mecânico responsável</label>
          <select
            id="mecanico-agendamento"
            value={mecanicoId}
            onChange={e => setMecanicoId(e.target.value)}
            required
          >
            <option value="" disabled>Selecione um Mecânico</option>
            {mecanicos
              .filter(mecanico => mecanico.ativo !== false || String(mecanico.id) === String(mecanicoId))
              .map(mecanico => (
              <option key={mecanico.id} value={mecanico.id}>{mecanico.nome}</option>
              ))}
          </select>

          <textarea 
            placeholder="Detalhes do problema/serviço (ex: Troca de óleo, Barulho no motor...)" 
            value={detalhes} 
            onChange={e => setDetalhes(e.target.value)} 
            required 
            rows="4"
          />

          <input 
            type="datetime-local" 
            value={dataHora} 
            onChange={e => setDataHora(e.target.value)} 
            required 
          />

          <button type="submit" disabled={salvando}>
            {salvando
              ? 'Salvando...'
              : idEditando !== null
                ? 'Salvar Alterações'
                : 'Agendar Serviço'}
          </button>
        </form>

        {/* Coluna 2: Listagem */}
        <div className="servicos-lista-container">
          <h3>Próximos Serviços</h3>
          <ul className="servicos-lista">
            {agendamentosAtivos.length === 0 && (
              <p className="sem-servicos">Nenhum serviço ativo no momento.</p>
            )}
            
            {agendamentosAtivos.map(ag => {
              const mecanico = mecanicos.find(
                item => String(item.id) === String(ag.mecanico_id)
              );
              const veiculo = veiculos.find(
                item => String(item.id) === String(ag.veiculo_id)
              );

              return (
                  <li key={ag.id} className="servico-item">
                    <strong>{ag.cliente_nome || 'Cliente Removido'}</strong>
                    <select
                      className={`status-select status-${(ag.status || 'AGENDADO').toLowerCase().replaceAll(' ', '-')}`}
                      aria-label={`Status do agendamento de ${ag.cliente_nome || 'cliente'}`}
                      value={ag.status || 'AGENDADO'}
                      onChange={event => atualizarStatus(ag, event.target.value)}
                      disabled={atualizandoStatusId === ag.id}
                    >
                      {statusDisponiveis.map(status => (
                        <option key={status} value={status}>{status}</option>
                      ))}
                    </select>
                    <p>Serviço: {ag.detalhes_tecnicos}</p>
                    <p>Veículo: {veiculo
                      ? `${veiculo.marca} ${veiculo.modelo} - ${veiculo.placa}`
                      : 'Não informado'}</p>
                    <p>Mecânico: {ag.mecanico_nome || mecanico?.nome || 'Não informado'}</p>
                    <small>Data: {new Date(ag.data_hora).toLocaleString('pt-BR')}</small>
                    <div className="agendamento-acoes">
                      <button type="button" className="agendamentos-btn-editar" onClick={() => editarAgendamento(ag)}>
                        Editar
                      </button>
                      <button
                        type="button"
                        className="agendamentos-btn-excluir"
                        onClick={() => excluirAgendamento(ag)}
                        disabled={excluindoId === ag.id}
                      >
                        {excluindoId === ag.id ? 'Excluindo...' : 'Excluir'}
                      </button>
                    </div>
                  </li>
              );
            })}
          </ul>
        </div>

      </div>
    </div>
  );
}

export default Servicos;