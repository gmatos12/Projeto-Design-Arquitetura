import { useState, useEffect } from 'react';
import './Mecanicos.css';

const API_URL = 'http://localhost:3000/api/mecanicos';

function Mecanicos() {
  const [mecanicos, setMecanicos] = useState([]);
  const [nome, setNome] = useState('');
  const [idEditando, setIdEditando] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);

  const carregarMecanicos = async () => {
    try {
      const resposta = await fetch(API_URL);
      if (!resposta.ok) {
        throw new Error('Erro ao buscar mecânicos');
      }

      const dados = await resposta.json();
      setMecanicos(dados);
    } catch (error) {
      console.error('Erro ao carregar mecânicos:', error);
      setErro('Não foi possível carregar os mecânicos.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarMecanicos();
  }, []);

  const limparFormulario = () => {
    setNome('');
    setIdEditando(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');

    if (!nome.trim()) {
      setErro('Informe o nome do mecânico.');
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
          body: JSON.stringify({ nome: nome.trim() })
        }
      );

      if (!resposta.ok) {
        const dados = await resposta.json().catch(() => ({}));
        throw new Error(dados.error || 'Erro ao salvar mecânico.');
      }

      setSucesso(
        editando
          ? 'Mecânico atualizado com sucesso!'
          : 'Mecânico cadastrado com sucesso!'
      );

      limparFormulario();
      await carregarMecanicos();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  };

  const handleEditar = (mecanico) => {
    setIdEditando(mecanico.id);
    setNome(mecanico.nome);
    setErro('');
    setSucesso('');
  };

  const handleExcluir = async (mecanico) => {
    const confirmar = window.confirm(
      `Deseja realmente excluir o mecânico "${mecanico.nome}"?`
    );

    if (!confirmar) return;

    setErro('');
    setSucesso('');
    setExcluindoId(mecanico.id);

    try {
      const resposta = await fetch(`${API_URL}/${mecanico.id}`, {
        method: 'DELETE'
      });

      if (!resposta.ok) {
        const dados = await resposta.json().catch(() => ({}));
        throw new Error(dados.error || 'Erro ao excluir mecânico.');
      }

      if (idEditando === mecanico.id) {
        limparFormulario();
      }

      setSucesso('Mecânico excluído com sucesso!');
      await carregarMecanicos();
    } catch (error) {
      setErro(error.message);
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className="panel-box">
      <h2 className="mecanicos-titulo">Gestão de Mecânicos</h2>

      {erro && (
        <div className="mecanicos-mensagem erro">
          {erro}
        </div>
      )}

      {sucesso && (
        <div className="mecanicos-mensagem sucesso">
          {sucesso}
        </div>
      )}

      <div className="mecanicos-layout">
        <form onSubmit={handleSubmit} className="mecanicos-form">
          <h3>
            {idEditando !== null
              ? 'Editar Mecânico'
              : 'Novo Mecânico'}
          </h3>

          <input
            type="text"
            placeholder="Nome completo"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={100}
            required
          />

          <button type="submit" disabled={salvando}>
            {salvando
              ? 'Salvando...'
              : idEditando !== null
                ? 'Salvar Alterações'
                : 'Cadastrar Mecânico'}
          </button>

          {idEditando !== null && (
            <button
              type="button"
              className="mecanicos-btn-cancelar"
              onClick={limparFormulario}
              disabled={salvando}
            >
              Cancelar Edição
            </button>
          )}
        </form>

        <div className="mecanicos-lista-container">
          <h3>Mecânicos Cadastrados</h3>

          {carregando ? (
            <p className="sem-mecanicos">Carregando mecânicos...</p>
          ) : (
            <ul className="mecanicos-lista">
              {mecanicos.length === 0 && (
                <p className="sem-mecanicos">
                  Nenhum mecânico cadastrado ainda.
                </p>
              )}

              {mecanicos.map((mecanico) => (
                <li key={mecanico.id} className="mecanico-item">
                  <div className="mecanico-info">
                    <strong>{mecanico.nome}</strong>
                    <span>ID: {mecanico.id}</span>
                  </div>

                  <div className="mecanico-acoes">
                    <button
                      type="button"
                      className="mecanicos-btn-editar"
                      onClick={() => handleEditar(mecanico)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="mecanicos-btn-excluir"
                      onClick={() => handleExcluir(mecanico)}
                      disabled={excluindoId === mecanico.id}
                    >
                      {excluindoId === mecanico.id
                        ? 'Excluindo...'
                        : 'Excluir'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default Mecanicos;