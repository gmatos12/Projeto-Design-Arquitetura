import { useEffect, useMemo, useState } from 'react';
import './Clientes.css';

const API = 'http://localhost:3000/api';

const FORMULARIO_VAZIO = {
  nome: '',
  telefone: '',
  email: '',
  cpf: '',
  endereco: '',
  observacoes: ''
};

const validarEmail = (email) => {
  if (!email) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const validarTelefone = (telefone) => {
  const numeros = telefone.replace(/\D/g, '');
  return numeros.length >= 10 && numeros.length <= 11;
};

const validarCPF = (cpf) => {
  const cpfLimpo = cpf.replace(/[^\d]+/g, '');
  if (cpfLimpo.length !== 11 || /^(\d)\1+$/.test(cpfLimpo)) return false;

  let soma = 0;
  for (let i = 1; i <= 9; i++) {
    soma += Number(cpfLimpo.substring(i - 1, i)) * (11 - i);
  }
  let resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  if (resto !== Number(cpfLimpo.substring(9, 10))) return false;

  soma = 0;
  for (let i = 1; i <= 10; i++) {
    soma += Number(cpfLimpo.substring(i - 1, i)) * (12 - i);
  }
  resto = (soma * 10) % 11;
  if (resto === 10 || resto === 11) resto = 0;
  return resto === Number(cpfLimpo.substring(10, 11));
};

const formatarCpfVisual = (cpf) => {
  if (!cpf) return '';
  const cpfLimpo = cpf.toString().replace(/\D/g, '');
  if (cpfLimpo.length !== 11) return cpf;
  return cpfLimpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

const formatarTelefoneVisual = (telefone) => {
  if (!telefone) return '';
  const tel = telefone.toString().replace(/\D/g, '');
  if (tel.length === 11) return tel.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
  if (tel.length === 10) return tel.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  return telefone;
};

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [formulario, setFormulario] = useState(FORMULARIO_VAZIO);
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
      const [resClientes, resVeiculos] = await Promise.all([
        fetch(`${API}/clientes`),
        fetch(`${API}/veiculos`)
      ]);

      if (!resClientes.ok || !resVeiculos.ok) {
        throw new Error('Não foi possível carregar clientes e veículos.');
      }

      const [dadosClientes, dadosVeiculos] = await Promise.all([
        resClientes.json(),
        resVeiculos.json()
      ]);

      if (!Array.isArray(dadosClientes) || !Array.isArray(dadosVeiculos)) {
        throw new Error('A resposta do servidor está em um formato inválido.');
      }

      setClientes(dadosClientes);
      setVeiculos(dadosVeiculos);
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
        setFormulario(FORMULARIO_VAZIO);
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

  const clientesFiltrados = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase('pt-BR');
    if (!termo) return clientes;

    return clientes.filter((cliente) => [
      cliente.nome,
      cliente.telefone,
      cliente.email
    ].some(valor => String(valor || '').toLocaleLowerCase('pt-BR').includes(termo)));
  }, [busca, clientes]);

  const limparFormulario = () => {
    setFormulario(FORMULARIO_VAZIO);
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
    setFormulario(anterior => ({ ...anterior, [name]: value }));
  };

  const alterarTelefone = (event) => {
    let valor = event.target.value.replace(/\D/g, '');
    if (valor.length > 11) return;
    valor = valor.replace(/^(\d{2})(\d)/g, '($1) $2');
    valor = valor.replace(/(\d)(\d{4})$/, '$1-$2');
    setFormulario(anterior => ({ ...anterior, telefone: valor }));
  };

  const alterarCpf = (event) => {
    let valor = event.target.value.replace(/\D/g, '');
    if (valor.length > 11) return;
    valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
    valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
    valor = valor.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    setFormulario(anterior => ({ ...anterior, cpf: valor }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErro('');

    if (!formulario.nome.trim()) {
      setErro('Informe o nome do cliente.');
      return;
    }
    if (formulario.email && !validarEmail(formulario.email)) {
      setErro('Informe um e-mail válido.');
      return;
    }
    if (!validarTelefone(formulario.telefone)) {
      setErro('Telefone inválido. Informe o DDD e o número correto.');
      return;
    }
    if (!validarCPF(formulario.cpf)) {
      setErro('CPF inválido. Verifique os números digitados.');
      return;
    }

    const editando = idEditando !== null;
    const dados = {
      nome: formulario.nome.trim(),
      telefone: formulario.telefone.replace(/\D/g, ''),
      email: formulario.email.trim(),
      cpf: formulario.cpf.replace(/\D/g, ''),
      endereco: formulario.endereco.trim(),
      observacoes: formulario.observacoes.trim()
    };

    setSalvando(true);
    try {
      const resposta = await fetch(
        editando ? `${API}/clientes/${idEditando}` : `${API}/clientes`,
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(dados)
        }
      );
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível salvar o cliente.');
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

  const editarCliente = (cliente) => {
    setFormulario({
      nome: cliente.nome || '',
      telefone: formatarTelefoneVisual(cliente.telefone),
      email: cliente.email || '',
      cpf: formatarCpfVisual(cliente.cpf),
      endereco: cliente.endereco || '',
      observacoes: cliente.observacoes || ''
    });
    setIdEditando(cliente.id);
    setErro('');
    setModalAberto(true);
  };

  const excluirCliente = async (cliente) => {
    if (!window.confirm(`Deseja realmente excluir o cliente "${cliente.nome}"?`)) return;

    setErroLista('');
    setExcluindoId(cliente.id);
    try {
      const resposta = await fetch(`${API}/clientes/${cliente.id}`, { method: 'DELETE' });
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível excluir o cliente.');
      }

      await carregarDados();
    } catch (error) {
      setErroLista(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setExcluindoId(null);
    }
  };

  const veiculosDoCliente = (clienteId) => veiculos.filter(
    veiculo => String(veiculo.cliente_id) === String(clienteId)
  );

  return (
    <section className="panel-box clientes-pagina" aria-label="Gestão de clientes">
      <div className="clientes-toolbar">
        <label className="clientes-busca">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="10.8" cy="10.8" r="6.8" />
            <path d="m16 16 4.5 4.5" />
          </svg>
          <input
            type="search"
            placeholder="Buscar por nome, telefone ou e-mail..."
            value={busca}
            onChange={event => setBusca(event.target.value)}
            aria-label="Buscar clientes por nome, telefone ou e-mail"
          />
        </label>
        <button type="button" className="clientes-novo" onClick={abrirCadastro}>
          <span aria-hidden="true">+</span>
          Novo Cliente
        </button>
      </div>

      {erroLista && <p className="clientes-mensagem erro">{erroLista}</p>}

      <div className="clientes-tabela-wrapper">
        <table className="clientes-tabela">
          <thead>
            <tr>
              <th scope="col">Nome</th>
              <th scope="col">Telefone</th>
              <th scope="col">E-mail</th>
              <th scope="col">Veículos</th>
              <th scope="col" className="clientes-coluna-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td className="clientes-vazio" colSpan="5">Carregando clientes...</td></tr>
            ) : clientesFiltrados.length === 0 ? (
              <tr>
                <td className="clientes-vazio" colSpan="5">
                  {busca ? 'Nenhum cliente encontrado para essa busca.' : 'Nenhum cliente cadastrado ainda.'}
                </td>
              </tr>
            ) : clientesFiltrados.map(cliente => (
              <tr key={cliente.id}>
                <td>
                  <strong className="clientes-nome">{cliente.nome}</strong>
                  {cliente.endereco && <span className="clientes-endereco">{cliente.endereco}</span>}
                </td>
                <td>{formatarTelefoneVisual(cliente.telefone) || '—'}</td>
                <td>{cliente.email || '—'}</td>
                <td>
                  <div className="clientes-placas">
                    {veiculosDoCliente(cliente.id).map(veiculo => (
                      <span className="clientes-placa" key={veiculo.id}>{veiculo.placa}</span>
                    ))}
                    {veiculosDoCliente(cliente.id).length === 0 && <span>—</span>}
                  </div>
                </td>
                <td className="clientes-coluna-acoes">
                  <div className="clientes-acoes">
                    <button
                      type="button"
                      className="clientes-acao"
                      onClick={() => editarCliente(cliente)}
                      aria-label={`Editar ${cliente.nome}`}
                      title="Editar cliente"
                    >
                      <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="m14.5 5.5 4 4M4 20l4.2-.9L19.6 7.7a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      className="clientes-acao clientes-acao-excluir"
                      onClick={() => excluirCliente(cliente)}
                      disabled={excluindoId === cliente.id}
                      aria-label={`Excluir ${cliente.nome}`}
                      title={excluindoId === cliente.id ? 'Excluindo cliente' : 'Excluir cliente'}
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
          className="clientes-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) fecharModal();
          }}
        >
          <section
            className="clientes-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="clientes-modal-titulo"
          >
            <header className="clientes-modal-cabecalho">
              <div>
                <h3 id="clientes-modal-titulo">
                  {idEditando !== null ? 'Editar Cliente' : 'Novo Cliente'}
                </h3>
                <p>Dados de contato e informações do cliente.</p>
              </div>
              <button
                type="button"
                className="clientes-modal-fechar"
                onClick={fecharModal}
                aria-label="Fechar formulário"
                disabled={salvando}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <form className="clientes-form" onSubmit={handleSubmit}>
              <div className="clientes-campos">
                <label className="clientes-campo clientes-campo-largo" htmlFor="cliente-nome">
                  Nome *
                  <input
                    id="cliente-nome"
                    name="nome"
                    type="text"
                    value={formulario.nome}
                    onChange={alterarCampo}
                    maxLength="100"
                    autoFocus
                    required
                  />
                </label>
                <label className="clientes-campo" htmlFor="cliente-telefone">
                  Telefone *
                  <input
                    id="cliente-telefone"
                    name="telefone"
                    type="tel"
                    placeholder="(47) 98765-4321"
                    value={formulario.telefone}
                    onChange={alterarTelefone}
                    required
                  />
                </label>
                <label className="clientes-campo" htmlFor="cliente-email">
                  E-mail
                  <input
                    id="cliente-email"
                    name="email"
                    type="email"
                    value={formulario.email}
                    onChange={alterarCampo}
                    maxLength="100"
                  />
                </label>
                <label className="clientes-campo" htmlFor="cliente-cpf">
                  CPF *
                  <input
                    id="cliente-cpf"
                    name="cpf"
                    type="text"
                    value={formulario.cpf}
                    onChange={alterarCpf}
                    required
                  />
                </label>
                <label className="clientes-campo" htmlFor="cliente-endereco">
                  Endereço
                  <input
                    id="cliente-endereco"
                    name="endereco"
                    type="text"
                    value={formulario.endereco}
                    onChange={alterarCampo}
                    maxLength="250"
                  />
                </label>
                <label className="clientes-campo clientes-campo-largo" htmlFor="cliente-observacoes">
                  Observações
                  <textarea
                    id="cliente-observacoes"
                    name="observacoes"
                    value={formulario.observacoes}
                    onChange={alterarCampo}
                    rows="2"
                  />
                </label>
              </div>

              {erro && <p className="clientes-mensagem erro">{erro}</p>}

              <footer className="clientes-modal-rodape">
                <button
                  type="button"
                  className="clientes-btn-cancelar"
                  onClick={fecharModal}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button type="submit" className="clientes-btn-salvar" disabled={salvando}>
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

export default Clientes;
