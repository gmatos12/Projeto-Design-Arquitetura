import { useState, useEffect } from 'react';
import './Servicos.css';

function Servicos() {
  const [clientes, setClientes] = useState([]);
  const [agendamentos, setAgendamentos] = useState([]);

  // Campos do formulário
  const [clienteId, setClienteId] = useState('');
  const [detalhes, setDetalhes] = useState('');
  const [dataHora, setDataHora] = useState('');

  const carregarDados = async () => {
    try {
      // Busca clientes para preencher o campo Select
      const resClientes = await fetch('http://localhost:3000/api/clientes');
      const dadosClientes = await resClientes.json();
      setClientes(dadosClientes);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resposta = await fetch('http://localhost:3000/api/agendamentos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cliente_id: clienteId,
          detalhes_tecnicos: detalhes,
          data_hora: dataHora
        })
      });

      if (resposta.ok) {
        alert('Serviço agendado com sucesso!');
        setClienteId(''); setDetalhes(''); setDataHora(''); // Limpa form
        carregarDados(); // Recarrega a lista
      } else {
        alert('Erro ao agendar serviço.');
      }
    } catch (erro) {
      console.error('Erro ao enviar dados:', erro);
    }
  };

  return (
    <div className="panel-box">
      <h2 className="servicos-titulo">Gestão de Agendamentos de Serviços</h2>

      <div className="servicos-layout">
        
        {/* Coluna 1: Formulário */}
        <form onSubmit={handleSubmit} className="servicos-form">
          <h3>Novo Agendamento</h3>

          <select value={clienteId} onChange={e => setClienteId(e.target.value)} required>
            <option value="" disabled>Selecione um Cliente</option>
            {clientes.map(c => (
              <option key={c.id} value={c.id}>{c.nome} (CPF: {c.cpf})</option>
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

          <button type="submit">Agendar Serviço</button>
        </form>

        {/* Coluna 2: Listagem */}
        <div className="servicos-lista-container">
          <h3>Próximos Serviços</h3>
          <ul className="servicos-lista">
            {agendamentos.length === 0 && <p className="sem-servicos">Nenhum serviço agendado no momento.</p>}
            
            {agendamentos.map(ag => (
              <li key={ag.id} className="servico-item">
                <strong>{ag.cliente_nome || 'Cliente Removido'}</strong>
                <span className="status-badge">{ag.status}</span>
                <p>🔧 {ag.detalhes_tecnicos}</p>
                <small>📅 {new Date(ag.data_hora).toLocaleString('pt-BR')}</small>
              </li>
            ))}
          </ul>
        </div>

      </div>
    </div>
  );
}

export default Servicos;