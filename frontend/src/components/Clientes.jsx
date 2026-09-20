import { useState, useEffect } from 'react';
import './Clientes.css';

// --- FUNÇÕES DE VALIDAÇÃO (Para a hora de salvar) ---
const validarEmail = (email) => {
  if (!email) return true; // Como o e-mail não tem 'required', permitimos vazio
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

const validarTelefone = (telefone) => {
  const numeros = telefone.replace(/\D/g, '');
  return numeros.length >= 10 && numeros.length <= 11;
};

const validarCPF = (cpf) => {
  const cpfLimpo = cpf.replace(/[^\d]+/g, '');
  if (cpfLimpo.length !== 11 || /^(\d)\1+$/.test(cpfLimpo)) return false;
  
  let soma = 0, resto;
  for (let i = 1; i <= 9; i++) soma += parseInt(cpfLimpo.substring(i - 1, i)) * (11 - i);
  resto = (soma * 10) % 11;
  if ((resto === 10) || (resto === 11)) resto = 0;
  if (resto !== parseInt(cpfLimpo.substring(9, 10))) return false;
  
  soma = 0;
  for (let i = 1; i <= 10; i++) soma += parseInt(cpfLimpo.substring(i - 1, i)) * (12 - i);
  resto = (soma * 10) % 11;
  if ((resto === 10) || (resto === 11)) resto = 0;
  if (resto !== parseInt(cpfLimpo.substring(10, 11))) return false;
  
  return true;
};

// --- FUNÇÕES DE FORMATAÇÃO VISUAL (Para a Lista) ---
const formatarCpfVisual = (cpf) => {
  if (!cpf) return '';
  const cpfLimpo = cpf.toString().replace(/\D/g, '');
  if (cpfLimpo.length !== 11) return cpf;
  return cpfLimpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
};

const formatarTelefoneVisual = (telefone) => {
  if (!telefone) return '';
  const tel = telefone.toString().replace(/\D/g, '');
  if (tel.length === 11) {
    return tel.replace(/(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
  } else if (tel.length === 10) {
    return tel.replace(/(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
  }
  return telefone;
};

function Clientes() {
  const [clientes, setClientes] = useState([]);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [email, setEmail] = useState('');
  const [cpf, setCpf] = useState('');
  const [erroValidacao, setErroValidacao] = useState('');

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

  // --- MÁSCARAS AUTOMÁTICAS (Formata enquanto digita no input) ---
  const handleTelefoneChange = (e) => {
    let valor = e.target.value.replace(/\D/g, '');
    if (valor.length <= 11) {
      valor = valor.replace(/^(\d{2})(\d)/g, '($1) $2');
      valor = valor.replace(/(\d)(\d{4})$/, '$1-$2');
      setTelefone(valor);
    }
  };

  const handleCpfChange = (e) => {
    let valor = e.target.value.replace(/\D/g, '');
    if (valor.length <= 11) {
      valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
      valor = valor.replace(/(\d{3})(\d)/, '$1.$2');
      valor = valor.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
      setCpf(valor);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErroValidacao('');

    // --- BLOQUEIOS DE VALIDAÇÃO ---
    if (email && !validarEmail(email)) {
      setErroValidacao('Por favor, introduz um e-mail válido.');
      return;
    }
    if (!validarTelefone(telefone)) {
      setErroValidacao('Telefone inválido. Introduz o DDD e o número correto.');
      return;
    }
    if (!validarCPF(cpf)) {
      setErroValidacao('CPF inválido. Verifica os números digitados.');
      return;
    }

    try {
      // Limpa os caracteres especiais antes de enviar para o banco
      const cpfLimpo = cpf.replace(/\D/g, '');
      const telefoneLimpo = telefone.replace(/\D/g, '');

      const resposta = await fetch('http://localhost:3000/api/clientes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome, telefone: telefoneLimpo, email, cpf: cpfLimpo })
      });
      
      if (resposta.ok) {
        alert('Cliente cadastrado com sucesso!');
        setNome(''); setTelefone(''); setEmail(''); setCpf('');
        carregarClientes();
      } else {
        setErroValidacao('Erro ao cadastrar. O CPF ou e-mail já existem no sistema.');
      }
    } catch (erro) {
      console.error('Erro ao enviar dados:', erro);
      setErroValidacao('Erro de conexão com o servidor.');
    }
  };

  return (
    <div className="panel-box">
      <h2 className="clientes-titulo">Gestão de Clientes</h2>
      
      <div className="clientes-layout">
        <form onSubmit={handleSubmit} className="clientes-form">
          <h3>Novo Cliente</h3>
          <input type="text" placeholder="Nome Completo" value={nome} onChange={e => setNome(e.target.value)} required />
          
          <input type="text" placeholder="Telefone" value={telefone} onChange={handleTelefoneChange} required />
          <input type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="text" placeholder="CPF" value={cpf} onChange={handleCpfChange} required />
          
          {erroValidacao && (
            <div style={{ color: '#d93025', backgroundColor: '#fce8e6', padding: '10px', borderRadius: '4px', marginBottom: '15px', border: '1px solid #fad2cf', fontSize: '0.9rem', textAlign: 'center' }}>
              ⚠️ {erroValidacao}
            </div>
          )}

          <button type="submit">Cadastrar Cliente</button>
        </form>

        <div className="clientes-lista-container">
          <h3>Clientes Cadastrados</h3>
          <ul className="clientes-lista">
            {clientes.length === 0 && <p className="sem-clientes">Nenhum cliente cadastrado ainda.</p>}
            
            {clientes.map(cliente => (
              <li key={cliente.id} className="cliente-item">
                <strong>{cliente.nome}</strong>
                <span> {formatarTelefoneVisual(cliente.telefone)} |  {cliente.email || 'Sem e-mail'} |  CPF: {formatarCpfVisual(cliente.cpf)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Clientes;