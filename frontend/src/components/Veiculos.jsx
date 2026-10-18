import { useEffect, useState } from 'react';
import './Veiculos.css';

const API = 'http://localhost:3000/api';

function Veiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [form, setForm] = useState({
    cliente_id: '',
    placa: '',
    marca: '',
    modelo: '',
    ano: '',
    km_atual: ''
  });
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState('');
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [idEditando, setIdEditando] = useState(null);
  const [excluindoId, setExcluindoId] = useState(null);

  const carregarDados = async () => {
    setCarregando(true);
    setErro('');

    try {
      const [resVeiculos, resClientes] = await Promise.all([
        fetch(`${API}/veiculos`),
        fetch(`${API}/clientes`)
      ]);

      if (!resVeiculos.ok || !resClientes.ok) {
        throw new Error('Erro ao consultar o servidor.');
      }

      const [dadosVeiculos, dadosClientes] = await Promise.all([
        resVeiculos.json(),
        resClientes.json()
      ]);

      if (!Array.isArray(dadosVeiculos) ||
          !Array.isArray(dadosClientes)) {
        throw new Error('Resposta inesperada da API.');
      }

      setVeiculos(dadosVeiculos);
      setClientes(dadosClientes);
    } catch (error) {
      setErro(error.message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const limparFormulario = () => {
    setForm({
      cliente_id: '',
      placa: '',
      marca: '',
      modelo: '',
      ano: '',
      km_atual: ''
    });
    setIdEditando(null);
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
    setSucesso('');

    const placa = form.placa.trim().toUpperCase();

    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(placa)) {
      setErro('Informe uma placa válida, como ABC1234 ou ABC1D23.');
      return;
    }

    const dados = {
      cliente_id: Number(form.cliente_id),
      placa,
      marca: form.marca.trim(),
      modelo: form.modelo.trim(),
      ano: form.ano === '' ? null : Number(form.ano),
      km_atual: form.km_atual === '' ? null : Number(form.km_atual)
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

      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Erro ao cadastrar veículo.');
      }

      limparFormulario();
      setSucesso(editando ? 'Veículo atualizado com sucesso!' : 'Veículo cadastrado com sucesso!');
      await carregarDados();
    } catch (error) {
      setErro(error.message);
    } finally {
      setSalvando(false);
    }
  };

  const editarVeiculo = (veiculo) => {
    setIdEditando(veiculo.id);
    setForm({
      cliente_id: String(veiculo.cliente_id),
      placa: veiculo.placa,
      marca: veiculo.marca,
      modelo: veiculo.modelo,
      ano: veiculo.ano ?? '',
      km_atual: veiculo.km_atual ?? ''
    });
    setErro('');
    setSucesso('');
  };

  const excluirVeiculo = async (veiculo) => {
    if (!window.confirm(`Deseja realmente excluir o veículo ${veiculo.placa}?`)) {
      return;
    }

    setErro('');
    setSucesso('');
    setExcluindoId(veiculo.id);

    try {
      const resposta = await fetch(`${API}/veiculos/${veiculo.id}`, { method: 'DELETE' });
      const resultado = await resposta.json();

      if (!resposta.ok) {
        throw new Error(resultado.error || 'Erro ao excluir veículo.');
      }

      if (idEditando === veiculo.id) limparFormulario();
      setSucesso('Veículo excluído com sucesso!');
      await carregarDados();
    } catch (error) {
      setErro(error.message);
    } finally {
      setExcluindoId(null);
    }
  };

  return (
    <div className="panel-box">
      <h2 className="veiculos-titulo">Gestão de Veículos</h2>

      <div className="veiculos-layout">
        <form className="veiculos-form" onSubmit={cadastrarVeiculo}>
          <h3>{idEditando !== null ? 'Editar Veículo' : 'Novo Veículo'}</h3>

          <label htmlFor="veiculo-cliente">Proprietário</label>
          <select
            id="veiculo-cliente"
            name="cliente_id"
            value={form.cliente_id}
            onChange={alterarCampo}
            required
          >
            <option value="">Selecione um cliente</option>
            {clientes.map(cliente => (
              <option key={cliente.id} value={cliente.id}>
                {cliente.nome}
              </option>
            ))}
          </select>

          <input
            name="placa"
            placeholder="Placa (ABC1D23)"
            value={form.placa}
            onChange={alterarCampo}
            maxLength={7}
            required
          />

          <input
            name="marca"
            placeholder="Marca"
            value={form.marca}
            onChange={alterarCampo}
            maxLength={50}
            required
          />

          <input
            name="modelo"
            placeholder="Modelo"
            value={form.modelo}
            onChange={alterarCampo}
            maxLength={50}
            required
          />

          <input
            name="ano"
            type="number"
            placeholder="Ano"
            min="1886"
            max={new Date().getFullYear() + 1}
            value={form.ano}
            onChange={alterarCampo}
          />

          <input
            name="km_atual"
            type="number"
            placeholder="Quilometragem atual"
            min="0"
            step="1"
            value={form.km_atual}
            onChange={alterarCampo}
          />

          {erro && <p className="veiculos-erro">{erro}</p>}
          {sucesso && <p className="veiculos-sucesso">{sucesso}</p>}

          <button type="submit" disabled={salvando || carregando}>
            {salvando
              ? 'Salvando...'
              : idEditando !== null
                ? 'Salvar Alterações'
                : 'Cadastrar Veículo'}
          </button>
          {idEditando !== null && (
            <button type="button" className="veiculos-btn-cancelar" onClick={limparFormulario} disabled={salvando}>
              Cancelar Edição
            </button>
          )}
        </form>

        <section className="veiculos-lista-container">
          <h3>Veículos Cadastrados</h3>

          {carregando ? (
            <p>Carregando veículos...</p>
          ) : veiculos.length === 0 ? (
            <p className="sem-veiculos">Nenhum veículo cadastrado.</p>
          ) : (
            <ul className="veiculos-lista">
              {veiculos.map(veiculo => (
                <li key={veiculo.id} className="veiculo-item">
                  <strong>
                    {veiculo.marca} {veiculo.modelo}
                  </strong>
                  <span>Placa: {veiculo.placa}</span>
                  <span>
                    Proprietário: {veiculo.cliente_nome || 'Não informado'}
                  </span>
                  <span>Ano: {veiculo.ano ?? 'Não informado'}</span>
                  <span>
                    Quilometragem: {veiculo.km_atual == null
                      ? 'Não informada'
                      : `${Number(veiculo.km_atual).toLocaleString('pt-BR')} km`}
                  </span>
                  <div className="veiculo-acoes">
                    <button type="button" className="veiculos-btn-editar" onClick={() => editarVeiculo(veiculo)}>
                      Editar
                    </button>
                    <button
                      type="button"
                      className="veiculos-btn-excluir"
                      onClick={() => excluirVeiculo(veiculo)}
                      disabled={excluindoId === veiculo.id}
                    >
                      {excluindoId === veiculo.id ? 'Excluindo...' : 'Excluir'}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default Veiculos;
