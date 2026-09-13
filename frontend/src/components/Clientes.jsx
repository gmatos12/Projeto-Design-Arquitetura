import { useState, useEffect } from 'react';
import './Clientes.css';

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');

  const carregarClientes = async () => {
    try {
      const resposta = await fetch('http://localhost:3000/api/clientes');
      const dados = await resposta.json();
      setClientes(dados);
    } catch (erro) {
      console.error('Erro ao buscar clientes:', erro);
    }
  };

  useEffect(() => {
    carregarClientes();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const resposta = await fetch('http://localhost:3000/api/clientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, telefone, email, cpf })
      });
      
      if (resposta.ok) {
        alert('Cliente cadastrado com sucesso!');
        setNome(''); setTelefone(''); setEmail(''); setCpf('');
        carregarClientes();
      } else {
        alert('Erro ao cadastrar. Verifique se o CPF ou e-mail já existem.');
      }
    } catch (erro) {
      console.error('Erro ao enviar dados:', erro);
    }
  };

  return (
    <div className="panel-box">
      <h2 className="clientes-titulo">Gestão de Clientes</h2>
      
      <div className="clientes-layout">
        <form onSubmit={handleSubmit} className="clientes-form">
          <h3>Novo Cliente</h3>
          <input type="text" placeholder="Nome Completo" value={nome} onChange={e => setNome(e.target.value)} required />
          <input type="text" placeholder="Telefone" value={telefone} onChange={e => setTelefone(e.target.value)} required />
          <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="text" placeholder="CPF" value={cpf} onChange={e => setCpf(e.target.value)} required />
          <button type="submit">Cadastrar Cliente</button>
        </form>

        <div className="clientes-lista-container">
          <h3>Clientes Cadastrados</h3>
          <ul className="clientes-lista">
            {clientes.length === 0 && <p className="sem-clientes">Nenhum cliente cadastrado ainda.</p>}
            
            {clientes.map(cliente => (
              <li key={cliente.id} className="cliente-item">
                <strong>{cliente.nome}</strong>
                <span>📞 {cliente.telefone} | ✉️ {cliente.email || 'Sem e-mail'} | 📄 CPF: {cliente.cpf}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Clientes;