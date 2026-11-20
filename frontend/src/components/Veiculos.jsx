import { useEffect, useMemo, useState } from 'react';
import './Veiculos.css';

const API = 'http://localhost:3000/api';

const FORMULARIO_VAZIO = {
  cliente_id: '',
  placa: '',
  marca: '',
  modelo: '',
  ano: '',
  cor: '',
  km_atual: ''
};

function Veiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState(FORMULARIO_VAZIO);
  const [busca, setBusca] = useState('');
  const [erro, setErro] = useState('');
  const [erroLista, setErroLista] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);

  const carregarDados = async () => {
    setErroLista('');

    try {
      const [resVeiculos, resClientes] = await Promise.all([
        fetch(`${API}/veiculos`),
        fetch(`${API}/clientes`)
      ]);

      if (!resVeiculos.ok || !resClientes.ok) {
        throw new Error('Não foi possível carregar veículos e clientes.');
      }

      const [dadosVeiculos, dadosClientes] = await Promise.all([
        resVeiculos.json(),
        resClientes.json()
      ]);

      if (!Array.isArray(dadosVeiculos) || !Array.isArray(dadosClientes)) {
        throw new Error('A resposta do servidor está em um formato inválido.');
      }

      setVeiculos(dadosVeiculos);
      setClientes(dadosClientes);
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

  const veiculosFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    if (!termo) return veiculos;

    return veiculos.filter(veiculo => [
      veiculo.placa,
      veiculo.marca,
      veiculo.modelo,
      veiculo.cliente_nome
    ].some(valor => String(valor || '').toLocaleLowerCase('pt-BR').includes(termo)));
  }, [busca, veiculos]);

  const limparFormulario = () => {
    setForm(FORMULARIO_VAZIO);
    setIdEditando(null);
    setErro('');
  };

  const fecharModal = () => {
    if (salvando) return;
    setModalAberto(false);
    limparFormulario();
  };

  const abrirCadastro = () => {
    limparFormulario();
    setModalAberto(true);
  };

  const alterarCampo = (event) => {
    const { name, value } = event.target;
    setForm(anterior => ({
      ...anterior,
      [name]: name === 'placa' ? value.toUpperCase() : value
    }));
  };

  const cadastrarVeiculo = async (event) => {
    event.preventDefault();
    setErro('');

    const placa = form.placa.trim().toUpperCase();
    const ano = Number(form.ano);
    const kmAtual = form.km_atual === '' ? null : Number(form.km_atual);

    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placa)) {
      setErro('Informe uma placa válida, como ABC1234 ou ABC1D23.');
      return;
    }
    if (!Number.isInteger(ano) || ano < 1886 || ano > new Date().getFullYear() + 1) {
      setErro('Informe um ano válido para o veículo.');
      return;
    }
    if (kmAtual !== null && (!Number.isInteger(kmAtual) || kmAtual < 0)) {
      setErro('Informe uma quilometragem válida.');
      return;
    }

    const dados = {
      cliente_id: Number(form.cliente_id),
      placa,
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      ano,
      cor: form.cor.trim(),
      km_atual: kmAtual
    };

    setSalvando(true);
    try {
      const editando = idEditando !== null;
      const resposta = await fetch(
        editando ? `${API}/veiculos/${idEditando}` : `${API}/veiculos`,
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dados)
        }
      );
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível salvar o veículo.');
      }

      setModalAberto(false);
      limparFormulario();
      await carregarDados();
    } catch (error) {
      setErro(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setSalvando(false);
    }
  };

  const editarVeiculo = (veiculo) => {
    setForm({
      cliente_id: String(veiculo.cliente_id || ''),
      placa: veiculo.placa || '',
      marca: veiculo.marca || '',
      modelo: veiculo.modelo || '',
      ano: veiculo.ano ?? '',
      cor: veiculo.cor || '',
      km_atual: veiculo.km_atual ?? ''
    });
    setIdEditando(veiculo.id);
    setErro('');
    setModalAberto(true);
  };

  const excluirVeiculo = async (veiculo) => {
    if (!window.confirm(`Deseja realmente excluir o veículo ${veiculo.placa}?`)) return;

    setErroLista('');
    setExcluindoId(veiculo.id);
    try {
      const resposta = await fetch(`${API}/veiculos/${veiculo.id}`, { method: 'DELETE' });
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível excluir o veículo.');
      }

      await carregarDados();
    } catch (error) {
      setErroLista(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <section className="panel-box veiculos-pagina" aria-label="Gestão de veículos">
      <div className="veiculos-toolbar">
        <label className="veiculos-busca">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            type="search"
            placeholder="Buscar por placa, marca, modelo ou cliente..."
            value={busca}
            onChange={event => setBusca(event.target.value)}
            aria-label="Buscar veículos por placa, marca, modelo ou cliente"
          />
        </label>
        <button type="button" className="veiculos-novo" onClick={abrirCadastro}>
          <span aria-hidden="true">+</span>
          Novo Veículo
        </button>
      </div>

      {erroLista && <p className="veiculos-mensagem erro">{erroLista}</p>}

      <div className="veiculos-tabela-wrapper">
        <table className="veiculos-tabela">
          <thead>
            <tr>
              <th scope="col">Placa</th>
              <th scope="col">Marca / Modelo</th>
              <th scope="col">Ano</th>
              <th scope="col">Cor</th>
              <th scope="col">Cliente</th>
              <th scope="col" className="veiculos-coluna-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td className="veiculos-vazio" colSpan="6">Carregando veículos...</td></tr>
            ) : veiculosFiltrados.length === 0 ? (
              <tr>
                <td className="veiculos-vazio" colSpan="6">
                  {busca ? 'Nenhum veículo encontrado para essa busca.' : 'Nenhum veículo cadastrado.'}
                </td>
              </tr>
            ) : veiculosFiltrados.map(veiculo => (
              <tr key={veiculo.id}>
                <td><span className="veiculos-placa">{veiculo.placa}</span></td>
                <td>{veiculo.marca} {veiculo.modelo}</td>
                <td>{veiculo.ano ?? '—'}</td>
                <td>{veiculo.cor || '—'}</td>
                <td>{veiculo.cliente_nome || 'Não informado'}</td>
                <td className="veiculos-coluna-acoes">
                  <div className="veiculos-acoes">
                    <button
                      type="button"
                      className="veiculos-acao"
                      onClick={() => editarVeiculo(veiculo)}
                      aria-label={`Editar veículo ${veiculo.placa}`}
                      title="Editar veículo"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="m14.5 5.5 4 4M4 20l4.2-.9L19.6 7.7a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="veiculos-acao veiculos-acao-excluir"
                      onClick={() => excluirVeiculo(veiculo)}
                      disabled={excluindoId === veiculo.id}
                      aria-label={`Excluir veículo ${veiculo.placa}`}
                      title={excluindoId === veiculo.id ? 'Excluindo veículo' : 'Excluir veículo'}
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAberto && (
        <div
          className="veiculos-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) fecharModal();
          }}
        >
          <section
            className="veiculos-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="veiculos-modal-titulo"
          >
            <header className="veiculos-modal-cabecalho">
              <div>
                <h3 id="veiculos-modal-titulo">
                  {idEditando !== null ? 'Editar Veículo' : 'Novo Veículo'}
                </h3>
                <p>Vincule o veículo a um cliente cadastrado.</p>
              </div>
              <button
                type="button"
                className="veiculos-modal-fechar"
                onClick={fecharModal}
                aria-label="Fechar formulário"
                disabled={salvando}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <form className="veiculos-form" onSubmit={cadastrarVeiculo}>
              <div className="veiculos-campos">
                <label className="veiculos-campo veiculos-campo-cliente" htmlFor="veiculo-cliente">
                  Cliente *
                  <select
                    id="veiculo-cliente"
                    name="cliente_id"
                    value={form.cliente_id}
                    onChange={alterarCampo}
                    required
                  >
                    <option value="">Selecione o cliente</option>
                    {clientes.map(cliente => (
                      <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>
                    ))}
                  </select>
                </label>
                <label className="veiculos-campo" htmlFor="veiculo-placa">
                  Placa *
                  <input
                    id="veiculo-placa"
                    name="placa"
                    type="text"
                    placeholder="ABC1D23"
                    value={form.placa}
                    onChange={alterarCampo}
                    maxLength="7"
                    required
                  />
                </label>
                <label className="veiculos-campo" htmlFor="veiculo-ano">
                  Ano *
                  <input
                    id="veiculo-ano"
                    name="ano"
                    type="number"
                    min="1886"
                    max={new Date().getFullYear() + 1}
                    value={form.ano}
                    onChange={alterarCampo}
                    required
                  />
                </label>
                <label className="veiculos-campo" htmlFor="veiculo-marca">
                  Marca *
                  <input
                    id="veiculo-marca"
                    name="marca"
                    type="text"
                    value={form.marca}
                    onChange={alterarCampo}
                    maxLength="50"
                    required
                  />
                </label>
                <label className="veiculos-campo" htmlFor="veiculo-modelo">
                  Modelo *
                  <input
                    id="veiculo-modelo"
                    name="modelo"
                    type="text"
                    value={form.modelo}
                    onChange={alterarCampo}
                    maxLength="50"
                    required
                  />
                </label>
                <label className="veiculos-campo" htmlFor="veiculo-cor">
                  Cor
                  <input
                    id="veiculo-cor"
                    name="cor"
                    type="text"
                    placeholder="Prata"
                    value={form.cor}
                    onChange={alterarCampo}
                    maxLength="40"
                  />
                </label>
                <label className="veiculos-campo" htmlFor="veiculo-km">
                  Quilometragem
                  <input
                    id="veiculo-km"
                    name="km_atual"
                    type="number"
                    min="0"
                    step="1"
                    placeholder="Quilometragem atual"
                    value={form.km_atual}
                    onChange={alterarCampo}
                  />
                </label>
              </div>

              {erro && <p className="veiculos-mensagem erro">{erro}</p>}
              {clientes.length === 0 && !carregando && (
                <p className="veiculos-mensagem erro">Cadastre um cliente antes de cadastrar um veículo.</p>
              )}

              <footer className="veiculos-modal-rodape">
                <button
                  type="button"
                  className="veiculos-btn-cancelar"
                  onClick={fecharModal}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="veiculos-btn-salvar"
                  disabled={salvando || carregando || clientes.length === 0}
                >
                  {salvando ? 'Salvando...' : 'Salvar'}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  );
}

export default Veiculos;
