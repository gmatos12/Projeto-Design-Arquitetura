import { useEffect, useState } from 'react';
import './ServicosDisponiveis.css';

const API_URL = 'http://localhost:3000/api/servicos';

function ServicosDisponiveis() {
  const [servicos, setServicos] = useState([]);
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [idEditando, setIdEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [excluindoId, setExcluindoId] = useState(null);
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');

  const carregarServicos = async () => {
    try {
      const resposta = await fetch(API_URL);

      if (!resposta.ok) {
        throw new Error('Erro ao consultar serviços.');
      }

      const dados = await resposta.json();
      setServicos(dados);
    } catch (error) {
      console.error(error);
      setErro('Não foi possível carregar os serviços.');
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarServicos();
  }, []);

  const formatarPreco = (valor) => {
    return Number(valor).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  };

  const limparFormulario = () => {
    setNome('');
    setPreco('');
    setIdEditando(null);
  };

  const salvarServico = async (e) => {
    e.preventDefault();
    setErro('');
    setSucesso('');

    const nomeLimpo = nome.trim();
    const precoNumero = Number(preco);

    if (!nomeLimpo) {
      setErro('Informe o nome do serviço.');
      return;
    }

    if (
      preco === '' ||
      !Number.isFinite(precoNumero) ||
      precoNumero < 0 ||
      precoNumero > 99999999.99
    ) {
      setErro('Informe um preço válido.');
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
            nome: nomeLimpo,
            preco: precoNumero
          })
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.error || 'Erro ao salvar serviço.');
      }

      setSucesso(
        editando
          ? 'Serviço atualizado com sucesso!'
          : 'Serviço cadastrado com sucesso!'
      );

      limparFormulario();
      await carregarServicos();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  };

  const editarServico = (servico) => {
    setIdEditando(servico.id);
    setNome(servico.nome);
    setPreco(String(servico.preco));
    setErro('');
    setSucesso('');
  };

  const excluirServico = async (servico) => {
    const confirmar = window.confirm(
      `Deseja realmente excluir o serviço "${servico.nome}"?`
    );

    if (!confirmar) return;

    setErro('');
    setSucesso('');
    setExcluindoId(servico.id);

    try {
      const resposta = await fetch(`${API_URL}/${servico.id}`, {
        method: 'DELETE'
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        throw new Error(dados.error || 'Erro ao excluir serviço.');
      }

      if (idEditando === servico.id) {
        limparFormulario();
      }

      setSucesso('Serviço excluído com sucesso!');
      await carregarServicos();
    } catch (error) {
      setErro(error.message);
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className="panel-box">
      <h2 className="servicos-disponiveis-titulo">
        Gestão de Serviços Disponíveis
      </h2>

      <p className="servicos-disponiveis-descricao">
        Cadastre, consulte, edite e exclua os serviços da oficina.
      </p>

      {erro && (
        <div className="servicos-disponiveis-erro">{erro}</div>
      )}

      {sucesso && (
        <div className="servicos-disponiveis-sucesso">{sucesso}</div>
      )}

      <div className="servicos-disponiveis-layout">
        <form
          onSubmit={salvarServico}
          className="servicos-disponiveis-form"
        >
          <h3>
            {idEditando !== null ? 'Editar Serviço' : 'Novo Serviço'}
          </h3>

          <input
            type="text"
            placeholder="Nome do serviço"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            maxLength={100}
            required
          />

          <label htmlFor="preco-servico">Preço (R$)</label>

          <input
            id="preco-servico"
            type="number"
            placeholder="Ex.: 120.00"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            min="0"
            max="99999999.99"
            step="0.01"
            required
          />

          <button type="submit" disabled={salvando}>
            {salvando
              ? 'Salvando...'
              : idEditando !== null
                ? 'Salvar Alterações'
                : 'Cadastrar Serviço'}
          </button>

          {idEditando !== null && (
            <button
              type="button"
              className="servicos-btn-cancelar"
              onClick={limparFormulario}
              disabled={salvando}
            >
              Cancelar Edição
            </button>
          )}
        </form>

        <div className="servicos-disponiveis-lista-container">
          <h3>Serviços Cadastrados</h3>

          {carregando ? (
            <p className="servicos-disponiveis-aviso">
              Carregando serviços...
            </p>
          ) : (
            <div className="servicos-disponiveis-lista">
              {servicos.length === 0 ? (
                <p className="servicos-disponiveis-aviso">
                  Nenhum serviço cadastrado ainda.
                </p>
              ) : (
                servicos.map((servico) => (
                  <div
                    key={servico.id}
                    className="servicos-disponiveis-item"
                  >
                    <div className="servicos-disponiveis-info">
                      <strong>{servico.nome}</strong>
                      <span>Código: {servico.id}</span>
                    </div>

                    <div className="servicos-disponiveis-acoes">
                      <span className="servicos-disponiveis-preco">
                        {formatarPreco(servico.preco)}
                      </span>

                      <button
                        type="button"
                        className="servicos-btn-editar"
                        onClick={() => editarServico(servico)}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        className="servicos-btn-excluir"
                        onClick={() => excluirServico(servico)}
                        disabled={excluindoId === servico.id}
                      >
                        {excluindoId === servico.id
                          ? 'Excluindo...'
                          : 'Excluir'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ServicosDisponiveis;