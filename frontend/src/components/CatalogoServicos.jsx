import { useEffect, useState } from 'react';
import './CatalogoServicos.css';

const API_URL = 'http://localhost:3000/api/catalogo-servicos';

const FORMULARIO_VAZIO = {
  nome: '',
  categoria: '',
  preco: '',
  duracao_horas: '1',
  descricao: '',
  ativo: true
};

const formatarPreco = (preco) => Number(preco).toLocaleString('pt-BR', {
  style: 'currency',
  currency: 'BRL'
});

const formatarDuracao = (duracao) => {
  const numero = Number(duracao);
  const texto = Number.isInteger(numero)
    ? String(numero)
    : numero.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  return `${texto}h`;
};

function CatalogoServicos() {
  const [servicos, setServicos] = useState([]);
  const [form, setForm] = useState(FORMULARIO_VAZIO);
  const [idEditando, setIdEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [erro, setErro] = useState('');
  const [erroLista, setErroLista] = useState('');

  const consultarServicos = async () => {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) throw new Error('Não foi possível carregar o catálogo de serviços.');

    const dados = await resposta.json();
    if (!Array.isArray(dados)) throw new Error('A resposta do servidor está em um formato inválido.');
    return dados;
  };

  const carregarServicos = async () => {
    try {
      const dados = await consultarServicos();
      setServicos(dados);
      setErroLista('');
    } catch (error) {
      setErroLista(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    let cancelado = false;

    consultarServicos()
      .then(dados => {
        if (!cancelado) setServicos(dados);
      })
      .catch(error => {
        if (!cancelado) {
          setErroLista(error.message || 'Erro de conexão com o servidor.');
        }
      })
      .finally(() => {
        if (!cancelado) setCarregando(false);
      });

    return () => {
      cancelado = true;
    };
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
    const { name, value, type, checked } = event.target;
    setForm(anterior => ({
      ...anterior,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const salvarServico = async (event) => {
    event.preventDefault();
    setErro('');

    const nome = form.nome.trim();
    const preco = Number(form.preco);
    const duracao = Number(form.duracao_horas);

    if (!nome) {
      setErro('Informe o nome do serviço.');
      return;
    }
    if (!Number.isFinite(preco) || preco < 0) {
      setErro('Informe um preço válido.');
      return;
    }
    if (!Number.isFinite(duracao) || duracao <= 0) {
      setErro('Informe uma duração maior que zero.');
      return;
    }

    setSalvando(true);
    try {
      const editando = idEditando !== null;
      const resposta = await fetch(
        editando ? `${API_URL}/${idEditando}` : API_URL,
        {
          method: editando ? 'PUT' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nome,
            categoria: form.categoria.trim(),
            preco,
            duracao_horas: duracao,
            descricao: form.descricao.trim(),
            ativo: form.ativo
          })
        }
      );
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível salvar o serviço.');
      }

      setModalAberto(false);
      limparFormulario();
      await carregarServicos();
    } catch (error) {
      setErro(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setSalvando(false);
    }
  };

  const editarServico = (servico) => {
    setForm({
      nome: servico.nome || '',
      categoria: servico.categoria || '',
      preco: String(servico.preco ?? ''),
      duracao_horas: String(servico.duracao_horas ?? 1),
      descricao: servico.descricao || '',
      ativo: servico.ativo !== false
    });
    setIdEditando(servico.id);
    setErro('');
    setModalAberto(true);
  };

  return (
    <section className="panel-box catalogo-servicos-pagina" aria-label="Catálogo de serviços">
      <div className="catalogo-servicos-toolbar">
        <button type="button" className="catalogo-servicos-novo" onClick={abrirCadastro}>
          <span aria-hidden="true">+</span>
          Novo Serviço
        </button>
      </div>

      {erroLista && <p className="catalogo-servicos-mensagem erro">{erroLista}</p>}

      <div className="catalogo-servicos-tabela-wrapper">
        <table className="catalogo-servicos-tabela">
          <thead>
            <tr>
              <th scope="col">Serviço</th>
              <th scope="col">Categoria</th>
              <th scope="col">Preço</th>
              <th scope="col">Duração</th>
              <th scope="col">Situação</th>
              <th scope="col" className="catalogo-servicos-coluna-acoes">Ações</th>
            </tr>
          </thead>
          <tbody>
            {carregando ? (
              <tr><td className="catalogo-servicos-vazio" colSpan="6">Carregando catálogo...</td></tr>
            ) : servicos.length === 0 ? (
              <tr><td className="catalogo-servicos-vazio" colSpan="6">Nenhum serviço cadastrado.</td></tr>
            ) : servicos.map(servico => (
              <tr key={servico.id}>
                <td>
                  <strong className="catalogo-servicos-nome">{servico.nome}</strong>
                  {servico.descricao && (
                    <span className="catalogo-servicos-descricao">{servico.descricao}</span>
                  )}
                </td>
                <td>{servico.categoria || '—'}</td>
                <td className="catalogo-servicos-preco">{formatarPreco(servico.preco)}</td>
                <td>{formatarDuracao(servico.duracao_horas)}</td>
                <td>
                  <span className={`catalogo-servicos-status ${servico.ativo === false ? 'inativo' : ''}`}>
                    {servico.ativo === false ? 'Inativo' : 'Ativo'}
                  </span>
                </td>
                <td className="catalogo-servicos-coluna-acoes">
                  <button
                    type="button"
                    className="catalogo-servicos-acao"
                    onClick={() => editarServico(servico)}
                    aria-label={`Editar ${servico.nome}`}
                    title="Editar serviço"
                  >
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                      <path d="m14.5 5.5 4 4M4 20l4.2-.9L19.6 7.7a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z" />
                    </svg>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalAberto && (
        <div
          className="catalogo-servicos-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) fecharModal();
          }}
        >
          <section
            className="catalogo-servicos-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="catalogo-servicos-modal-titulo"
          >
            <header className="catalogo-servicos-modal-cabecalho">
              <div>
                <h3 id="catalogo-servicos-modal-titulo">
                  {idEditando !== null ? 'Editar Serviço' : 'Novo Serviço'}
                </h3>
                <p>Serviços oferecidos pela oficina com preço e duração estimada.</p>
              </div>
              <button
                type="button"
                className="catalogo-servicos-modal-fechar"
                onClick={fecharModal}
                aria-label="Fechar formulário"
                disabled={salvando}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <form className="catalogo-servicos-form" onSubmit={salvarServico}>
              <div className="catalogo-servicos-campos">
                <label className="catalogo-servicos-campo catalogo-servicos-campo-largo" htmlFor="catalogo-servico-nome">
                  Nome do serviço *
                  <input
                    id="catalogo-servico-nome"
                    name="nome"
                    type="text"
                    value={form.nome}
                    onChange={alterarCampo}
                    maxLength="120"
                    autoFocus
                    required
                  />
                </label>
                <label className="catalogo-servicos-campo" htmlFor="catalogo-servico-categoria">
                  Categoria
                  <input
                    id="catalogo-servico-categoria"
                    name="categoria"
                    type="text"
                    placeholder="Motor"
                    value={form.categoria}
                    onChange={alterarCampo}
                    maxLength="80"
                  />
                </label>
                <label className="catalogo-servicos-campo" htmlFor="catalogo-servico-preco">
                  Preço (R$) *
                  <input
                    id="catalogo-servico-preco"
                    name="preco"
                    type="number"
                    min="0"
                    max="99999999.99"
                    step="0.01"
                    value={form.preco}
                    onChange={alterarCampo}
                    required
                  />
                </label>
                <label className="catalogo-servicos-campo" htmlFor="catalogo-servico-duracao">
                  Duração (h)
                  <input
                    id="catalogo-servico-duracao"
                    name="duracao_horas"
                    type="number"
                    min="0.25"
                    max="999"
                    step="0.25"
                    value={form.duracao_horas}
                    onChange={alterarCampo}
                    required
                  />
                </label>
                <label className="catalogo-servicos-campo catalogo-servicos-campo-largo" htmlFor="catalogo-servico-descricao">
                  Descrição
                  <input
                    id="catalogo-servico-descricao"
                    name="descricao"
                    type="text"
                    value={form.descricao}
                    onChange={alterarCampo}
                  />
                </label>
                <label className="catalogo-servicos-ativo" htmlFor="catalogo-servico-ativo">
                  <input
                    id="catalogo-servico-ativo"
                    name="ativo"
                    type="checkbox"
                    checked={form.ativo}
                    onChange={alterarCampo}
                  />
                  Serviço ativo no catálogo
                </label>
              </div>

              {erro && <p className="catalogo-servicos-mensagem erro">{erro}</p>}

              <footer className="catalogo-servicos-modal-rodape">
                <button
                  type="button"
                  className="catalogo-servicos-btn-cancelar"
                  onClick={fecharModal}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="catalogo-servicos-btn-salvar"
                  disabled={salvando}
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

export default CatalogoServicos;
