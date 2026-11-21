import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  criarDataLocal,
  dataAgendamento,
  dataLocalISO,
  horarioPodeSerSelecionado as horarioDisponivel,
  horarioJaPassou,
  HORARIOS_SABADO,
  HORARIOS_SEMANA,
  horaDecimal,
  sobrepoeHorario,
  STATUS_ATIVOS
} from './servicosAgenda.js';
import AtendimentoModal from './AtendimentoModal.jsx';
import './Servicos.css';

const API = 'http://localhost:3000/api';

const formatarData = (valor, opcoes) => criarDataLocal(valor).toLocaleDateString('pt-BR', opcoes);

const formatarHora = (valor) => {
  const hora = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/.exec(String(valor));
  return hora ? `${hora[2]}:${hora[3]}` : '--:--';
};

const formatarValor = (valor) => Number(valor).toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

const rotuloStatus = (status) => ({
  AGENDADO: 'Aberta',
  'EM ANDAMENTO': 'Em andamento',
  FINALIZADO: 'Finalizada'
}[status] || status);

const FORMULARIO_VAZIO = {
  clienteId: '',
  veiculoId: '',
  servicoId: '',
  mecanicoId: '',
  data: '',
  horario: '',
  observacoes: ''
};

function Servicos() {
  const [clientes, setClientes] = useState([]);
  const [mecanicos, setMecanicos] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [catalogo, setCatalogo] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);
  const [dataSelecionada, setDataSelecionada] = useState(() => dataLocalISO(new Date()));
  const [form, setForm] = useState(FORMULARIO_VAZIO);
  const [atendimentoSelecionado, setAtendimentoSelecionado] = useState(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState('');
  const [erroLista, setErroLista] = useState('');

  const carregarDados = async () => {
    try {
      const respostas = await Promise.all([
        fetch(`${API}/clientes`),
        fetch(`${API}/veiculos`),
        fetch(`${API}/mecanicos`),
        fetch(`${API}/catalogo-servicos`),
        fetch(`${API}/agendamentos`)
      ]);

      if (respostas.some(resposta => !resposta.ok)) {
        throw new Error('Não foi possível carregar os dados de agendamento.');
      }

      const [dadosClientes, dadosVeiculos, dadosMecanicos, dadosCatalogo, dadosAgendamentos] =
        await Promise.all(respostas.map(resposta => resposta.json()));

      if (![dadosClientes, dadosVeiculos, dadosMecanicos, dadosCatalogo, dadosAgendamentos]
        .every(Array.isArray)) {
        throw new Error('A resposta do servidor está em um formato inválido.');
      }

      setClientes(dadosClientes);
      setVeiculos(dadosVeiculos);
      setMecanicos(dadosMecanicos);
      setCatalogo(dadosCatalogo);
      setAgendamentos(dadosAgendamentos);
      setErroLista('');
    } catch (error) {
      setErroLista(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  useEffect(() => {
    if (!modalAberto) return undefined;

    const overflowAnterior = document.body.style.overflow;
    const fecharComEscape = (event) => {
      if (event.key === 'Escape' && !salvando) {
        setModalAberto(false);
        setForm(FORMULARIO_VAZIO);
        setIdEditando(null);
        setErro('');
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', fecharComEscape);
    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener('keydown', fecharComEscape);
    };
  }, [modalAberto, salvando]);

  const horariosDoDia = useMemo(() => {
    const diaDaSemana = criarDataLocal(dataSelecionada).getDay();
    if (diaDaSemana === 0) return [];
    return diaDaSemana === 6 ? HORARIOS_SABADO : HORARIOS_SEMANA;
  }, [dataSelecionada]);

  const agendamentosDoDia = useMemo(
    () => agendamentos.filter(agendamento => dataAgendamento(agendamento) === dataSelecionada),
    [agendamentos, dataSelecionada]
  );

  const agendamentosAtivosDoDia = useMemo(
    () => agendamentosDoDia.filter(agendamento => STATUS_ATIVOS.includes(agendamento.status)),
    [agendamentosDoDia]
  );

  const horarioPodeSerSelecionado = useCallback((hora, dataValor, servicoId) => {
    return horarioDisponivel({
      hora,
      dataValor,
      servicoId,
      catalogo,
      agendamentos,
      idEditando
    });
  }, [agendamentos, catalogo, idEditando]);

  const horariosDisponiveisNoModal = useMemo(() => {
    const data = criarDataLocal(form.data || dataSelecionada);
    const horariosDoFormulario = data.getDay() === 6 ? HORARIOS_SABADO : HORARIOS_SEMANA;

    return horariosDoFormulario.filter(hora =>
      horarioPodeSerSelecionado(hora, dataLocalISO(data), form.servicoId)
    );
  }, [dataSelecionada, form.data, form.servicoId, horarioPodeSerSelecionado]);

  const horarioSelecionadoNaGrade = (hora) => agendamentosAtivosDoDia.some(
    agendamento => sobrepoeHorario(hora, 1, agendamento)
  );

  const alterarDataSelecionada = (quantidade) => {
    const proximaData = criarDataLocal(dataSelecionada);
    proximaData.setDate(proximaData.getDate() + quantidade);
    setDataSelecionada(dataLocalISO(proximaData));
  };

  const limparFormulario = () => {
    setForm(FORMULARIO_VAZIO);
    setIdEditando(null);
    setErro('');
  };

  const abrirCadastro = (horario = '') => {
    limparFormulario();
    setForm({ ...FORMULARIO_VAZIO, data: dataSelecionada, horario: horario ? String(horario) : '' });
    setModalAberto(true);
  };

  const fecharModal = () => {
    if (salvando) return;
    setModalAberto(false);
    limparFormulario();
  };

  const alterarCampo = (event) => {
    const { name, value } = event.target;
    setForm(anterior => ({
      ...anterior,
      [name]: value,
      ...(name === 'clienteId' ? { veiculoId: '' } : {}),
      ...((name === 'data' || name === 'servicoId') &&
        anterior.horario &&
        !horarioPodeSerSelecionado(
          Number(anterior.horario),
          name === 'data' ? value : anterior.data,
          name === 'servicoId' ? value : anterior.servicoId
        )
        ? { horario: '' }
        : {})
    }));
  };

  const salvarAgendamento = async (event) => {
    event.preventDefault();
    setErro('');

    if (!form.data || !form.horario) {
      setErro('Selecione uma data e um horário disponível.');
      return;
    }

    const dataHoraLocal = `${form.data}T${String(form.horario).padStart(2, '0')}:00:00`;
    const dados = {
      cliente_id: Number(form.clienteId),
      veiculo_id: Number(form.veiculoId),
      servico_catalogo_id: Number(form.servicoId),
      mecanico_id: form.mecanicoId ? Number(form.mecanicoId) : null,
      detalhes_tecnicos: form.observacoes.trim(),
      data_hora: dataHoraLocal
    };

    setSalvando(true);
    try {
      const editando = idEditando !== null;
      const resposta = await fetch(
        editando ? `${API}/agendamentos/${idEditando}` : `${API}/agendamentos`,
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dados)
        }
      );
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível salvar o agendamento.');
      }

      setDataSelecionada(form.data);
      setModalAberto(false);
      limparFormulario();
      await carregarDados();
    } catch (error) {
      setErro(error.message || 'Erro de conexão ao salvar o agendamento.');
    } finally {
      setSalvando(false);
    }
  };

  const editarAgendamento = (agendamento) => {
    const data = dataAgendamento(agendamento);
    setForm({
      clienteId: String(agendamento.cliente_id || ''),
      veiculoId: String(agendamento.veiculo_id || ''),
      servicoId: String(agendamento.servico_catalogo_id || ''),
      mecanicoId: String(agendamento.mecanico_id || ''),
      data,
      horario: String(Math.floor(horaDecimal(agendamento.data_hora))),
      observacoes: agendamento.detalhes_tecnicos || ''
    });
    setDataSelecionada(data);
    setIdEditando(agendamento.id);
    setErro('');
    setModalAberto(true);
  };

  const abrirAtendimento = (agendamento) => {
    setAtendimentoSelecionado(agendamento);
  };

  const fecharAtendimento = () => {
    setAtendimentoSelecionado(null);
  };

  const cancelarAgendamento = async (agendamento) => {
    if (!window.confirm(`Deseja cancelar o agendamento de ${agendamento.cliente_nome}?`)) return;

    setErroLista('');
    setExcluindoId(agendamento.id);
    try {
      const resposta = await fetch(`${API}/agendamentos/${agendamento.id}`, { method: 'DELETE' });
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível cancelar o agendamento.');
      }

      await carregarDados();
    } catch (error) {
      setErroLista(error.message || 'Erro ao cancelar agendamento.');
    } finally {
      setExcluindoId(null);
    }
  };

  const clienteSelecionado = clientes.find(cliente => String(cliente.id) === String(form.clienteId));
  const veiculosDoCliente = veiculos.filter(
    veiculo => String(veiculo.cliente_id) === String(form.clienteId)
  );
  const servicoSelecionado = catalogo.find(item => String(item.id) === String(form.servicoId));
  return (
    <div className="servicos-agenda">
      <section className="agenda-painel">
        <h2 className="agenda-data-titulo">
          {formatarData(dataSelecionada, { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
        </h2>
        <p className="agenda-horario-funcionamento">
          Funcionamento: Seg–Sex 8h–18h e Sáb 8h–12h — horários de 1 hora
        </p>

        <div className="agenda-controles">
          <button
            type="button"
            className="agenda-dia-nav"
            onClick={() => alterarDataSelecionada(-1)}
            aria-label="Dia anterior"
          >
            ‹
          </button>
          <input
            type="date"
            value={dataSelecionada}
            onChange={event => event.target.value && setDataSelecionada(event.target.value)}
            aria-label="Selecionar data da agenda"
          />
          <button
            type="button"
            className="agenda-dia-nav"
            onClick={() => alterarDataSelecionada(1)}
            aria-label="Próximo dia"
          >
            ›
          </button>
          <button type="button" className="agenda-novo" onClick={() => abrirCadastro()}>
            <span aria-hidden="true">+</span>
            Novo Agendamento
          </button>
        </div>

        {horariosDoDia.length === 0 ? (
          <p className="agenda-dia-fechado">A oficina não abre aos domingos.</p>
        ) : (
          <div className="agenda-horarios-grade">
            {horariosDoDia.map(hora => {
              const ocupado = horarioSelecionadoNaGrade(hora);
              const passado = horarioJaPassou(dataSelecionada, hora);
              const indisponivel = ocupado || passado;

              return (
                <button
                  type="button"
                  key={hora}
                  className={`agenda-horario-slot ${indisponivel ? 'ocupado' : 'livre'}`}
                  onClick={() => !indisponivel && abrirCadastro(hora)}
                  disabled={indisponivel}
                  aria-label={`${String(hora).padStart(2, '0')}:00 ${passado ? 'indisponível' : ocupado ? 'ocupado' : 'livre, agendar'}`}
                >
                  <strong>{String(hora).padStart(2, '0')}:00</strong>
                  <span>{passado ? 'Indisponível' : ocupado ? 'Ocupado' : 'Livre — agendar'}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section className="agenda-painel agenda-lista-painel">
        <h2>Agendamentos do dia</h2>
        <p className="agenda-subtitulo">Cliente, veículo, serviço, data e horário</p>

        {erroLista && <p className="servicos-mensagem erro">{erroLista}</p>}

        <div className="agenda-tabela-wrapper">
          <table className="agenda-tabela">
            <thead>
              <tr>
                <th scope="col">Horário</th>
                <th scope="col">Cliente</th>
                <th scope="col">Veículo</th>
                <th scope="col">Serviço</th>
                <th scope="col">Mecânico</th>
                <th scope="col">Situação</th>
                <th scope="col" className="agenda-coluna-acoes">Ações</th>
              </tr>
            </thead>
            <tbody>
              {carregando ? (
                <tr><td className="agenda-vazio" colSpan="7">Carregando agendamentos...</td></tr>
              ) : agendamentosDoDia.length === 0 ? (
                <tr><td className="agenda-vazio" colSpan="7">Nenhum agendamento para este dia.</td></tr>
              ) : agendamentosDoDia.map(agendamento => (
                <tr key={agendamento.id}>
                  <td>
                    <strong>{formatarHora(agendamento.data_hora)}</strong>
                    <span className="agenda-data-celula">{formatarData(dataAgendamento(agendamento))}</span>
                  </td>
                  <td>{agendamento.cliente_nome || 'Cliente removido'}</td>
                  <td>
                    {agendamento.veiculo_placa
                      ? <span className="agenda-veiculo">{agendamento.veiculo_placa} · {agendamento.veiculo_nome}</span>
                      : 'Não informado'}
                  </td>
                  <td>
                    {agendamento.servico_nome || agendamento.detalhes_tecnicos || 'Serviço'}
                    {agendamento.detalhes_tecnicos && agendamento.servico_nome && (
                      <span className="agenda-observacao">{agendamento.detalhes_tecnicos}</span>
                    )}
                  </td>
                  <td>{agendamento.mecanico_nome || 'Sem mecânico'}</td>
                  <td>
                    <span className={`agenda-status status-${(agendamento.status || 'AGENDADO').toLowerCase().replaceAll(' ', '-')}`}>
                      {rotuloStatus(agendamento.status || 'AGENDADO')}
                    </span>
                  </td>
                  <td className="agenda-coluna-acoes">
                    <div className="agenda-acoes">
                      {agendamento.status !== 'FINALIZADO' && (
                        <button
                          type="button"
                          className="agenda-btn-atendimento"
                          onClick={() => abrirAtendimento(agendamento)}
                        >
                          Atendimento
                        </button>
                      )}
                      {agendamento.status !== 'FINALIZADO' && agendamento.servico_catalogo_id != null && (
                        <button
                          type="button"
                          className="agenda-btn-editar"
                          onClick={() => editarAgendamento(agendamento)}
                          aria-label={`Editar agendamento de ${agendamento.cliente_nome}`}
                          title="Editar agendamento"
                        >
                          Editar
                        </button>
                      )}
                      {STATUS_ATIVOS.includes(agendamento.status) && (
                        <button
                          type="button"
                          className="agenda-btn-cancelar"
                          onClick={() => cancelarAgendamento(agendamento)}
                          disabled={excluindoId === agendamento.id}
                        >
                          {excluindoId === agendamento.id ? 'Cancelando...' : 'Cancelar'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {modalAberto && (
        <div
          className="agenda-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) fecharModal();
          }}
        >
          <section
            className="agenda-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="agenda-modal-titulo"
          >
            <header className="agenda-modal-cabecalho">
              <div>
                <h2 id="agenda-modal-titulo">
                  {idEditando !== null ? 'Editar Agendamento' : 'Novo Agendamento'}
                </h2>
                <p>Selecione o cliente, o veículo e o serviço desejado.</p>
              </div>
              <button
                type="button"
                className="agenda-modal-fechar"
                onClick={fecharModal}
                aria-label="Fechar formulário"
                disabled={salvando}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <form className="agenda-form" onSubmit={salvarAgendamento}>
              <div className="agenda-form-campos">
                <label htmlFor="agenda-cliente">
                  Cliente *
                  <select
                    id="agenda-cliente"
                    name="clienteId"
                    value={form.clienteId}
                    onChange={alterarCampo}
                    required
                  >
                    <option value="">Selecione o cliente</option>
                    {clientes.map(cliente => (
                      <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>
                    ))}
                  </select>
                </label>

                <label htmlFor="agenda-veiculo">
                  Veículo *
                  <select
                    id="agenda-veiculo"
                    name="veiculoId"
                    value={form.veiculoId}
                    onChange={alterarCampo}
                    disabled={!form.clienteId}
                    required
                  >
                    <option value="">
                      {!form.clienteId
                        ? 'Selecione o cliente primeiro'
                        : veiculosDoCliente.length
                          ? 'Selecione o veículo'
                          : 'Nenhum veículo cadastrado para este cliente'}
                    </option>
                    {veiculosDoCliente.map(veiculo => (
                      <option key={veiculo.id} value={veiculo.id}>
                        {veiculo.placa} · {veiculo.marca} {veiculo.modelo}
                      </option>
                    ))}
                  </select>
                  {clienteSelecionado && veiculosDoCliente.length === 0 && (
                    <span className="agenda-ajuda">Cadastre um veículo para este cliente antes de agendar.</span>
                  )}
                </label>

                <label htmlFor="agenda-servico">
                  Serviço *
                  <select
                    id="agenda-servico"
                    name="servicoId"
                    value={form.servicoId}
                    onChange={alterarCampo}
                    required
                  >
                    <option value="">Selecione o serviço</option>
                    {catalogo.filter(servico => servico.ativo !== false).map(servico => (
                      <option key={servico.id} value={servico.id}>
                        {servico.nome} — {formatarValor(servico.preco)}
                      </option>
                    ))}
                  </select>
                  {servicoSelecionado && (
                    <span className="agenda-ajuda">
                      Duração estimada: {Number(servicoSelecionado.duracao_horas)}h
                    </span>
                  )}
                </label>

                <label htmlFor="agenda-mecanico">
                  Mecânico responsável
                  <select
                    id="agenda-mecanico"
                    name="mecanicoId"
                    value={form.mecanicoId}
                    onChange={alterarCampo}
                  >
                    <option value="">Sem mecânico definido</option>
                    {mecanicos.filter(mecanico => mecanico.ativo !== false).map(mecanico => (
                      <option key={mecanico.id} value={mecanico.id}>{mecanico.nome}</option>
                    ))}
                  </select>
                </label>

                <div className="agenda-campo-linha">
                  <label htmlFor="agenda-data">
                    Data *
                    <input
                      id="agenda-data"
                      name="data"
                      type="date"
                      min={dataLocalISO(new Date())}
                      value={form.data}
                      onChange={alterarCampo}
                      required
                    />
                  </label>
                  <label htmlFor="agenda-horario">
                    Horário *
                    <select
                      id="agenda-horario"
                      name="horario"
                      value={form.horario}
                      onChange={alterarCampo}
                      disabled={!form.servicoId || horariosDisponiveisNoModal.length === 0}
                      required
                    >
                      <option value="">Selecione</option>
                      {horariosDisponiveisNoModal.map(hora => (
                        <option key={hora} value={hora}>{String(hora).padStart(2, '0')}:00</option>
                      ))}
                    </select>
                  </label>
                </div>

                {form.data && criarDataLocal(form.data).getDay() === 0 && (
                  <p className="agenda-aviso agenda-campo-largo">A oficina não abre aos domingos. Selecione outro dia.</p>
                )}
                {form.servicoId && form.data && horariosDisponiveisNoModal.length === 0 &&
                  criarDataLocal(form.data).getDay() !== 0 && (
                    <p className="agenda-aviso agenda-campo-largo">Não há horários disponíveis para este dia e serviço.</p>
                  )}

                <label className="agenda-campo-largo" htmlFor="agenda-observacoes">
                  Observações
                  <textarea
                    id="agenda-observacoes"
                    name="observacoes"
                    placeholder="Observações do cliente sobre o serviço..."
                    value={form.observacoes}
                    onChange={alterarCampo}
                    rows="3"
                  />
                </label>
              </div>

              {erro && <p className="servicos-mensagem erro">{erro}</p>}

              <footer className="agenda-modal-rodape">
                <button type="button" className="agenda-btn-cancelar-modal" onClick={fecharModal} disabled={salvando}>
                  Cancelar
                </button>
                <button type="submit" className="agenda-btn-salvar" disabled={salvando}>
                  {salvando ? 'Salvando...' : 'Confirmar Agendamento'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}

      {atendimentoSelecionado && (
        <AtendimentoModal
          agendamento={atendimentoSelecionado}
          mecanicos={mecanicos}
          onClose={fecharAtendimento}
          onSaved={carregarDados}
        />
      )}
    </div>
  );
}

export default Servicos;
