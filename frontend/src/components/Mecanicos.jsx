import { useEffect, useState } from 'react';
import './Mecanicos.css';

const API_URL = 'http://localhost:3000/api/mecanicos';

const FORMULARIO_VAZIO = {
  nome: '',
  especialidade: '',
  telefone: '',
  ativo: true
};

function Mecanicos() {
  const [mecanicos, setMecanicos] = useState([]);
  const [form, setForm] = useState(FORMULARIO_VAZIO);
  const [idEditando, setIdEditando] = useState(null);
  const [erro, setErro] = useState('');
  const [erroLista, setErroLista] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);

  const carregarMecanicos = async () => {
    try {
      const resposta = await fetch(API_URL);
      if (!resposta.ok) throw new Error('Não foi possível carregar os mecânicos.');

      const dados = await resposta.json();
      if (!Array.isArray(dados)) throw new Error('A resposta do servidor está em um formato inválido.');
      setMecanicos(dados);
      setErroLista('');
    } catch (error) {
      setErroLista(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarMecanicos();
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

  const alterarTelefone = (event) => {
    let digitos = event.target.value.replace(/\D/g, '');
    if (digitos.length > 11) return;

    if (digitos.length > 2) {
      digitos = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
    }
    if (digitos.replace(/\D/g, '').length > 7) {
      digitos = digitos.replace(/(\d)(\d{4})$/, '$1-$2');
    }

    setForm(anterior => ({ ...anterior, telefone: digitos }));
  };

  const salvarMecanico = async (event) => {
    event.preventDefault();
    setErro('');

    const nome = form.nome.trim();
    const especialidade = form.especialidade.trim();
    const telefone = form.telefone.trim();
    const digitosTelefone = telefone.replace(/\D/g, '');

    if (!nome) {
      setErro('Informe o nome do mecânico.');
      return;
    }
    if (!especialidade) {
      setErro('Informe a especialidade do mecânico.');
      return;
    }
    if (telefone && (digitosTelefone.length < 10 || digitosTelefone.length > 11)) {
      setErro('Informe um telefone com DDD válido.');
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
            especialidade,
            telefone: telefone || null,
            ativo: form.ativo
          })
        }
      );
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível salvar o mecânico.');
      }

      setModalAberto(false);
      limparFormulario();
      await carregarMecanicos();
    } catch (error) {
      setErro(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setSalvando(false);
    }
  };

  const editarMecanico = (mecanico) => {
    setForm({
      nome: mecanico.nome || '',
      especialidade: mecanico.especialidade || '',
      telefone: mecanico.telefone || '',
      ativo: mecanico.ativo !== false
    });
    setIdEditando(mecanico.id);
    setErro('');
    setModalAberto(true);
  };

  const excluirMecanico = async (mecanico) => {
    if (!window.confirm(`Deseja realmente excluir o mecânico "${mecanico.nome}"?`)) return;

    setErroLista('');
    setExcluindoId(mecanico.id);
    try {
      const resposta = await fetch(`${API_URL}/${mecanico.id}`, { method: 'DELETE' });
      const resultado = await resposta.json().catch(() => ({}));

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Não foi possível excluir o mecânico.');
      }

      await carregarMecanicos();
    } catch (error) {
      setErroLista(error.message || 'Erro de conexão com o servidor.');
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <section className="panel-box mecanicos-pagina" aria-label="Gestão de mecânicos">
      <div className="mecanicos-toolbar">
        <button type="button" className="mecanicos-novo" onClick={abrirCadastro}>
          <span aria-hidden="true">+</span>
          Novo Mecânico
        </button>
      </div>

      {erroLista && <p className="mecanicos-mensagem erro">{erroLista}</p>}

      {carregando ? (
        <p className="mecanicos-vazio">Carregando mecânicos...</p>
      ) : mecanicos.length === 0 ? (
        <p className="mecanicos-vazio">Nenhum mecânico cadastrado ainda.</p>
      ) : (
        <ul className="mecanicos-grade">
          {mecanicos.map(mecanico => (
            <li className="mecanico-card" key={mecanico.id}>
              <div className="mecanico-card-cabecalho">
                <span className="mecanico-avatar" aria-hidden="true">
                  <svg viewBox="0 0 24 24">
                    <circle cx="10" cy="7" r="3.5" />
                    <path d="M3.5 20v-1.6a6.5 6.5 0 0 1 11.6-4.1M17 8l1.5 1.5L22 6" />
                  </svg>
                </span>
                <div className="mecanico-identificacao">
                  <strong>{mecanico.nome}</strong>
                  {mecanico.telefone && <span>{mecanico.telefone}</span>}
                </div>
                <span className={`mecanico-status ${mecanico.ativo === false ? 'inativo' : ''}`}>
                  {mecanico.ativo === false ? 'Inativo' : 'Ativo'}
                </span>
              </div>

              <div className="mecanico-card-detalhes">
                <span className="mecanico-especialidade">{mecanico.especialidade || 'Geral'}</span>
                <span className="mecanico-ordens">
                  {Number(mecanico.ordens_ativas || 0)}{' '}
                  {Number(mecanico.ordens_ativas || 0) === 1 ? 'ordem ativa' : 'ordens ativas'}
                </span>
              </div>

              <div className="mecanico-card-acoes">
                <button
                  type="button"
                  className="mecanico-btn-editar"
                  onClick={() => editarMecanico(mecanico)}
                  aria-label={`Editar ${mecanico.nome}`}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="m14.5 5.5 4 4M4 20l4.2-.9L19.6 7.7a2.1 2.1 0 0 0-3-3L5.2 16.1 4 20Z" />
                  </svg>
                  Editar
                </button>
                <button
                  type="button"
                  className="mecanico-btn-excluir"
                  onClick={() => excluirMecanico(mecanico)}
                  disabled={excluindoId === mecanico.id}
                  aria-label={`Excluir ${mecanico.nome}`}
                  title={excluindoId === mecanico.id ? 'Excluindo mecânico' : 'Excluir mecânico'}
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24">
                    <path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5" />
                  </svg>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modalAberto && (
        <div
          className="mecanicos-modal-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) fecharModal();
          }}
        >
          <section
            className="mecanicos-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mecanicos-modal-titulo"
          >
            <header className="mecanicos-modal-cabecalho">
              <div>
                <h3 id="mecanicos-modal-titulo">
                  {idEditando !== null ? 'Editar Mecânico' : 'Novo Mecânico'}
                </h3>
                <p>Dados do profissional e sua especialidade.</p>
              </div>
              <button
                type="button"
                className="mecanicos-modal-fechar"
                onClick={fecharModal}
                aria-label="Fechar formulário"
                disabled={salvando}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24">
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
            </header>

            <form className="mecanicos-form" onSubmit={salvarMecanico}>
              <div className="mecanicos-campos">
                <label className="mecanicos-campo" htmlFor="mecanico-nome">
                  Nome *
                  <input
                    id="mecanico-nome"
                    name="nome"
                    type="text"
                    value={form.nome}
                    onChange={alterarCampo}
                    maxLength="100"
                    autoFocus
                    required
                  />
                </label>
                <label className="mecanicos-campo" htmlFor="mecanico-especialidade">
                  Especialidade *
                  <input
                    id="mecanico-especialidade"
                    name="especialidade"
                    type="text"
                    placeholder="Freios, Motor, Suspensão, Elétrica..."
                    value={form.especialidade}
                    onChange={alterarCampo}
                    maxLength="100"
                    required
                  />
                </label>
                <label className="mecanicos-campo" htmlFor="mecanico-telefone">
                  Telefone
                  <input
                    id="mecanico-telefone"
                    name="telefone"
                    type="tel"
                    placeholder="(47) 91234-5678"
                    value={form.telefone}
                    onChange={alterarTelefone}
                  />
                </label>
                <label className="mecanicos-ativo" htmlFor="mecanico-ativo">
                  <input
                    id="mecanico-ativo"
                    name="ativo"
                    type="checkbox"
                    checked={form.ativo}
                    onChange={alterarCampo}
                  />
                  Mecânico ativo na oficina
                </label>
              </div>

              {erro && <p className="mecanicos-mensagem erro">{erro}</p>}

              <footer className="mecanicos-modal-rodape">
                <button
                  type="button"
                  className="mecanicos-btn-cancelar"
                  onClick={fecharModal}
                  disabled={salvando}
                >
                  Cancelar
                </button>
                <button type="submit" className="mecanicos-btn-salvar" disabled={salvando}>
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

export default Mecanicos;
